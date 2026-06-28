import axios from 'axios';

const FINNHUB_BASE = 'https://finnhub.io/api/v1';
const API_KEY = process.env.FINNHUB_API_KEY || '';

// Warn on startup if key is missing
if (!API_KEY) {
  console.error('⚠️  FINNHUB_API_KEY is missing from .env!');
} else {
  console.log(`✅ Finnhub API key loaded: ${API_KEY.slice(0, 6)}...`);
}

// Resolve ticker from company name or ticker string
export async function resolveTicker(query) {
  try {
    console.log(`[Finnhub] Searching ticker for: "${query}"`);
    const res = await axios.get(`${FINNHUB_BASE}/search`, {
      params: { q: query, token: API_KEY },
    });
    const results = res.data?.result || [];
    console.log(`[Finnhub] Search results count: ${results.length}`);

    const exact = results.find(r => r.symbol?.toUpperCase() === query.toUpperCase());
    const usStock = results.find(r => r.type === 'Common Stock' && !r.symbol?.includes('.'));
    const resolved = (exact || usStock || results[0])?.symbol || null;
    console.log(`[Finnhub] Resolved ticker: ${resolved}`);
    return resolved;
  } catch (e) {
    console.error('[Finnhub] Ticker resolve error:', e.response?.data || e.message);
    return null;
  }
}

export async function getCompanyProfile(ticker) {
  try {
    console.log(`[Finnhub] Fetching profile for: ${ticker}`);
    const res = await axios.get(`${FINNHUB_BASE}/stock/profile2`, {
      params: { symbol: ticker, token: API_KEY },
    });
    console.log(`[Finnhub] Profile response:`, JSON.stringify(res.data).slice(0, 200));
    // Return null if empty object
    if (!res.data || Object.keys(res.data).length === 0) {
      console.warn(`[Finnhub] Empty profile for ${ticker} — check your API key permissions`);
      return null;
    }
    return res.data;
  } catch (e) {
    console.error('[Finnhub] Profile error:', e.response?.data || e.message);
    return null;
  }
}

export async function getBasicFinancials(ticker) {
  try {
    console.log(`[Finnhub] Fetching financials for: ${ticker}`);
    const res = await axios.get(`${FINNHUB_BASE}/stock/metric`, {
      params: { symbol: ticker, metric: 'all', token: API_KEY },
    });
    const metric = res.data?.metric || null;
    console.log(`[Finnhub] Financials keys: ${metric ? Object.keys(metric).slice(0, 5).join(', ') : 'none'}`);
    return metric;
  } catch (e) {
    console.error('[Finnhub] Financials error:', e.response?.data || e.message);
    return null;
  }
}

export async function getQuote(ticker) {
  try {
    console.log(`[Finnhub] Fetching quote for: ${ticker}`);
    const res = await axios.get(`${FINNHUB_BASE}/quote`, {
      params: { symbol: ticker, token: API_KEY },
    });
    console.log(`[Finnhub] Quote:`, res.data);
    return res.data || null;
  } catch (e) {
    console.error('[Finnhub] Quote error:', e.response?.data || e.message);
    return null;
  }
}

export async function getCompanyNews(ticker) {
  try {
    const today = new Date();
    const from = new Date(today - 7 * 24 * 60 * 60 * 1000);
    const fmt = d => d.toISOString().split('T')[0];

    console.log(`[Finnhub] Fetching news for: ${ticker}`);
    const res = await axios.get(`${FINNHUB_BASE}/company-news`, {
      params: { symbol: ticker, from: fmt(from), to: fmt(today), token: API_KEY },
    });
    const articles = res.data || [];
    console.log(`[Finnhub] News articles found: ${articles.length}`);
    return articles.slice(0, 5).map(a => ({
      title: a.headline,
      summary: a.summary,
      url: a.url,
      source: a.source,
      datetime: a.datetime,
    }));
  } catch (e) {
    console.error('[Finnhub] News error:', e.response?.data || e.message);
    return [];
  }
}