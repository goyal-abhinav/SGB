/**
 * Gold Price Scraper
 *
 * Fetches current gold prices from multiple sources:
 * 1. GoodReturns.in (primary)
 * 2. IBJA (Indian Bullion and Jewellers Association)
 * 3. Fallback to cached/default values
 */

export interface GoldPriceData {
  pricePerGram: number;
  pricePer10g: number;
  purity: '24K' | '22K';
  city: string;
  source: string;
  change: number;
  changePercent: number;
  fetchedAt: string;
}

const SCRAPER_HEADERS = {
  'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
  'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8',
  'Accept-Language': 'en-US,en;q=0.9',
};

/**
 * Main function to fetch gold price with fallbacks
 */
export async function fetchGoldPrice(): Promise<GoldPriceData | null> {
  // Try primary source first
  let price = await fetchFromGoodReturns();
  if (price) return price;

  // Try alternative source
  price = await fetchFromMetalsAPI();
  if (price) return price;

  // Return fallback price if all sources fail
  return getFallbackPrice();
}

/**
 * Fetch gold price from GoodReturns.in
 */
async function fetchFromGoodReturns(): Promise<GoldPriceData | null> {
  try {
    const response = await fetch('https://www.goodreturns.in/gold-rates/', {
      headers: SCRAPER_HEADERS,
      signal: AbortSignal.timeout(15000),
    });

    if (!response.ok) return null;

    const html = await response.text();

    // Extract 24K gold price (per 10 grams)
    // The page typically shows prices in a table format
    const price24KMatch = html.match(/24[KC]arat[^₹]*₹\s*([\d,]+)/i) ||
                          html.match(/24[KC][^₹]*gold[^₹]*₹\s*([\d,]+)/i) ||
                          html.match(/<td[^>]*>24[KC][^<]*<\/td>\s*<td[^>]*>₹?\s*([\d,]+)/i);

    // Try to extract 22K price as well
    const price22KMatch = html.match(/22[KC]arat[^₹]*₹\s*([\d,]+)/i) ||
                          html.match(/22[KC][^₹]*gold[^₹]*₹\s*([\d,]+)/i);

    // Try to extract price change
    const changeMatch = html.match(/gold.*?([+-]?\d+)\s*(?:₹|\()/i) ||
                        html.match(/change[^₹]*₹?\s*([+-]?\d+)/i);

    if (price24KMatch || price22KMatch) {
      const pricePer10g = price24KMatch
        ? parseInt(price24KMatch[1].replace(/,/g, ''))
        : Math.round(parseInt(price22KMatch![1].replace(/,/g, '')) * 1.09); // Approximate 24K from 22K

      const change = changeMatch ? parseInt(changeMatch[1]) : 0;

      return {
        pricePerGram: Math.round(pricePer10g / 10),
        pricePer10g,
        purity: '24K',
        city: 'Mumbai',
        source: 'goodreturns',
        change: change,
        changePercent: pricePer10g > 0 ? (change / pricePer10g) * 100 : 0,
        fetchedAt: new Date().toISOString(),
      };
    }

    // Alternative parsing - look for the main price display
    const mainPriceMatch = html.match(/gold[^₹]*₹\s*([\d,]+)\s*(?:per\s*)?(?:10\s*)?(?:gram|gm)/i);
    if (mainPriceMatch) {
      const pricePer10g = parseInt(mainPriceMatch[1].replace(/,/g, ''));
      return {
        pricePerGram: Math.round(pricePer10g / 10),
        pricePer10g,
        purity: '24K',
        city: 'Mumbai',
        source: 'goodreturns',
        change: 0,
        changePercent: 0,
        fetchedAt: new Date().toISOString(),
      };
    }

    return null;
  } catch (error) {
    console.error('GoodReturns fetch error:', error);
    return null;
  }
}

/**
 * Fetch gold price from Metals API (if API key is available)
 */
async function fetchFromMetalsAPI(): Promise<GoldPriceData | null> {
  const apiKey = process.env.METALS_API_KEY;
  if (!apiKey) return null;

  try {
    // Metals-api.com endpoint
    const response = await fetch(
      `https://metals-api.com/api/latest?access_key=${apiKey}&base=INR&symbols=XAU`,
      {
        signal: AbortSignal.timeout(10000),
      }
    );

    if (!response.ok) return null;

    const data = await response.json();

    if (data.success && data.rates?.XAU) {
      // XAU is price in INR per troy ounce, convert to per gram
      const pricePerTroyOz = 1 / data.rates.XAU;
      const pricePerGram = Math.round(pricePerTroyOz / 31.1035);

      return {
        pricePerGram,
        pricePer10g: pricePerGram * 10,
        purity: '24K',
        city: 'International',
        source: 'metals-api',
        change: 0,
        changePercent: 0,
        fetchedAt: new Date().toISOString(),
      };
    }

    return null;
  } catch (error) {
    console.error('Metals API fetch error:', error);
    return null;
  }
}

/**
 * Try to fetch from IBJA (Indian Bullion and Jewellers Association)
 */
async function fetchFromIBJA(): Promise<GoldPriceData | null> {
  try {
    // IBJA doesn't have a public API, this would need web scraping
    // For now, return null and rely on other sources
    return null;
  } catch (error) {
    console.error('IBJA fetch error:', error);
    return null;
  }
}

/**
 * Get a reasonable fallback price based on recent market data
 * This should be updated periodically or fetched from cache
 */
function getFallbackPrice(): GoldPriceData {
  // As of early 2025, gold price in India is around ₹78,000-80,000 per 10g
  // This is a conservative estimate and should be updated regularly
  return {
    pricePerGram: 7850,
    pricePer10g: 78500,
    purity: '24K',
    city: 'Mumbai',
    source: 'fallback',
    change: 0,
    changePercent: 0,
    fetchedAt: new Date().toISOString(),
  };
}

/**
 * Fetch gold price with retry logic
 */
export async function fetchGoldPriceWithRetry(maxRetries: number = 3): Promise<GoldPriceData> {
  let lastError: Error | null = null;

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      const price = await fetchGoldPrice();
      if (price) return price;
    } catch (error) {
      lastError = error as Error;
      console.error(`Gold price fetch attempt ${attempt} failed:`, error);

      if (attempt < maxRetries) {
        // Wait before retrying (exponential backoff)
        await delay(1000 * attempt);
      }
    }
  }

  console.error('All gold price fetch attempts failed, using fallback');
  return getFallbackPrice();
}

/**
 * Utility function to add delay
 */
function delay(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}
