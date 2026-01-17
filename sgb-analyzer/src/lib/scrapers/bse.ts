/**
 * BSE India Scraper for Sovereign Gold Bond Prices
 *
 * BSE provides SGB data through their debt market segment.
 * API endpoint: https://api.bseindia.com/BseIndiaAPI/api/
 */

export interface BSESGBPrice {
  isin: string;
  scripCode: string;
  scripName: string;
  ltp: number;
  prevClose: number;
  open: number;
  high: number;
  low: number;
  volume: number;
  lastTradeTime: string;
}

interface BSEApiResponse {
  Table?: Array<{
    scrip_cd: string;
    scrip_id: string;
    Scrip_Name: string;
    ISIN_NUMBER: string;
    LTP: string;
    PREVCLOSE: string;
    OPEN: string;
    HIGH: string;
    LOW: string;
    TRDQTY: string;
    LTT: string;
  }>;
}

const BSE_HEADERS = {
  'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
  'Accept': 'application/json, text/plain, */*',
  'Accept-Language': 'en-US,en;q=0.9',
  'Referer': 'https://www.bseindia.com/',
  'Origin': 'https://www.bseindia.com',
};

/**
 * Fetch all SGB prices from BSE
 */
export async function fetchBSESGBPrices(): Promise<BSESGBPrice[]> {
  const prices: BSESGBPrice[] = [];

  try {
    // BSE uses a different approach - we need to fetch bond data by category
    // SGB scrip codes typically start with '5' and have specific patterns

    // Method 1: Try the debt market API
    const debtResponse = await fetchDebtMarketData();
    if (debtResponse.length > 0) {
      return debtResponse;
    }

    // Method 2: Fallback to individual scrip lookup using known ISINs
    const knownISINs = await getKnownSGBISINs();
    for (const isin of knownISINs) {
      const price = await fetchSingleSGBPrice(isin);
      if (price) {
        prices.push(price);
      }
      // Add delay to avoid rate limiting
      await delay(200);
    }

    return prices;
  } catch (error) {
    console.error('BSE scraper error:', error);
    return prices;
  }
}

/**
 * Fetch debt market data from BSE API
 */
async function fetchDebtMarketData(): Promise<BSESGBPrice[]> {
  const prices: BSESGBPrice[] = [];

  try {
    // BSE debt market endpoint for gold bonds
    const url = 'https://api.bseindia.com/BseIndiaAPI/api/GetGBMarket/w?Atea=GSB';

    const response = await fetch(url, {
      headers: BSE_HEADERS,
      signal: AbortSignal.timeout(15000),
    });

    if (!response.ok) {
      console.log('BSE debt market API returned:', response.status);
      return prices;
    }

    const data: BSEApiResponse = await response.json();

    if (data.Table && Array.isArray(data.Table)) {
      for (const item of data.Table) {
        // Filter for SGBs (typically have "SOVEREIGN GOLD BOND" or "SGB" in name)
        if (item.Scrip_Name?.includes('SOVEREIGN') || item.Scrip_Name?.includes('SGB')) {
          prices.push({
            isin: item.ISIN_NUMBER,
            scripCode: item.scrip_cd,
            scripName: item.Scrip_Name,
            ltp: parseFloat(item.LTP) || 0,
            prevClose: parseFloat(item.PREVCLOSE) || 0,
            open: parseFloat(item.OPEN) || 0,
            high: parseFloat(item.HIGH) || 0,
            low: parseFloat(item.LOW) || 0,
            volume: parseInt(item.TRDQTY) || 0,
            lastTradeTime: item.LTT || '',
          });
        }
      }
    }

    return prices;
  } catch (error) {
    console.error('BSE debt market fetch error:', error);
    return prices;
  }
}

/**
 * Fetch price for a single SGB by ISIN
 */
async function fetchSingleSGBPrice(isin: string): Promise<BSESGBPrice | null> {
  try {
    const url = `https://api.bseindia.com/BseIndiaAPI/api/StockReachGraph/w?scripcode=&flag=0&fromdate=&todate=&seression=&isinnumber=${isin}`;

    const response = await fetch(url, {
      headers: BSE_HEADERS,
      signal: AbortSignal.timeout(10000),
    });

    if (!response.ok) return null;

    const data = await response.json();

    if (data && data.Table && data.Table[0]) {
      const item = data.Table[0];
      return {
        isin: isin,
        scripCode: item.scrip_cd || '',
        scripName: item.Scrip_Name || '',
        ltp: parseFloat(item.LTP) || 0,
        prevClose: parseFloat(item.PREVCLOSE) || 0,
        open: parseFloat(item.OPEN) || 0,
        high: parseFloat(item.HIGH) || 0,
        low: parseFloat(item.LOW) || 0,
        volume: parseInt(item.TRDQTY) || 0,
        lastTradeTime: item.LTT || '',
      };
    }

    return null;
  } catch (error) {
    console.error(`BSE fetch error for ISIN ${isin}:`, error);
    return null;
  }
}

/**
 * Get list of known SGB ISINs from database or static list
 */
async function getKnownSGBISINs(): Promise<string[]> {
  // These are actual SGB ISINs that trade on BSE
  // In production, this would come from the database
  return [
    'IN0020200389', // SGBMAR29
    'IN0020200371', // SGBMAR29XI
    'IN0020200363', // SGBFEB29
    'IN0020190323', // SGBMAR28
    'IN0020180213', // SGBFEB27
    'IN0020170287', // SGBMAR26
    'IN0020230066', // SGBFEB32IV
    'IN0020240001', // SGBJUN32
    'IN0020220308', // SGB2022-23 I
    'IN0020220316', // SGB2022-23 II
    'IN0020220324', // SGB2022-23 III
    'IN0020220332', // SGB2022-23 IV
    'IN0020210291', // SGB2021-22 I
    'IN0020210309', // SGB2021-22 II
    'IN0020210317', // SGB2021-22 III
    'IN0020210325', // SGB2021-22 IV
  ];
}

/**
 * Utility function to add delay
 */
function delay(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Alternative method: Scrape BSE website directly
 * Used as fallback if API is unavailable
 */
export async function scrapeBSEWebsite(): Promise<BSESGBPrice[]> {
  const prices: BSESGBPrice[] = [];

  try {
    const url = 'https://www.bseindia.com/markets/debt/debt_corp_spreads.aspx?inst_type=SGBS';

    const response = await fetch(url, {
      headers: {
        ...BSE_HEADERS,
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8',
      },
      signal: AbortSignal.timeout(15000),
    });

    if (!response.ok) return prices;

    const html = await response.text();

    // Parse HTML to extract SGB data
    // This is a basic regex-based parser - in production, use a proper HTML parser
    const tableMatch = html.match(/<table[^>]*id="ctl00_ContentPlaceHolder1_gvData"[^>]*>([\s\S]*?)<\/table>/i);

    if (tableMatch) {
      const rows = tableMatch[1].match(/<tr[^>]*>([\s\S]*?)<\/tr>/gi);
      if (rows) {
        for (const row of rows.slice(1)) { // Skip header row
          const cells = row.match(/<td[^>]*>([\s\S]*?)<\/td>/gi);
          if (cells && cells.length >= 8) {
            const extractText = (cell: string) => cell.replace(/<[^>]*>/g, '').trim();

            prices.push({
              isin: extractText(cells[1]),
              scripCode: extractText(cells[0]),
              scripName: extractText(cells[2]),
              ltp: parseFloat(extractText(cells[3])) || 0,
              prevClose: parseFloat(extractText(cells[4])) || 0,
              open: parseFloat(extractText(cells[5])) || 0,
              high: parseFloat(extractText(cells[6])) || 0,
              low: parseFloat(extractText(cells[7])) || 0,
              volume: parseInt(extractText(cells[8])) || 0,
              lastTradeTime: new Date().toISOString(),
            });
          }
        }
      }
    }

    return prices;
  } catch (error) {
    console.error('BSE website scrape error:', error);
    return prices;
  }
}
