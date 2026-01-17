import { SGBWithMetrics, GoldPrice, SGBListResponse, PriceHistoryItem } from '@/types';

// Current gold price (mock)
export const mockGoldPrice: GoldPrice = {
  pricePerGram: 7850,
  pricePer10g: 78500,
  change: 45,
  changePercent: 0.58,
  source: 'IBJA',
  asOf: new Date().toISOString()
};

// Mock SGB data
export const mockSGBs: SGBWithMetrics[] = [
  {
    isin: 'IN0020200389',
    seriesName: 'Sovereign Gold Bond 2020-21 Series XII',
    shortName: 'SGBMAR29',
    issueDate: '2021-03-22',
    maturityDate: '2029-03-22',
    issuePrice: 4662,
    couponRate: 2.5,
    remainingYears: 3.2,
    remainingMonths: 38,
    remainingDisplay: '3y 2m',
    bse: {
      ltp: 6250,
      prev_close: 6200,
      open: 6210,
      high: 6280,
      low: 6190,
      volume: 150,
      change: 50,
      change_percent: 0.81,
      updated_at: new Date().toISOString()
    },
    nse: {
      ltp: 6245,
      prev_close: 6195,
      open: 6200,
      high: 6275,
      low: 6180,
      volume: 200,
      change: 50,
      change_percent: 0.81,
      updated_at: new Date().toISOString()
    },
    bestPrice: 6245,
    bestExchange: 'NSE',
    goldPrice: 7850,
    discount: 20.38,
    premium: 0,
    xirr: 12.5,
    effectiveYield: 8.87
  },
  {
    isin: 'IN0020200371',
    seriesName: 'Sovereign Gold Bond 2020-21 Series XI',
    shortName: 'SGBMAR29XI',
    issueDate: '2021-03-01',
    maturityDate: '2029-03-01',
    issuePrice: 4662,
    couponRate: 2.5,
    remainingYears: 3.1,
    remainingMonths: 37,
    remainingDisplay: '3y 1m',
    bse: {
      ltp: 6180,
      prev_close: 6150,
      open: 6160,
      high: 6200,
      low: 6140,
      volume: 80,
      change: 30,
      change_percent: 0.49,
      updated_at: new Date().toISOString()
    },
    nse: {
      ltp: 6175,
      prev_close: 6145,
      open: 6150,
      high: 6195,
      low: 6130,
      volume: 120,
      change: 30,
      change_percent: 0.49,
      updated_at: new Date().toISOString()
    },
    bestPrice: 6175,
    bestExchange: 'NSE',
    goldPrice: 7850,
    discount: 21.34,
    premium: 0,
    xirr: 13.1,
    effectiveYield: 9.38
  },
  {
    isin: 'IN0020200363',
    seriesName: 'Sovereign Gold Bond 2020-21 Series X',
    shortName: 'SGBFEB29',
    issueDate: '2021-02-08',
    maturityDate: '2029-02-08',
    issuePrice: 4912,
    couponRate: 2.5,
    remainingYears: 3.1,
    remainingMonths: 37,
    remainingDisplay: '3y 1m',
    bse: {
      ltp: 6320,
      prev_close: 6280,
      open: 6290,
      high: 6350,
      low: 6270,
      volume: 95,
      change: 40,
      change_percent: 0.64,
      updated_at: new Date().toISOString()
    },
    nse: {
      ltp: 6315,
      prev_close: 6275,
      open: 6280,
      high: 6340,
      low: 6260,
      volume: 110,
      change: 40,
      change_percent: 0.64,
      updated_at: new Date().toISOString()
    },
    bestPrice: 6315,
    bestExchange: 'NSE',
    goldPrice: 7850,
    discount: 19.55,
    premium: 0,
    xirr: 11.8,
    effectiveYield: 8.81
  },
  {
    isin: 'IN0020190323',
    seriesName: 'Sovereign Gold Bond 2019-20 Series XII',
    shortName: 'SGBMAR28',
    issueDate: '2020-03-16',
    maturityDate: '2028-03-16',
    issuePrice: 4215,
    couponRate: 2.5,
    remainingYears: 2.2,
    remainingMonths: 26,
    remainingDisplay: '2y 2m',
    bse: {
      ltp: 6050,
      prev_close: 6020,
      open: 6025,
      high: 6080,
      low: 6010,
      volume: 180,
      change: 30,
      change_percent: 0.50,
      updated_at: new Date().toISOString()
    },
    nse: {
      ltp: 6040,
      prev_close: 6010,
      open: 6015,
      high: 6070,
      low: 6000,
      volume: 220,
      change: 30,
      change_percent: 0.50,
      updated_at: new Date().toISOString()
    },
    bestPrice: 6040,
    bestExchange: 'NSE',
    goldPrice: 7850,
    discount: 23.06,
    premium: 0,
    xirr: 14.2,
    effectiveYield: 12.98
  },
  {
    isin: 'IN0020180213',
    seriesName: 'Sovereign Gold Bond 2018-19 Series IV',
    shortName: 'SGBFEB27',
    issueDate: '2019-02-25',
    maturityDate: '2027-02-25',
    issuePrice: 3214,
    couponRate: 2.5,
    remainingYears: 1.1,
    remainingMonths: 13,
    remainingDisplay: '1y 1m',
    bse: {
      ltp: 7200,
      prev_close: 7150,
      open: 7160,
      high: 7230,
      low: 7140,
      volume: 250,
      change: 50,
      change_percent: 0.70,
      updated_at: new Date().toISOString()
    },
    nse: {
      ltp: 7190,
      prev_close: 7140,
      open: 7150,
      high: 7220,
      low: 7130,
      volume: 280,
      change: 50,
      change_percent: 0.70,
      updated_at: new Date().toISOString()
    },
    bestPrice: 7190,
    bestExchange: 'NSE',
    goldPrice: 7850,
    discount: 8.41,
    premium: 0,
    xirr: 10.5,
    effectiveYield: 10.15
  },
  {
    isin: 'IN0020170287',
    seriesName: 'Sovereign Gold Bond 2017-18 Series IV',
    shortName: 'SGBMAR26',
    issueDate: '2018-03-26',
    maturityDate: '2026-03-26',
    issuePrice: 2961,
    couponRate: 2.5,
    remainingYears: 0.2,
    remainingMonths: 2,
    remainingDisplay: '2m',
    bse: {
      ltp: 7720,
      prev_close: 7680,
      open: 7690,
      high: 7750,
      low: 7670,
      volume: 350,
      change: 40,
      change_percent: 0.52,
      updated_at: new Date().toISOString()
    },
    nse: {
      ltp: 7710,
      prev_close: 7670,
      open: 7680,
      high: 7740,
      low: 7660,
      volume: 420,
      change: 40,
      change_percent: 0.52,
      updated_at: new Date().toISOString()
    },
    bestPrice: 7710,
    bestExchange: 'NSE',
    goldPrice: 7850,
    discount: 1.78,
    premium: 0,
    xirr: 8.2,
    effectiveYield: 11.40
  },
  {
    isin: 'IN0020230066',
    seriesName: 'Sovereign Gold Bond 2023-24 Series IV',
    shortName: 'SGBFEB32IV',
    issueDate: '2024-02-21',
    maturityDate: '2032-02-21',
    issuePrice: 6230,
    couponRate: 2.5,
    remainingYears: 6.1,
    remainingMonths: 73,
    remainingDisplay: '6y 1m',
    bse: {
      ltp: 6450,
      prev_close: 6420,
      open: 6430,
      high: 6480,
      low: 6410,
      volume: 65,
      change: 30,
      change_percent: 0.47,
      updated_at: new Date().toISOString()
    },
    nse: {
      ltp: 6445,
      prev_close: 6415,
      open: 6420,
      high: 6475,
      low: 6400,
      volume: 85,
      change: 30,
      change_percent: 0.47,
      updated_at: new Date().toISOString()
    },
    bestPrice: 6445,
    bestExchange: 'NSE',
    goldPrice: 7850,
    discount: 17.90,
    premium: 0,
    xirr: 9.8,
    effectiveYield: 5.44
  },
  {
    isin: 'IN0020240001',
    seriesName: 'Sovereign Gold Bond 2024-25 Series I',
    shortName: 'SGBJUN32',
    issueDate: '2024-06-21',
    maturityDate: '2032-06-21',
    issuePrice: 7213,
    couponRate: 2.5,
    remainingYears: 6.4,
    remainingMonths: 77,
    remainingDisplay: '6y 5m',
    bse: {
      ltp: 7100,
      prev_close: 7080,
      open: 7085,
      high: 7130,
      low: 7070,
      volume: 45,
      change: 20,
      change_percent: 0.28,
      updated_at: new Date().toISOString()
    },
    nse: {
      ltp: 7095,
      prev_close: 7075,
      open: 7080,
      high: 7125,
      low: 7065,
      volume: 55,
      change: 20,
      change_percent: 0.28,
      updated_at: new Date().toISOString()
    },
    bestPrice: 7095,
    bestExchange: 'NSE',
    goldPrice: 7850,
    discount: 9.62,
    premium: 0,
    xirr: 7.5,
    effectiveYield: 4.00
  }
];

// Generate mock price history
export function generateMockPriceHistory(days: number = 30): PriceHistoryItem[] {
  const history: PriceHistoryItem[] = [];
  const baseGold = 7800;
  const baseBse = 6200;
  const baseNse = 6195;

  for (let i = days; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);

    // Add some randomness
    const goldVariation = Math.random() * 100 - 50;
    const bseVariation = Math.random() * 80 - 40;
    const nseVariation = Math.random() * 80 - 40;

    history.push({
      date: date.toISOString().split('T')[0],
      bse: Math.round(baseBse + bseVariation + (days - i) * 2),
      nse: Math.round(baseNse + nseVariation + (days - i) * 2),
      gold: Math.round(baseGold + goldVariation + (days - i) * 1.5)
    });
  }

  return history;
}

// Get mock SGB list response
export function getMockSGBListResponse(): SGBListResponse {
  return {
    sgbs: mockSGBs,
    goldPrice: mockGoldPrice,
    totalCount: mockSGBs.length,
    lastUpdated: new Date().toISOString()
  };
}

// Get mock SGB by ISIN
export function getMockSGBByIsin(isin: string): SGBWithMetrics | undefined {
  return mockSGBs.find(sgb => sgb.isin === isin);
}
