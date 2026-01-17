import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase';
import {
  runAllScrapers,
  normalizePrices,
  areMarketsOpen,
  ScraperResult
} from '@/lib/scrapers';

// Vercel Cron configuration
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 60;

interface ScrapeResponse {
  success: boolean;
  timestamp: string;
  duration: number;
  goldPrice: {
    pricePerGram: number;
    pricePer10g: number;
    source: string;
  } | null;
  bseCount: number;
  nseCount: number;
  errors: string[];
  marketsOpen: boolean;
}

/**
 * Cron endpoint - called by Vercel Cron or external scheduler
 *
 * Recommended cron schedule:
 * - During market hours (9:15 AM - 3:30 PM IST): Every 30 minutes
 * - Outside market hours: Every 4 hours
 *
 * Vercel cron expression: "15,45 3-10 * * 1-5" (UTC, which is IST-5:30)
 */
export async function GET(request: NextRequest) {
  // Verify cron secret (optional security)
  const authHeader = request.headers.get('authorization');
  const cronSecret = process.env.CRON_SECRET;

  if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const supabase = createServerClient();
  const today = new Date().toISOString().split('T')[0];
  const marketsOpen = areMarketsOpen();

  const response: ScrapeResponse = {
    success: false,
    timestamp: new Date().toISOString(),
    duration: 0,
    goldPrice: null,
    bseCount: 0,
    nseCount: 0,
    errors: [],
    marketsOpen,
  };

  try {
    // Run all scrapers
    console.log('Starting scrape job...');
    const scraperResult: ScraperResult = await runAllScrapers();

    response.duration = scraperResult.duration;
    response.errors = [...scraperResult.errors];

    // 1. Save gold price
    if (scraperResult.goldPrice) {
      const { error: goldError } = await supabase
        .from('gold_prices')
        .upsert({
          price_date: today,
          price_inr_per_gram: scraperResult.goldPrice.pricePerGram,
          price_inr_per_10g: scraperResult.goldPrice.pricePer10g,
          source: scraperResult.goldPrice.source,
          city: scraperResult.goldPrice.city,
          purity: scraperResult.goldPrice.purity,
          scraped_at: scraperResult.goldPrice.fetchedAt,
        }, {
          onConflict: 'price_date,source,city'
        });

      if (goldError) {
        response.errors.push(`Gold price save error: ${goldError.message}`);
      } else {
        response.goldPrice = {
          pricePerGram: scraperResult.goldPrice.pricePerGram,
          pricePer10g: scraperResult.goldPrice.pricePer10g,
          source: scraperResult.goldPrice.source,
        };
      }
    }

    // 2. Normalize and save SGB prices
    const normalizedPrices = normalizePrices(
      scraperResult.bsePrices,
      scraperResult.nsePrices
    );

    console.log(`Found ${scraperResult.bsePrices.length} BSE prices, ${scraperResult.nsePrices.length} NSE prices`);

    for (const price of normalizedPrices) {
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
          scraped_at: price.scrapedAt,
        }, {
          onConflict: 'isin,exchange,trade_date'
        });

      if (!error) {
        if (price.exchange === 'BSE') {
          response.bseCount++;
        } else {
          response.nseCount++;
        }
      } else {
        console.error(`Failed to save price for ${price.isin}:`, error.message);
      }
    }

    // 3. Update the latest prices materialized view/table
    await updateLatestPrices(supabase);

    // 4. Log the scrape
    const status = response.errors.length === 0 ? 'success' :
                   (response.bseCount + response.nseCount > 0 ? 'partial' : 'failed');

    await supabase.from('scrape_logs').insert({
      source: 'CRON',
      scrape_type: 'prices',
      status,
      records_found: scraperResult.bsePrices.length + scraperResult.nsePrices.length,
      records_updated: response.bseCount + response.nseCount,
      error_message: response.errors.length > 0 ? response.errors.join('; ') : null,
      duration_ms: response.duration,
      metadata: {
        goldPrice: response.goldPrice,
        marketsOpen,
        bseRaw: scraperResult.bsePrices.length,
        nseRaw: scraperResult.nsePrices.length,
      }
    });

    response.success = response.errors.length === 0 ||
                       (response.bseCount + response.nseCount > 0);

    console.log(`Scrape completed: BSE=${response.bseCount}, NSE=${response.nseCount}, errors=${response.errors.length}`);

    return NextResponse.json(response);

  } catch (error) {
    console.error('Cron job failed:', error);

    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    response.errors.push(errorMessage);

    // Log failure
    await supabase.from('scrape_logs').insert({
      source: 'CRON',
      scrape_type: 'prices',
      status: 'failed',
      error_message: errorMessage,
      duration_ms: Date.now() - new Date(response.timestamp).getTime(),
      metadata: { marketsOpen }
    });

    return NextResponse.json(response, { status: 500 });
  }
}

/**
 * Update the sgb_latest_prices table with most recent data
 */
async function updateLatestPrices(supabase: ReturnType<typeof createServerClient>) {
  try {
    // Call the database function to refresh latest prices
    // This aggregates the most recent prices from sgb_prices into sgb_latest_prices
    const { error } = await supabase.rpc('update_latest_prices');

    if (error) {
      console.error('Failed to update latest prices:', error);

      // Fallback: manual update if stored procedure doesn't exist
      await manualUpdateLatestPrices(supabase);
    }
  } catch (error) {
    console.error('Update latest prices error:', error);
    await manualUpdateLatestPrices(supabase);
  }
}

/**
 * Manual fallback for updating latest prices
 */
async function manualUpdateLatestPrices(supabase: ReturnType<typeof createServerClient>) {
  try {
    // Get all unique ISINs
    const { data: masters } = await supabase
      .from('sgb_master')
      .select('isin')
      .eq('is_active', true);

    if (!masters) return;

    for (const master of masters) {
      // Get latest BSE price
      const { data: bsePrice } = await supabase
        .from('sgb_prices')
        .select('*')
        .eq('isin', master.isin)
        .eq('exchange', 'BSE')
        .order('trade_date', { ascending: false })
        .limit(1)
        .single();

      // Get latest NSE price
      const { data: nsePrice } = await supabase
        .from('sgb_prices')
        .select('*')
        .eq('isin', master.isin)
        .eq('exchange', 'NSE')
        .order('trade_date', { ascending: false })
        .limit(1)
        .single();

      // Determine best price
      const bseLtp = bsePrice?.ltp || Infinity;
      const nseLtp = nsePrice?.ltp || Infinity;
      const bestExchange = bseLtp <= nseLtp ? 'BSE' : 'NSE';
      const bestPrice = Math.min(bseLtp, nseLtp);

      // Upsert into latest prices
      await supabase
        .from('sgb_latest_prices')
        .upsert({
          isin: master.isin,
          bse_ltp: bsePrice?.ltp || null,
          bse_prev_close: bsePrice?.prev_close || null,
          bse_high: bsePrice?.high_price || null,
          bse_low: bsePrice?.low_price || null,
          bse_volume: bsePrice?.volume || 0,
          bse_updated_at: bsePrice?.scraped_at || null,
          nse_ltp: nsePrice?.ltp || null,
          nse_prev_close: nsePrice?.prev_close || null,
          nse_high: nsePrice?.high_price || null,
          nse_low: nsePrice?.low_price || null,
          nse_volume: nsePrice?.volume || 0,
          nse_updated_at: nsePrice?.scraped_at || null,
          best_ltp: bestPrice === Infinity ? null : bestPrice,
          best_exchange: bestPrice === Infinity ? null : bestExchange,
          updated_at: new Date().toISOString(),
        }, {
          onConflict: 'isin'
        });
    }
  } catch (error) {
    console.error('Manual update latest prices error:', error);
  }
}

/**
 * POST endpoint for manual trigger with custom options
 */
export async function POST(request: NextRequest) {
  // Verify authorization
  const authHeader = request.headers.get('authorization');
  const cronSecret = process.env.CRON_SECRET;

  if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  // Delegate to GET handler
  return GET(request);
}
