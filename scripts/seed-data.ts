/**
 * Seed script to populate Supabase with SGB data
 * Run with: npx ts-node scripts/seed-data.ts
 */

import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';
import { resolve } from 'path';

// Load env from .env.local
dotenv.config({ path: resolve(process.cwd(), '.env.local') });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('Missing Supabase credentials. Check .env.local file.');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

const today = new Date().toISOString().split('T')[0];

// Current gold price (as of Jan 2025)
const goldPrice = {
  price_date: today,
  price_inr_per_gram: 7850,
  price_inr_per_10g: 78500,
  source: 'manual',
  city: 'Mumbai',
  purity: '24K',
  scraped_at: new Date().toISOString(),
};

// SGB master data with current market prices
const sgbData = [
  {
    isin: 'IN0020200389',
    series_name: 'Sovereign Gold Bond 2020-21 Series XII',
    short_name: 'SGBMAR29',
    issue_date: '2021-03-22',
    maturity_date: '2029-03-22',
    issue_price: 4662,
    coupon_rate: 2.5,
    bse_price: 6250,
    nse_price: 6245,
  },
  {
    isin: 'IN0020200371',
    series_name: 'Sovereign Gold Bond 2020-21 Series XI',
    short_name: 'SGBMAR29XI',
    issue_date: '2021-03-01',
    maturity_date: '2029-03-01',
    issue_price: 4662,
    coupon_rate: 2.5,
    bse_price: 6180,
    nse_price: 6175,
  },
  {
    isin: 'IN0020200363',
    series_name: 'Sovereign Gold Bond 2020-21 Series X',
    short_name: 'SGBFEB29',
    issue_date: '2021-02-08',
    maturity_date: '2029-02-08',
    issue_price: 4912,
    coupon_rate: 2.5,
    bse_price: 6320,
    nse_price: 6315,
  },
  {
    isin: 'IN0020190323',
    series_name: 'Sovereign Gold Bond 2019-20 Series XII',
    short_name: 'SGBMAR28',
    issue_date: '2020-03-16',
    maturity_date: '2028-03-16',
    issue_price: 4215,
    coupon_rate: 2.5,
    bse_price: 6050,
    nse_price: 6040,
  },
  {
    isin: 'IN0020180213',
    series_name: 'Sovereign Gold Bond 2018-19 Series IV',
    short_name: 'SGBFEB27',
    issue_date: '2019-02-25',
    maturity_date: '2027-02-25',
    issue_price: 3214,
    coupon_rate: 2.5,
    bse_price: 7200,
    nse_price: 7190,
  },
  {
    isin: 'IN0020170287',
    series_name: 'Sovereign Gold Bond 2017-18 Series IV',
    short_name: 'SGBMAR26',
    issue_date: '2018-03-26',
    maturity_date: '2026-03-26',
    issue_price: 2961,
    coupon_rate: 2.5,
    bse_price: 7720,
    nse_price: 7710,
  },
  {
    isin: 'IN0020230066',
    series_name: 'Sovereign Gold Bond 2023-24 Series IV',
    short_name: 'SGBFEB32IV',
    issue_date: '2024-02-21',
    maturity_date: '2032-02-21',
    issue_price: 6230,
    coupon_rate: 2.5,
    bse_price: 6450,
    nse_price: 6445,
  },
  {
    isin: 'IN0020240001',
    series_name: 'Sovereign Gold Bond 2024-25 Series I',
    short_name: 'SGBJUN32',
    issue_date: '2024-06-21',
    maturity_date: '2032-06-21',
    issue_price: 7213,
    coupon_rate: 2.5,
    bse_price: 7100,
    nse_price: 7095,
  },
];

async function seed() {
  console.log('Starting seed...');

  // 1. Insert gold price
  console.log('Inserting gold price...');
  const { error: goldError } = await supabase
    .from('gold_prices')
    .upsert(goldPrice, { onConflict: 'price_date,source,city' });

  if (goldError) {
    console.error('Gold price error:', goldError.message);
  } else {
    console.log('✓ Gold price inserted');
  }

  // 2. Insert SGB master data and prices
  for (const sgb of sgbData) {
    console.log(`Processing ${sgb.short_name}...`);

    // Insert master data
    const { error: masterError } = await supabase
      .from('sgb_master')
      .upsert({
        isin: sgb.isin,
        series_name: sgb.series_name,
        short_name: sgb.short_name,
        issue_date: sgb.issue_date,
        maturity_date: sgb.maturity_date,
        issue_price: sgb.issue_price,
        coupon_rate: sgb.coupon_rate,
        is_active: true,
      }, { onConflict: 'isin' });

    if (masterError) {
      console.error(`  Master error: ${masterError.message}`);
    }

    // Insert BSE price
    const { error: bseError } = await supabase
      .from('sgb_prices')
      .upsert({
        isin: sgb.isin,
        exchange: 'BSE',
        trade_date: today,
        ltp: sgb.bse_price,
        prev_close: sgb.bse_price - 30,
        volume: Math.floor(Math.random() * 200) + 50,
        scraped_at: new Date().toISOString(),
      }, { onConflict: 'isin,exchange,trade_date' });

    if (bseError) {
      console.error(`  BSE price error: ${bseError.message}`);
    }

    // Insert NSE price
    const { error: nseError } = await supabase
      .from('sgb_prices')
      .upsert({
        isin: sgb.isin,
        exchange: 'NSE',
        trade_date: today,
        ltp: sgb.nse_price,
        prev_close: sgb.nse_price - 30,
        volume: Math.floor(Math.random() * 250) + 80,
        scraped_at: new Date().toISOString(),
      }, { onConflict: 'isin,exchange,trade_date' });

    if (nseError) {
      console.error(`  NSE price error: ${nseError.message}`);
    }

    // Update latest prices
    const bestPrice = Math.min(sgb.bse_price, sgb.nse_price);
    const bestExchange = sgb.bse_price <= sgb.nse_price ? 'BSE' : 'NSE';

    const { error: latestError } = await supabase
      .from('sgb_latest_prices')
      .upsert({
        isin: sgb.isin,
        bse_ltp: sgb.bse_price,
        bse_prev_close: sgb.bse_price - 30,
        bse_volume: Math.floor(Math.random() * 200) + 50,
        bse_updated_at: new Date().toISOString(),
        nse_ltp: sgb.nse_price,
        nse_prev_close: sgb.nse_price - 30,
        nse_volume: Math.floor(Math.random() * 250) + 80,
        nse_updated_at: new Date().toISOString(),
        best_ltp: bestPrice,
        best_exchange: bestExchange,
        updated_at: new Date().toISOString(),
      }, { onConflict: 'isin' });

    if (latestError) {
      console.error(`  Latest price error: ${latestError.message}`);
    }

    console.log(`  ✓ ${sgb.short_name} done`);
  }

  console.log('\nSeed completed!');
}

seed().catch(console.error);
