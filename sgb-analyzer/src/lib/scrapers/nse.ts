/**
 * NSE India Scraper for Sovereign Gold Bond Prices
 *
 * NSE requires a two-step process:
 * 1. First fetch the main page to get cookies/session
 * 2. Then call the API with those cookies
 */

export interface NSESGBPrice {
  isin: string;
  symbol: string;
  series: string;
  ltp: number;
  prevClose: number;
  open: number;
  high: number;
  low: number;
  volume: number;
  lastTradeTime: string;
}

interface NSEApiResponse {
  data?: Array<{
    symbol: string;
    series: string;
    isinCode: string;
    lastPrice: number;
    previousClose: number;
    open: number;
    dayHigh: number;
    dayLow: number;
    totalTradedVolume: number;
    lastUpdateTime: string;
  }>;
}

const NSE_BASE_URL = 'https://www.nseindia.com';

const NSE_HEADERS = {
  'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
  'Accept': '*/*',
  'Accept-Language': 'en-US,en;q=0.9',
  'Accept-Encoding': 'gzip, deflate, br',
  'Connection': 'keep-alive',
  'Cache-Control': 'no-cache',
};

/**
 * Fetch all SGB prices from NSE
 */
export async function fetchNSESGBPrices(): Promise<NSESGBPrice[]> {
  const prices: NSESGBPrice[] = [];

  try {
    // Step 1: Get session cookies by visiting the main page
    const cookies = await getSessionCookies();
    if (!cookies) {
      console.log('Failed to get NSE session cookies');
      return prices;
    }

    // Step 2: Fetch SGB data using the session
    const sgbData = await fetchSGBData(cookies);
    return sgbData;
  } catch (error) {
    console.error('NSE scraper error:', error);
    return prices;
  }
}

/**
 * Get session cookies from NSE
 */
async function getSessionCookies(): Promise<string | null> {
  try {
    const response = await fetch(`${NSE_BASE_URL}/get-quotes/bonds`, {
      headers: NSE_HEADERS,
      signal: AbortSignal.timeout(15000),
    });

    if (!response.ok) return null;

    // Extract cookies from response headers
    const setCookies = response.headers.get('set-cookie');
    if (setCookies) {
      // Parse and return the cookies
      const cookies = setCookies.split(',').map(cookie => {
        return cookie.split(';')[0].trim();
      }).join('; ');
      return cookies;
    }

    // Fallback: try to get cookies from a simpler endpoint
    return await getAlternativeCookies();
  } catch (error) {
    console.error('NSE cookie fetch error:', error);
    return null;
  }
}

/**
 * Alternative method to get cookies
 */
async function getAlternativeCookies(): Promise<string | null> {
  try {
    const response = await fetch(`${NSE_BASE_URL}/`, {
      headers: {
        ...NSE_HEADERS,
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
      },
      signal: AbortSignal.timeout(10000),
    });

    const setCookies = response.headers.get('set-cookie');
    if (setCookies) {
      const cookies = setCookies.split(',').map(cookie => {
        return cookie.split(';')[0].trim();
      }).join('; ');
      return cookies;
    }

    return null;
  } catch (error) {
    console.error('NSE alternative cookie fetch error:', error);
    return null;
  }
}

/**
 * Fetch SGB data from NSE API
 */
async function fetchSGBData(cookies: string): Promise<NSESGBPrice[]> {
  const prices: NSESGBPrice[] = [];

  try {
    // NSE API endpoint for sovereign gold bonds
    const url = `${NSE_BASE_URL}/api/liveBonds-traded-in-capital-market?index=sovereign%20gold%20bonds`;

    const response = await fetch(url, {
      headers: {
        ...NSE_HEADERS,
        'Cookie': cookies,
        'Referer': `${NSE_BASE_URL}/market-data/bonds-traded-in-capital-market`,
      },
      signal: AbortSignal.timeout(15000),
    });

    if (!response.ok) {
      console.log('NSE API returned:', response.status);

      // Try alternative endpoint
      return await fetchSGBDataAlternative(cookies);
    }

    const data: NSEApiResponse = await response.json();

    if (data.data && Array.isArray(data.data)) {
      for (const item of data.data) {
        // Filter for SGBs (symbol typically starts with "SGB" or "SGBMAR", etc.)
        if (item.symbol?.startsWith('SGB')) {
          prices.push({
            isin: item.isinCode,
            symbol: item.symbol,
            series: item.series,
            ltp: item.lastPrice || 0,
            prevClose: item.previousClose || 0,
            open: item.open || 0,
            high: item.dayHigh || 0,
            low: item.dayLow || 0,
            volume: item.totalTradedVolume || 0,
            lastTradeTime: item.lastUpdateTime || new Date().toISOString(),
          });
        }
      }
    }

    return prices;
  } catch (error) {
    console.error('NSE data fetch error:', error);
    return prices;
  }
}

/**
 * Alternative endpoint for SGB data
 */
async function fetchSGBDataAlternative(cookies: string): Promise<NSESGBPrice[]> {
  const prices: NSESGBPrice[] = [];

  try {
    // Try the general bonds endpoint
    const url = `${NSE_BASE_URL}/api/debt-market/sovereign-gold-bonds`;

    const response = await fetch(url, {
      headers: {
        ...NSE_HEADERS,
        'Cookie': cookies,
        'Referer': `${NSE_BASE_URL}/market-data/sovereign-gold-bonds`,
      },
      signal: AbortSignal.timeout(15000),
    });

    if (!response.ok) return prices;

    const data = await response.json();

    if (Array.isArray(data)) {
      for (const item of data) {
        prices.push({
          isin: item.isinCode || item.isin || '',
          symbol: item.symbol || '',
          series: item.series || 'SG',
          ltp: parseFloat(item.lastPrice || item.ltp) || 0,
          prevClose: parseFloat(item.previousClose || item.prevClose) || 0,
          open: parseFloat(item.open) || 0,
          high: parseFloat(item.dayHigh || item.high) || 0,
          low: parseFloat(item.dayLow || item.low) || 0,
          volume: parseInt(item.totalTradedVolume || item.volume) || 0,
          lastTradeTime: item.lastUpdateTime || new Date().toISOString(),
        });
      }
    }

    return prices;
  } catch (error) {
    console.error('NSE alternative data fetch error:', error);
    return prices;
  }
}

/**
 * Fetch price for a single SGB by symbol
 */
export async function fetchSingleNSESGBPrice(symbol: string): Promise<NSESGBPrice | null> {
  try {
    const cookies = await getSessionCookies();
    if (!cookies) return null;

    const url = `${NSE_BASE_URL}/api/quote-bonds?symbol=${encodeURIComponent(symbol)}`;

    const response = await fetch(url, {
      headers: {
        ...NSE_HEADERS,
        'Cookie': cookies,
        'Referer': `${NSE_BASE_URL}/get-quotes/bonds?symbol=${encodeURIComponent(symbol)}`,
      },
      signal: AbortSignal.timeout(10000),
    });

    if (!response.ok) return null;

    const data = await response.json();

    if (data.priceInfo) {
      return {
        isin: data.info?.isin || '',
        symbol: data.info?.symbol || symbol,
        series: data.info?.series || 'SG',
        ltp: data.priceInfo.lastPrice || 0,
        prevClose: data.priceInfo.previousClose || 0,
        open: data.priceInfo.open || 0,
        high: data.priceInfo.intraDayHighLow?.max || 0,
        low: data.priceInfo.intraDayHighLow?.min || 0,
        volume: data.priceInfo.totalTradedVolume || 0,
        lastTradeTime: data.metadata?.lastUpdateTime || new Date().toISOString(),
      };
    }

    return null;
  } catch (error) {
    console.error(`NSE fetch error for symbol ${symbol}:`, error);
    return null;
  }
}

/**
 * Get list of known SGB symbols from NSE
 */
export async function getKnownNSESGBSymbols(): Promise<string[]> {
  // These are actual SGB symbols that trade on NSE
  // Format: SGBMMYY (e.g., SGBMAR29 for March 2029 maturity)
  return [
    'SGBMAR29',
    'SGBMAR29XI',
    'SGBFEB29',
    'SGBMAR28',
    'SGBFEB27',
    'SGBMAR26',
    'SGBFEB32IV',
    'SGBJUN32',
    'SGBAUG29',
    'SGBNOV29',
    'SGBDEC29',
    'SGBJAN30',
    'SGBFEB30',
    'SGBMAR30',
    'SGBAPR30',
    'SGBJUN30',
  ];
}

/**
 * Fallback: Fetch prices by iterating through known symbols
 */
export async function fetchNSEPricesBySymbol(): Promise<NSESGBPrice[]> {
  const prices: NSESGBPrice[] = [];
  const symbols = await getKnownNSESGBSymbols();

  for (const symbol of symbols) {
    const price = await fetchSingleNSESGBPrice(symbol);
    if (price && price.ltp > 0) {
      prices.push(price);
    }
    // Add delay to avoid rate limiting
    await delay(300);
  }

  return prices;
}

/**
 * Utility function to add delay
 */
function delay(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}
