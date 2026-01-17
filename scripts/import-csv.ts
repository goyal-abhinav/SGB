/**
 * Import SGB prices from CSV file
 * Run with: npx tsx scripts/import-csv.ts
 */

import { createClient } from '@supabase/supabase-js';
import { readFileSync } from 'fs';
import { resolve } from 'path';

// Load env
const envPath = resolve(process.cwd(), '.env.local');
const envContent = readFileSync(envPath, 'utf-8');
const envVars: Record<string, string> = {};
envContent.split('\n').forEach(line => {
  const [key, ...valueParts] = line.split('=');
  if (key && valueParts.length) {
    envVars[key.trim()] = valueParts.join('=').trim();
  }
});

const supabaseUrl = envVars.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = envVars.SUPABASE_SERVICE_KEY || envVars.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('Missing Supabase credentials');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);
const today = new Date().toISOString().split('T')[0];

// Parse number from CSV (handles commas)
function parseNum(str: string): number {
  if (!str || str === '-') return 0;
  return parseFloat(str.replace(/,/g, '')) || 0;
}

// SGB data from the CSV
const sgbData = [
  { symbol: 'SGBFEB29XI', issuePrice: 4862, ltp: 16990, prevClose: 15797.93, open: 15801.50, high: 16990, low: 15801.50, volume: 158 },
  { symbol: 'SGBMAY26', issuePrice: 3064, ltp: 15500, prevClose: 14547.41, open: 15990, high: 16000.30, low: 15400, volume: 240 },
  { symbol: 'SGBDE30III', issuePrice: 5359, ltp: 17800, prevClose: 16949.30, open: 16903.01, high: 17800, low: 16903.01, volume: 528 },
  { symbol: 'SGBJUN27', issuePrice: 3146, ltp: 16300, prevClose: 15590.56, open: 15590.56, high: 16300, low: 15500, volume: 39 },
  { symbol: 'SGBJAN29X', issuePrice: 5054, ltp: 15950, prevClose: 15439.15, open: 15651, high: 16000.18, low: 15651, volume: 178 },
  { symbol: 'SGBAPR28I', issuePrice: 4589, ltp: 16500, prevClose: 15982.87, open: 16197.90, high: 16500, low: 16197.90, volume: 380 },
  { symbol: 'SGBAUG30', issuePrice: 5147, ltp: 17494, prevClose: 16956.06, open: 17249.99, high: 17494, low: 17244.99, volume: 342 },
  { symbol: 'SGBMAR30X', issuePrice: 5059, ltp: 16800, prevClose: 16383, open: 16500, high: 16800, low: 16403, volume: 242 },
  { symbol: 'SGBJUN28', issuePrice: 4627, ltp: 15749.84, prevClose: 15361.17, open: 15465.80, high: 15749.99, low: 15310, volume: 274 },
  { symbol: 'SGBAUG29V', issuePrice: 4740, ltp: 16900.10, prevClose: 16548.83, open: 16720, high: 16999, low: 16715, volume: 190 },
  { symbol: 'SGBJUL29IV', issuePrice: 4757, ltp: 15915, prevClose: 15587.70, open: 15838, high: 15920, low: 15502, volume: 458 },
  { symbol: 'SGBOC28VII', issuePrice: 5001, ltp: 15695, prevClose: 15392.53, open: 15480, high: 15695, low: 15480, volume: 234 },
  { symbol: 'SGBJUN29II', issuePrice: 4839, ltp: 16002, prevClose: 15706.23, open: 16100, high: 16100, low: 15516.04, volume: 241 },
  { symbol: 'SGBMAY28', issuePrice: 4540, ltp: 15630, prevClose: 15355.46, open: 15450, high: 15640, low: 15449, volume: 2874 },
  { symbol: 'SGBNOV26', issuePrice: 3133, ltp: 16099, prevClose: 15850, open: 15851, high: 16099, low: 15851, volume: 17 },
  { symbol: 'SGBN28VIII', issuePrice: 5127, ltp: 15981.52, prevClose: 15741.60, open: 15800.60, high: 16340, low: 15741.60, volume: 599 },
  { symbol: 'SGBD29VIII', issuePrice: 4741, ltp: 16410, prevClose: 16180.05, open: 16503.65, high: 16503.65, low: 16099.99, volume: 274 },
  { symbol: 'SGBJUL28IV', issuePrice: 4802, ltp: 15574, prevClose: 15357.21, open: 15420, high: 15574, low: 15420, volume: 1117 },
  { symbol: 'SGBSEP31II', issuePrice: 5873, ltp: 17238, prevClose: 17009.43, open: 17284, high: 17375, low: 17011, volume: 1443 },
  { symbol: 'SGBJU29III', issuePrice: 4839, ltp: 15789.01, prevClose: 15579.59, open: 15750, high: 15850, low: 15750, volume: 146 },
  { symbol: 'SGBOCT27', issuePrice: 3738, ltp: 16400, prevClose: 16191.99, open: 17811, high: 17811, low: 14762.10, volume: 17 },
  { symbol: 'SGBSEP28VI', issuePrice: 5067, ltp: 15601.01, prevClose: 15410.63, open: 15426, high: 15650, low: 15426, volume: 215 },
  { symbol: 'SGBMAY29I', issuePrice: 4589, ltp: 15849, prevClose: 15654.86, open: 15700, high: 15859.87, low: 15700, volume: 773 },
  { symbol: 'SGBAUG28V', issuePrice: 5284, ltp: 15900, prevClose: 15708.22, open: 15800, high: 15974, low: 15790, volume: 1706 },
  { symbol: 'SGBDE31III', issuePrice: 6149, ltp: 17399.99, prevClose: 17199.26, open: 17480, high: 17606.02, low: 17250.01, volume: 2018 },
  { symbol: 'SGBOCT27VI', issuePrice: 3785, ltp: 15890, prevClose: 15713.57, open: 15763.80, high: 15890, low: 15684.98, volume: 147 },
  { symbol: 'SGBMR29XII', issuePrice: 4612, ltp: 15720, prevClose: 15552.69, open: 15689, high: 15749, low: 15600, volume: 354 },
  { symbol: 'SGBJUN30', issuePrice: 5041, ltp: 16975.03, prevClose: 16795.45, open: 16800, high: 17250, low: 16795.45, volume: 187 },
  { symbol: 'SGBJAN27', issuePrice: 3164, ltp: 15650, prevClose: 15499.99, open: 15462.75, high: 15650, low: 15462.75, volume: 91 },
  { symbol: 'SGBJAN29IX', issuePrice: 4950, ltp: 15950, prevClose: 15801, open: 15910, high: 15950, low: 15850, volume: 183 },
  { symbol: 'SGBJUN31I', issuePrice: 5876, ltp: 17164.26, prevClose: 17018.52, open: 17146, high: 17179.91, low: 17091, volume: 870 },
  { symbol: 'SGBNV29VII', issuePrice: 4711, ltp: 16025, prevClose: 15889.51, open: 16000, high: 16200, low: 15972, volume: 179 },
  { symbol: 'SGBSEP29VI', issuePrice: 4682, ltp: 16001, prevClose: 15867.18, open: 15868, high: 16198, low: 15799.57, volume: 318 },
  { symbol: 'SGBFEB32IV', issuePrice: 6213, ltp: 18990, prevClose: 18851.22, open: 19000, high: 19450, low: 18800, volume: 4085 },
  { symbol: 'SGBSEP27', issuePrice: 3449, ltp: 15800, prevClose: 15700, open: 15762.80, high: 15801, low: 15600, volume: 22 },
  { symbol: 'SGBDC27VII', issuePrice: 3745, ltp: 15995.71, prevClose: 15904.60, open: 16788, high: 16788, low: 15995.71, volume: 64 },
  { symbol: 'SGBAUG27', issuePrice: 3449, ltp: 16099.99, prevClose: 16014.34, open: 16014.34, high: 16150, low: 16014.34, volume: 85 },
  { symbol: 'SGBMAR31IV', issuePrice: 5561, ltp: 17249, prevClose: 17198.20, open: 17704.04, high: 17704.04, low: 17029.60, volume: 292 },
  { symbol: 'SGBJAN30IX', issuePrice: 4736, ltp: 16316.01, prevClose: 16286.38, open: 16301.01, high: 16569, low: 16300.01, volume: 205 },
  { symbol: 'SGBFEB28IX', issuePrice: 4020, ltp: 15550, prevClose: 15526.26, open: 15641, high: 15863, low: 15550, volume: 115 },
  { symbol: 'SGBFEB27', issuePrice: 3276, ltp: 15903, prevClose: 15900, open: 15901, high: 15903, low: 15901, volume: 7 },
  { symbol: 'SGBDEC26', issuePrice: 3069, ltp: 16099, prevClose: 16099, open: 16099, high: 16099, low: 16099, volume: 1 },
  { symbol: 'SGBOCT26', issuePrice: 3096, ltp: 15842, prevClose: 15842, open: 15842, high: 15842, low: 15842, volume: 1 },
  { symbol: 'SGBMAR28X', issuePrice: 4210, ltp: 15928.92, prevClose: 15961.50, open: 15929, high: 15929, low: 15838.71, volume: 27 },
  { symbol: 'SGBJ28VIII', issuePrice: 3966, ltp: 15770.75, prevClose: 15848.28, open: 15846.86, high: 16099, low: 15770.75, volume: 74 },
  { symbol: 'SGBJUL27', issuePrice: 3393, ltp: 15373.32, prevClose: 15799, open: 15801, high: 15841, low: 15373.32, volume: 11 },
];

// Map symbol to approximate maturity dates (based on naming convention)
function getMaturityDate(symbol: string): string {
  const monthMap: Record<string, string> = {
    'JAN': '01', 'FEB': '02', 'MAR': '03', 'MR': '03', 'APR': '04',
    'MAY': '05', 'JUN': '06', 'JU': '06', 'JUL': '07', 'AUG': '08',
    'SEP': '09', 'OCT': '10', 'OC': '10', 'NOV': '11', 'NV': '11',
    'DEC': '12', 'DE': '12', 'DC': '12', 'D': '12', 'N': '11'
  };

  // Extract month and year from symbol like SGBMAR29, SGBFEB32IV
  const match = symbol.match(/SGB([A-Z]+)(\d{2})/i);
  if (match) {
    const monthStr = match[1].toUpperCase();
    const year = parseInt(match[2]) + 2000;

    // Find matching month
    for (const [key, value] of Object.entries(monthMap)) {
      if (monthStr.startsWith(key)) {
        return `${year}-${value}-15`; // Approximate to 15th of month
      }
    }
  }

  return '2030-01-15'; // Default
}

async function importData() {
  console.log('Starting import...\n');

  // 1. Get current gold price (approximate from SGB prices - SGBs trade at discount)
  const avgLtp = sgbData.reduce((sum, s) => sum + s.ltp, 0) / sgbData.length;
  const goldPrice = Math.round(avgLtp * 1.15); // Rough estimate - SGBs at ~13% discount

  console.log(`Estimated gold price: ₹${goldPrice}/gram`);

  // Insert gold price
  const { error: goldError } = await supabase
    .from('gold_prices')
    .upsert({
      price_date: today,
      price_inr_per_gram: Math.round(goldPrice / 10),
      price_inr_per_10g: goldPrice,
      source: 'estimated',
      city: 'Mumbai',
      purity: '24K',
      scraped_at: new Date().toISOString(),
    }, { onConflict: 'price_date,source,city' });

  if (goldError) {
    console.error('Gold price error:', goldError.message);
  } else {
    console.log('✓ Gold price updated\n');
  }

  // 2. Process each SGB
  let successCount = 0;
  for (const sgb of sgbData) {
    const maturityDate = getMaturityDate(sgb.symbol);
    const issueDate = new Date(maturityDate);
    issueDate.setFullYear(issueDate.getFullYear() - 8); // SGBs are 8-year bonds

    // Generate ISIN (placeholder - real ISINs would need to be mapped)
    const isin = `IN00${sgb.symbol.replace(/[^A-Z0-9]/g, '').substring(0, 8).padEnd(8, '0')}`;

    console.log(`Processing ${sgb.symbol} (${isin})...`);

    // Insert/update master data
    const { error: masterError } = await supabase
      .from('sgb_master')
      .upsert({
        isin: isin,
        series_name: `Sovereign Gold Bond ${sgb.symbol}`,
        short_name: sgb.symbol,
        issue_date: issueDate.toISOString().split('T')[0],
        maturity_date: maturityDate,
        issue_price: sgb.issuePrice,
        coupon_rate: 2.5,
        nse_symbol: sgb.symbol,
        is_active: true,
      }, { onConflict: 'isin' });

    if (masterError) {
      console.error(`  Master error: ${masterError.message}`);
      continue;
    }

    // Insert NSE price
    const { error: priceError } = await supabase
      .from('sgb_prices')
      .upsert({
        isin: isin,
        exchange: 'NSE',
        trade_date: today,
        ltp: sgb.ltp,
        prev_close: sgb.prevClose,
        open_price: sgb.open,
        high_price: sgb.high,
        low_price: sgb.low,
        volume: sgb.volume,
        scraped_at: new Date().toISOString(),
      }, { onConflict: 'isin,exchange,trade_date' });

    if (priceError) {
      console.error(`  Price error: ${priceError.message}`);
      continue;
    }

    // Update latest prices
    const { error: latestError } = await supabase
      .from('sgb_latest_prices')
      .upsert({
        isin: isin,
        nse_ltp: sgb.ltp,
        nse_prev_close: sgb.prevClose,
        nse_high: sgb.high,
        nse_low: sgb.low,
        nse_volume: sgb.volume,
        nse_updated_at: new Date().toISOString(),
        best_ltp: sgb.ltp,
        best_exchange: 'NSE',
        updated_at: new Date().toISOString(),
      }, { onConflict: 'isin' });

    if (latestError) {
      console.error(`  Latest error: ${latestError.message}`);
      continue;
    }

    console.log(`  ✓ Done`);
    successCount++;
  }

  console.log(`\nImport completed: ${successCount}/${sgbData.length} SGBs updated`);
}

importData().catch(console.error);
