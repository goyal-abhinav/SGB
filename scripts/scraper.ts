/**
 * SGB Price Scraper
 * Fetches SGB prices from BSE/NSE and gold prices from various sources
 *
 * Usage: npx ts-node scripts/scraper.ts
 */

import { createClient } from '@supabase/supabase-js';

// Initialize Supabase client
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_KEY!;
const supabase = createClient(supabaseUrl, supabaseServiceKey);

interface SGBPrice {
  isin: string;
  exchange: 'BSE' | 'NSE';
  ltp: number;
  prevClose: number;
  open: number;
  high: number;
  low: number;
  volume: number;
}

interface GoldPrice {
  pricePerGram: number;
  pricePer10g: number;
  source: string;
}

/**
 * Scrape BSE SGB Prices
 * Source: BSE India Debt Market
 */
async function scrapeBSE(): Promise<SGBPrice[]> {
  console.log('Scraping BSE...');
  const prices: SGBPrice[] = [];

  try {
    // BSE provides a JSON API for debt securities
    const url = 'https://api.bseindia.com/BseIndiaAPI/api/DefaultData/w?Atea=&Ession=&Type=EOD&Flag=1&Category=10&Exch=';

    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        'Accept': 'application/json',
        'Referer': 'https://www.bseindia.com/'
      }
    });

    if (!response.ok) {
      throw new Error(`BSE API returned ${response.status}`);
    }

    const data = await response.json();

    // Filter for SGB securities (scrip codes starting with "SGB" in name)
    if (data.Table && Array.isArray(data.Table)) {
      for (const item of data.Table) {
        if (item.scrip_cd && item.security.includes('SGB')) {
          // Need to map BSE scrip code to ISIN
          // This requires a lookup from sgb_master table
          prices.push({
            isin: item.isin || '',
            exchange: 'BSE',
            ltp: parseFloat(item.ltradrt) || 0,
            prevClose: parseFloat(item.prevclose) || 0,
            open: parseFloat(item.open) || 0,
            high: parseFloat(item.high) || 0,
            low: parseFloat(item.low) || 0,
            volume: parseInt(item.trd_qty) || 0
          });
        }
      }
    }

    console.log(`BSE: Found ${prices.length} SGBs`);
  } catch (error) {
    console.error('BSE scraping failed:', error);
  }

  return prices;
}

/**
 * Scrape NSE SGB Prices
 * Source: NSE India Bonds
 */
async function scrapeNSE(): Promise<SGBPrice[]> {
  console.log('Scraping NSE...');
  const prices: SGBPrice[] = [];

  try {
    // NSE requires session cookies, so we need to first hit the main page
    const mainPage = await fetch('https://www.nseindia.com', {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        'Accept': 'text/html,application/xhtml+xml'
      }
    });

    const cookies = mainPage.headers.get('set-cookie') || '';

    // Then fetch the bonds data
    const url = 'https://www.nseindia.com/api/liveBonds-traded-in-capital-market?type=gsec';

    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        'Accept': 'application/json',
        'Referer': 'https://www.nseindia.com/market-data/bonds-traded-in-capital-market',
        'Cookie': cookies
      }
    });

    if (!response.ok) {
      throw new Error(`NSE API returned ${response.status}`);
    }

    const data = await response.json();

    // Filter for SGB securities
    if (data.data && Array.isArray(data.data)) {
      for (const item of data.data) {
        if (item.symbol && item.symbol.includes('SGB')) {
          prices.push({
            isin: item.isin || '',
            exchange: 'NSE',
            ltp: parseFloat(item.lastPrice) || 0,
            prevClose: parseFloat(item.previousClose) || 0,
            open: parseFloat(item.open) || 0,
            high: parseFloat(item.dayHigh) || 0,
            low: parseFloat(item.dayLow) || 0,
            volume: parseInt(item.totalTradedVolume) || 0
          });
        }
      }
    }

    console.log(`NSE: Found ${prices.length} SGBs`);
  } catch (error) {
    console.error('NSE scraping failed:', error);
  }

  return prices;
}

/**
 * Scrape Gold Price
 * Source: GoodReturns.in
 */
async function scrapeGoldPrice(): Promise<GoldPrice | null> {
  console.log('Scraping Gold Price...');

  try {
    const url = 'https://www.goodreturns.in/gold-rates/';

    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        'Accept': 'text/html'
      }
    });

    if (!response.ok) {
      throw new Error(`GoodReturns returned ${response.status}`);
    }

    const html = await response.text();

    // Parse the HTML to extract gold price
    // Look for the 24K gold price in Mumbai
    const priceMatch = html.match(/24K.*?₹\s*([\d,]+)/);

    if (priceMatch) {
      const pricePer10g = parseInt(priceMatch[1].replace(/,/g, ''));
      const pricePerGram = Math.round(pricePer10g / 10);

      console.log(`Gold Price: ₹${pricePerGram}/gram`);

      return {
        pricePerGram,
        pricePer10g,
        source: 'goodreturns'
      };
    }
  } catch (error) {
    console.error('Gold price scraping failed:', error);
  }

  return null;
}

/**
 * Alternative: Fetch from IBJA (India Bullion Association)
 */
async function scrapeIBJAGoldPrice(): Promise<GoldPrice | null> {
  console.log('Scraping IBJA Gold Price...');

  try {
    // IBJA official rates
    const url = 'https://ibjarates.com/';

    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
      }
    });

    const html = await response.text();

    // Parse IBJA rates (they show 999 purity gold)
    const priceMatch = html.match(/999.*?(\d{4,6})/);

    if (priceMatch) {
      const pricePer10g = parseInt(priceMatch[1]);
      return {
        pricePerGram: Math.round(pricePer10g / 10),
        pricePer10g,
        source: 'IBJA'
      };
    }
  } catch (error) {
    console.error('IBJA scraping failed:', error);
  }

  return null;
}

/**
 * Save prices to Supabase
 */
async function savePricesToDB(prices: SGBPrice[]) {
  if (prices.length === 0) return;

  const today = new Date().toISOString().split('T')[0];

  for (const price of prices) {
    if (!price.isin || !price.ltp) continue;

    try {
      const { error } = await supabase
        .from('sgb_prices')
        .upsert({
          isin: price.isin,
          exchange: price.exchange,
          trade_date: today,
          ltp: price.ltp,
          prev_close: price.prevClose,
          open_price: price.open,
          high_price: price.high,
          low_price: price.low,
          volume: price.volume,
          scraped_at: new Date().toISOString()
        }, {
          onConflict: 'isin,exchange,trade_date'
        });

      if (error) {
        console.error(`Error saving ${price.isin}:`, error.message);
      }
    } catch (err) {
      console.error(`Failed to save ${price.isin}:`, err);
    }
  }

  console.log(`Saved ${prices.length} prices to database`);
}

/**
 * Save gold price to Supabase
 */
async function saveGoldPriceToDB(goldPrice: GoldPrice) {
  const today = new Date().toISOString().split('T')[0];

  try {
    const { error } = await supabase
      .from('gold_prices')
      .upsert({
        price_date: today,
        price_inr_per_gram: goldPrice.pricePerGram,
        price_inr_per_10g: goldPrice.pricePer10g,
        source: goldPrice.source,
        city: 'Mumbai',
        purity: '24K',
        scraped_at: new Date().toISOString()
      }, {
        onConflict: 'price_date,source,city'
      });

    if (error) {
      console.error('Error saving gold price:', error.message);
    } else {
      console.log('Gold price saved to database');
    }
  } catch (err) {
    console.error('Failed to save gold price:', err);
  }
}

/**
 * Log scrape result
 */
async function logScrapeResult(
  source: string,
  status: 'success' | 'failed' | 'partial',
  recordsFound: number,
  errorMessage?: string
) {
  try {
    await supabase.from('scrape_logs').insert({
      source,
      scrape_type: 'prices',
      status,
      records_found: recordsFound,
      records_updated: recordsFound,
      error_message: errorMessage
    });
  } catch (err) {
    console.error('Failed to log scrape result:', err);
  }
}

/**
 * Main scraper function
 */
async function runScraper() {
  console.log('='.repeat(50));
  console.log('SGB Scraper Started:', new Date().toISOString());
  console.log('='.repeat(50));

  // Scrape BSE
  const bsePrices = await scrapeBSE();
  if (bsePrices.length > 0) {
    await savePricesToDB(bsePrices);
    await logScrapeResult('BSE', 'success', bsePrices.length);
  } else {
    await logScrapeResult('BSE', 'failed', 0, 'No data retrieved');
  }

  // Small delay between requests
  await new Promise(resolve => setTimeout(resolve, 2000));

  // Scrape NSE
  const nsePrices = await scrapeNSE();
  if (nsePrices.length > 0) {
    await savePricesToDB(nsePrices);
    await logScrapeResult('NSE', 'success', nsePrices.length);
  } else {
    await logScrapeResult('NSE', 'failed', 0, 'No data retrieved');
  }

  // Scrape Gold Price
  let goldPrice = await scrapeGoldPrice();
  if (!goldPrice) {
    goldPrice = await scrapeIBJAGoldPrice();
  }

  if (goldPrice) {
    await saveGoldPriceToDB(goldPrice);
    await logScrapeResult('GOLD', 'success', 1);
  } else {
    await logScrapeResult('GOLD', 'failed', 0, 'Could not fetch gold price');
  }

  console.log('='.repeat(50));
  console.log('Scraper Completed:', new Date().toISOString());
  console.log('='.repeat(50));
}

// Run if called directly
runScraper().catch(console.error);

export { scrapeBSE, scrapeNSE, scrapeGoldPrice, runScraper };
