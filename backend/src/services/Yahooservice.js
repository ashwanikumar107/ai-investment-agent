import YahooFinance from 'yahoo-finance2';

const yahooFinance = new YahooFinance();

/**
 * Search for ticker symbol by company name or ticker
 */
export async function resolveTicker(query) {
  try {
    console.log(`[Yahoo] Searching ticker for: "${query}"`);
    const results = await yahooFinance.search(query);
    const quotes = results.quotes || [];
    // Prefer EQUITY type with no dot in symbol (US stocks)
    const stock = quotes.find(q => q.quoteType === 'EQUITY' && !q.symbol?.includes('.'))
      || quotes.find(q => q.quoteType === 'EQUITY')
      || quotes[0];
    const ticker = stock?.symbol || null;
    console.log(`[Yahoo] Resolved ticker: ${ticker}`);
    return ticker;
  } catch (e) {
    console.error('[Yahoo] Ticker resolve error:', e.message);
    return null;
  }
}

/**
 * Get full company profile + financials + quote in one call
 */
export async function getCompanyData(ticker) {
  try {
    console.log(`[Yahoo] Fetching quote summary for: ${ticker}`);
    const data = await yahooFinance.quoteSummary(ticker, {
      modules: [
        'assetProfile',
        'summaryDetail',
        'financialData',
        'defaultKeyStatistics',
        'incomeStatementHistory',
        'price',
      ],
    });
    console.log(`[Yahoo] Data fetched successfully for ${ticker}`);
    return data;
  } catch (e) {
    console.error('[Yahoo] Quote summary error:', e.message);
    return null;
  }
}

/**
 * Get recent news for a ticker
 */
export async function getCompanyNews(ticker) {
  try {
    console.log(`[Yahoo] Fetching news for: ${ticker}`);
    const results = await yahooFinance.search(ticker, { newsCount: 5, quotesCount: 0 });
    const news = (results.news || []).slice(0, 5).map(n => ({
      title: n.title,
      summary: n.summary || 'No summary available.',
      url: n.link,
      source: n.publisher,
      datetime: n.providerPublishTime,
    }));
    console.log(`[Yahoo] News articles found: ${news.length}`);
    return news;
  } catch (e) {
    console.error('[Yahoo] News error:', e.message);
    return [];
  }
}

/**
 * Format large numbers nicely: 2500000000 → "$2.5B"
 */
export function formatNumber(num) {
  if (!num || isNaN(num)) return 'N/A';
  if (Math.abs(num) >= 1e12) return `$${(num / 1e12).toFixed(2)}T`;
  if (Math.abs(num) >= 1e9) return `$${(num / 1e9).toFixed(2)}B`;
  if (Math.abs(num) >= 1e6) return `$${(num / 1e6).toFixed(2)}M`;
  return `$${num.toFixed(2)}`;
}

export function formatPercent(num) {
  if (!num || isNaN(num)) return 'N/A';
  return `${(num * 100).toFixed(2)}%`;
}