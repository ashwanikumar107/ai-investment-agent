import { ChatGoogleGenerativeAI } from '@langchain/google-genai';
import { HumanMessage, SystemMessage } from '@langchain/core/messages';
import { resolveTicker, getCompanyData, getCompanyNews, formatNumber, formatPercent } from '../services/Yahooservice.js';

function getLLM() {
  return new ChatGoogleGenerativeAI({
    model: 'gemini-2.5-flash',
    apiKey: process.env.GEMINI_API_KEY,
    temperature: 0.3,
  });
}

export async function runInvestmentAgent(query) {
  console.log(`\n[Agent] Starting analysis for: ${query}`);

  // Step 1 — Resolve ticker
  console.log('[Agent] Step 1: Resolving ticker...');
  let ticker = query.toUpperCase().trim();
  // If it looks like a company name (has spaces or >5 chars), search for it
  if (query.includes(' ') || query.length > 5) {
    ticker = await resolveTicker(query);
  }
  if (!ticker) {
    ticker = await resolveTicker(query);
  }
  if (!ticker) throw new Error(`Could not resolve ticker for: ${query}`);
  console.log(`[Agent] Resolved ticker: ${ticker}`);

  // Step 2 — Fetch company data
  console.log('[Agent] Step 2: Fetching company profile...');
  const rawData = await getCompanyData(ticker);

  // Step 3 — Extract structured data from Yahoo response
  console.log('[Agent] Step 3: Extracting financial data...');
  const profile = rawData?.assetProfile || {};
  const price = rawData?.price || {};
  const summary = rawData?.summaryDetail || {};
  const financial = rawData?.financialData || {};
  const stats = rawData?.defaultKeyStatistics || {};
  const income = rawData?.incomeStatementHistory?.incomeStatementHistory?.[0] || {};

  const companyName = price.longName || price.shortName || ticker;
  const currentPrice = price.regularMarketPrice?.raw;
  const marketCap = price.marketCap?.raw;
  const industry = profile.industry || 'N/A';
  const sector = profile.sector || 'N/A';
  const description = profile.longBusinessSummary || 'No description available.';
  const exchange = price.exchangeName || 'N/A';
  const logo = `https://logo.clearbit.com/${profile.website?.replace('https://', '').replace('http://', '').split('/')[0]}` || null;
  const weburl = profile.website || null;

  // Step 4 — Fetch news
  console.log('[Agent] Step 4: Fetching recent news...');
  const news = await getCompanyNews(ticker);

  // Step 5 — Build LLM context and generate report
  console.log('[Agent] Step 5: Running LLM analysis...');

  const contextData = {
    ticker,
    companyName,
    industry,
    sector,
    exchange,
    description: description.slice(0, 600),
    currentPrice: currentPrice ? `$${currentPrice.toFixed(2)}` : 'N/A',
    marketCap: formatNumber(marketCap),
    peRatio: summary.trailingPE?.raw?.toFixed(2) || stats.trailingPE?.raw?.toFixed(2) || 'N/A',
    forwardPE: summary.forwardPE?.raw?.toFixed(2) || 'N/A',
    eps: stats.trailingEps?.raw?.toFixed(2) || 'N/A',
    revenue: formatNumber(financial.totalRevenue?.raw || income.totalRevenue?.raw),
    netIncome: formatNumber(income.netIncome?.raw),
    grossMargin: formatPercent(financial.grossMargins?.raw),
    profitMargin: formatPercent(financial.profitMargins?.raw),
    revenueGrowth: formatPercent(financial.revenueGrowth?.raw),
    earningsGrowth: formatPercent(financial.earningsGrowth?.raw),
    debtToEquity: financial.debtToEquity?.raw?.toFixed(2) || 'N/A',
    currentRatio: financial.currentRatio?.raw?.toFixed(2) || 'N/A',
    returnOnEquity: formatPercent(financial.returnOnEquity?.raw),
    returnOnAssets: formatPercent(financial.returnOnAssets?.raw),
    week52High: summary.fiftyTwoWeekHigh?.raw ? `$${summary.fiftyTwoWeekHigh.raw.toFixed(2)}` : 'N/A',
    week52Low: summary.fiftyTwoWeekLow?.raw ? `$${summary.fiftyTwoWeekLow.raw.toFixed(2)}` : 'N/A',
    beta: summary.beta?.raw?.toFixed(2) || 'N/A',
    dividendYield: formatPercent(summary.dividendYield?.raw),
    analystRating: financial.recommendationKey || 'N/A',
    targetPrice: financial.targetMeanPrice?.raw ? `$${financial.targetMeanPrice.raw.toFixed(2)}` : 'N/A',
    news,
  };

  const report = await generateInvestmentReport(contextData);

  // Attach metadata
  report.symbol = ticker;
  report.logo = logo;
  report.weburl = weburl;

  return report;
}

async function generateInvestmentReport(data) {
  const systemPrompt = `You are a senior investment research analyst at a top-tier investment bank.
Analyze the provided company data and produce a structured investment research report.

Rules:
- Never invent or hallucinate financial data. If data is N/A or missing, say so.
- Base your analysis only on the data provided.
- Be concise, clear, and use plain language.
- Recommendation is computed inside the backend using the deterministic scoring formula.
- Respond ONLY with valid JSON. No markdown, no code fences, no extra text.`;

  const newsText = data.news.length > 0
    ? data.news.map((n, i) => `${i + 1}. ${n.title}\n   ${n.summary || ''}`).join('\n')
    : 'No recent news available.';

  const userPrompt = `Analyze this company and produce an investment report:

COMPANY OVERVIEW:
- Name: ${data.companyName}
- Ticker: ${data.ticker}
- Exchange: ${data.exchange}
- Industry: ${data.industry}
- Sector: ${data.sector}
- Description: ${data.description}

MARKET DATA:
- Current Price: ${data.currentPrice}
- Market Cap: ${data.marketCap}
- 52-Week High: ${data.week52High}
- 52-Week Low: ${data.week52Low}
- Beta: ${data.beta}

VALUATION:
- P/E Ratio (TTM): ${data.peRatio}
- Forward P/E: ${data.forwardPE}
- EPS (TTM): ${data.eps}
- Analyst Target Price: ${data.targetPrice}
- Analyst Rating: ${data.analystRating}

FINANCIALS:
- Revenue: ${data.revenue}
- Net Income: ${data.netIncome}
- Gross Margin: ${data.grossMargin}
- Profit Margin: ${data.profitMargin}
- Revenue Growth: ${data.revenueGrowth}
- Earnings Growth: ${data.earningsGrowth}
- Return on Equity: ${data.returnOnEquity}
- Return on Assets: ${data.returnOnAssets}
- Debt/Equity: ${data.debtToEquity}
- Current Ratio: ${data.currentRatio}
- Dividend Yield: ${data.dividendYield}

RECENT NEWS:
${newsText}

Return ONLY this JSON structure:
{
  "company": "Full company name",
  "symbol": "${data.ticker}",
  "overview": "2-3 sentence company overview",
  "industry": "${data.industry}",
  "marketCap": "${data.marketCap}",
  "stockPrice": "${data.currentPrice}",
  "exchange": "${data.exchange}",
  "financialSummary": {
    "revenue": "${data.revenue}",
    "netIncome": "${data.netIncome}",
    "peRatio": "${data.peRatio}",
    "eps": "${data.eps}",
    "weekHigh52": "${data.week52High}",
    "weekLow52": "${data.week52Low}",
    "beta": "${data.beta}",
    "grossMargin": "${data.grossMargin}",
    "dividendYield": "${data.dividendYield}"
  },
  "news": [
    { "title": "...", "summary": "...", "source": "...", "url": "..." }
  ],
  "swot": {
    "strengths": ["strength 1", "strength 2", "strength 3"],
    "weaknesses": ["weakness 1", "weakness 2"],
    "opportunities": ["opportunity 1", "opportunity 2"],
    "threats": ["threat 1", "threat 2"]
  },
  "reasoning": "3-5 sentence plain-language explanation of the recommendation."
}`;

  const llm = getLLM();
  const response = await llm.invoke([
    new SystemMessage(systemPrompt),
    new HumanMessage(userPrompt),
  ]);

  let text = response.content;
  text = text.replace(/```json\s*/gi, '').replace(/```\s*/gi, '').trim();

  let parsed;
  try {
    parsed = JSON.parse(text);
  } catch (e) {
    console.error('JSON parse error, raw output:', text.slice(0, 300));
    throw new Error('LLM returned invalid JSON. Please try again.');
  }

  const metrics = calculateInvestmentMetrics(data);
  parsed.investmentScore = metrics.investmentScore;
  parsed.confidenceScore = metrics.confidenceScore;
  parsed.riskLevel = metrics.riskLevel;
  parsed.recommendation = metrics.recommendation;

  // Merge real news URLs back in
  if (parsed.news && Array.isArray(parsed.news)) {
    parsed.news = parsed.news.map((n, i) => ({
      ...n,
      url: (data.news[i]?.url) || n.url || '#',
      datetime: data.news[i]?.datetime || null,
    }));
  }

  return parsed;
}

function parseNumeric(value) {
  if (value === null || value === undefined) return null;
  if (typeof value === 'number') return value;
  const cleaned = String(value).replace(/[$,%\s]/g, '');
  const parsed = Number(cleaned);
  return Number.isFinite(parsed) ? parsed : null;
}

function percentValue(value) {
  const num = parseNumeric(value);
  if (num === null) return null;
  if (String(value).includes('%')) return num / 100;
  return num;
}

function calculateInvestmentMetrics(data) {
  const currentPrice = parseNumeric(data.currentPrice);
  const targetPrice = parseNumeric(data.targetPrice);
  const peRatio = parseNumeric(data.peRatio);
  const forwardPE = parseNumeric(data.forwardPE);
  const eps = parseNumeric(data.eps);
  const grossMargin = percentValue(data.grossMargin);
  const profitMargin = percentValue(data.profitMargin);
  const revenueGrowth = percentValue(data.revenueGrowth);
  const earningsGrowth = percentValue(data.earningsGrowth);
  const returnOnEquity = percentValue(data.returnOnEquity);
  const returnOnAssets = percentValue(data.returnOnAssets);
  const debtToEquity = parseNumeric(data.debtToEquity);
  const currentRatio = parseNumeric(data.currentRatio);
  const dividendYield = percentValue(data.dividendYield);
  const beta = parseNumeric(data.beta);

  let score = 50;
  if (grossMargin !== null) {
    if (grossMargin >= 0.3) score += 10;
    else if (grossMargin >= 0.2) score += 6;
    else if (grossMargin >= 0.1) score += 3;
    else if (grossMargin >= 0) score += 1;
    else score -= 6;
  }
  if (profitMargin !== null) {
    if (profitMargin >= 0.15) score += 12;
    else if (profitMargin >= 0.08) score += 8;
    else if (profitMargin >= 0.02) score += 4;
    else if (profitMargin >= 0) score += 1;
    else score -= 10;
  }
  if (revenueGrowth !== null) {
    if (revenueGrowth >= 0.2) score += 10;
    else if (revenueGrowth >= 0.1) score += 6;
    else if (revenueGrowth >= 0.03) score += 2;
    else if (revenueGrowth >= 0) score += 1;
    else score -= 8;
  }
  if (earningsGrowth !== null) {
    if (earningsGrowth >= 0.2) score += 12;
    else if (earningsGrowth >= 0.1) score += 7;
    else if (earningsGrowth >= 0.02) score += 3;
    else if (earningsGrowth >= 0) score += 1;
    else score -= 12;
  }
  if (returnOnEquity !== null) {
    if (returnOnEquity >= 0.2) score += 10;
    else if (returnOnEquity >= 0.12) score += 6;
    else if (returnOnEquity >= 0.05) score += 2;
    else if (returnOnEquity >= 0) score += 1;
    else score -= 8;
  }
  if (peRatio !== null) {
    if (peRatio > 0 && peRatio <= 18) score += 8;
    else if (peRatio > 18 && peRatio <= 30) score += 4;
    else if (peRatio > 30 && peRatio <= 50) score += 1;
    else if (peRatio > 50) score -= 6;
  }
  if (forwardPE !== null && forwardPE > 0 && forwardPE <= 20) score += 4;
  if (debtToEquity !== null) {
    if (debtToEquity <= 1) score += 6;
    else if (debtToEquity <= 2) score += 2;
    else score -= 6;
  }
  if (currentRatio !== null) {
    if (currentRatio >= 1.5) score += 4;
    else if (currentRatio >= 1) score += 1;
    else score -= 4;
  }
  if (dividendYield !== null && dividendYield >= 0.02) score += 3;
  if (beta !== null) {
    if (beta <= 1.1) score += 3;
    else if (beta <= 1.5) score += 1;
    else score -= 2;
  }
  if (currentPrice !== null && targetPrice !== null && targetPrice > currentPrice) {
    const upside = (targetPrice - currentPrice) / currentPrice;
    if (upside >= 0.2) score += 6;
    else if (upside >= 0.1) score += 3;
  }

  score = Math.round(Math.min(100, Math.max(0, score)));

  const availableMetrics = [
    grossMargin,
    profitMargin,
    revenueGrowth,
    earningsGrowth,
    returnOnEquity,
    peRatio,
    debtToEquity,
    currentRatio,
    dividendYield,
    beta,
    currentPrice,
    targetPrice,
  ].filter((value) => value !== null).length;

  const confidenceScore = Math.round(Math.min(100, 40 + availableMetrics * 5 + (score >= 70 ? 10 : 0)));

  let riskLevel = 'Moderate';
  if (beta !== null) {
    if (beta <= 0.9) riskLevel = 'Low';
    else if (beta >= 1.4) riskLevel = 'High';
  }
  if (profitMargin !== null && profitMargin < 0) riskLevel = 'High';

  const recommendation = score >= 60 ? 'INVEST' : 'PASS';

  return {
    investmentScore: score,
    confidenceScore,
    riskLevel,
    recommendation,
  };
}