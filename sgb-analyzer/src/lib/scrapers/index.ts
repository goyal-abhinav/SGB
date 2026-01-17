/**
 * Scraper Orchestrator
 *
 * Coordinates all scrapers and provides a unified interface
 * for fetching SGB and gold price data.
 */

import { fetchBSESGBPrices, scrapeBSEWebsite, BSESGBPrice } from './bse';
import { fetchNSESGBPrices, fetchNSEPricesBySymbol, NSESGBPrice } from './nse';
import { fetchGoldPriceWithRetry, GoldPriceData } from './gold';

export interface ScraperResult {
  success: boolean;
  bsePrices: BSESGBPrice[];
  nsePrices: NSESGBPrice[];
  goldPrice: GoldPriceData | null;
  errors: string[];
  timestamp: string;
  duration: number;
}

export interface NormalizedSGBPrice {
  isin: string;
  exchange: 'BSE' | 'NSE';
  ltp: number;
  prevClose: number;
  open: number;
  high: number;
  low: number;
  volume: number;
  scrapedAt: string;
}

/**
 * Run all scrapers and return consolidated results
 */
export async function runAllScrapers(): Promise<ScraperResult> {
  const startTime = Date.now();
  const errors: string[] = [];

  let bsePrices: BSESGBPrice[] = [];
  let nsePrices: NSESGBPrice[] = [];
  let goldPrice: GoldPriceData | null = null;

  // Run scrapers in parallel
  const [bseResult, nseResult, goldResult] = await Promise.allSettled([
    scrapeWithRetry('BSE', async () => {
      const prices = await fetchBSESGBPrices();
      if (prices.length === 0) {
        // Try fallback method
        return await scrapeBSEWebsite();
      }
      return prices;
    }),
    scrapeWithRetry('NSE', async () => {
      const prices = await fetchNSESGBPrices();
      if (prices.length === 0) {
        // Try fallback method
        return await fetchNSEPricesBySymbol();
      }
      return prices;
    }),
    fetchGoldPriceWithRetry(3),
  ]);

  // Process BSE result
  if (bseResult.status === 'fulfilled') {
    bsePrices = bseResult.value;
  } else {
    errors.push(`BSE scraper failed: ${bseResult.reason}`);
  }

  // Process NSE result
  if (nseResult.status === 'fulfilled') {
    nsePrices = nseResult.value;
  } else {
    errors.push(`NSE scraper failed: ${nseResult.reason}`);
  }

  // Process Gold result
  if (goldResult.status === 'fulfilled') {
    goldPrice = goldResult.value;
  } else {
    errors.push(`Gold price scraper failed: ${goldResult.reason}`);
  }

  const duration = Date.now() - startTime;

  return {
    success: errors.length === 0,
    bsePrices,
    nsePrices,
    goldPrice,
    errors,
    timestamp: new Date().toISOString(),
    duration,
  };
}

/**
 * Normalize BSE and NSE prices to a common format
 */
export function normalizePrices(
  bsePrices: BSESGBPrice[],
  nsePrices: NSESGBPrice[]
): NormalizedSGBPrice[] {
  const normalized: NormalizedSGBPrice[] = [];
  const now = new Date().toISOString();

  // Normalize BSE prices
  for (const price of bsePrices) {
    if (price.isin && price.ltp > 0) {
      normalized.push({
        isin: price.isin,
        exchange: 'BSE',
        ltp: price.ltp,
        prevClose: price.prevClose,
        open: price.open,
        high: price.high,
        low: price.low,
        volume: price.volume,
        scrapedAt: now,
      });
    }
  }

  // Normalize NSE prices
  for (const price of nsePrices) {
    if (price.isin && price.ltp > 0) {
      normalized.push({
        isin: price.isin,
        exchange: 'NSE',
        ltp: price.ltp,
        prevClose: price.prevClose,
        open: price.open,
        high: price.high,
        low: price.low,
        volume: price.volume,
        scrapedAt: now,
      });
    }
  }

  return normalized;
}

/**
 * Run a single scraper with retry logic
 */
async function scrapeWithRetry<T>(
  name: string,
  scraper: () => Promise<T>,
  maxRetries: number = 2
): Promise<T> {
  let lastError: Error | null = null;

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      const result = await scraper();
      console.log(`${name} scraper succeeded on attempt ${attempt}`);
      return result;
    } catch (error) {
      lastError = error as Error;
      console.error(`${name} scraper attempt ${attempt} failed:`, error);

      if (attempt < maxRetries) {
        // Wait before retrying
        await delay(1000 * attempt);
      }
    }
  }

  throw lastError || new Error(`${name} scraper failed after ${maxRetries} attempts`);
}

/**
 * Check if markets are open
 * BSE/NSE trading hours: 9:15 AM - 3:30 PM IST, Mon-Fri
 */
export function areMarketsOpen(): boolean {
  const now = new Date();
  const istOffset = 5.5 * 60 * 60 * 1000; // IST is UTC+5:30
  const istTime = new Date(now.getTime() + istOffset);

  const day = istTime.getUTCDay();
  const hours = istTime.getUTCHours();
  const minutes = istTime.getUTCMinutes();
  const totalMinutes = hours * 60 + minutes;

  // Monday = 1, Friday = 5
  if (day < 1 || day > 5) {
    return false;
  }

  // 9:15 AM = 555 minutes, 3:30 PM = 930 minutes
  return totalMinutes >= 555 && totalMinutes <= 930;
}

/**
 * Get recommended scrape interval based on market hours
 */
export function getRecommendedInterval(): number {
  if (areMarketsOpen()) {
    return 30 * 60 * 1000; // 30 minutes during market hours
  }
  return 4 * 60 * 60 * 1000; // 4 hours outside market hours
}

/**
 * Utility function to add delay
 */
function delay(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// Re-export types
export type { BSESGBPrice } from './bse';
export type { NSESGBPrice } from './nse';
export type { GoldPriceData } from './gold';
