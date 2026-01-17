// SGB Master Data
export interface SGBMaster {
  id: string;
  isin: string;
  series_name: string;
  short_name: string;
  issue_date: string;
  maturity_date: string;
  issue_price: number;
  coupon_rate: number;
  bse_scrip_code: string | null;
  nse_symbol: string | null;
  is_active: boolean;
}

// Price data for a single exchange
export interface ExchangePrice {
  ltp: number | null;
  prev_close: number | null;
  open: number | null;
  high: number | null;
  low: number | null;
  volume: number;
  change: number;
  change_percent: number;
  updated_at: string | null;
}

// Combined SGB with prices and metrics
export interface SGBWithMetrics {
  isin: string;
  seriesName: string;
  shortName: string;
  issueDate: string;
  maturityDate: string;
  issuePrice: number;
  couponRate: number;
  remainingYears: number;
  remainingMonths: number;
  remainingDisplay: string;
  bse: ExchangePrice | null;
  nse: ExchangePrice | null;
  bestPrice: number | null;
  bestExchange: 'BSE' | 'NSE' | null;
  goldPrice: number;
  discount: number;
  premium: number;
  xirr: number | null;
  effectiveYield: number;
}

// Gold price data
export interface GoldPrice {
  pricePerGram: number;
  pricePer10g: number;
  change: number;
  changePercent: number;
  source: string;
  asOf: string;
}

// API response wrapper
export interface ApiResponse<T> {
  success: boolean;
  data: T;
  error?: string;
}

// SGB List API response
export interface SGBListResponse {
  sgbs: SGBWithMetrics[];
  goldPrice: GoldPrice;
  totalCount: number;
  lastUpdated: string;
}

// SGB Detail response
export interface SGBDetailResponse {
  sgb: SGBWithMetrics;
  goldPrice: GoldPrice;
  priceHistory: PriceHistoryItem[];
  nextInterestDate: string;
  totalInterestRemaining: number;
}

// Price history item
export interface PriceHistoryItem {
  date: string;
  bse: number | null;
  nse: number | null;
  gold: number;
}

// XIRR calculation request
export interface XirrRequest {
  buyPrice: number;
  buyDate: string;
  maturityDate: string;
  currentGoldPrice: number;
  goldGrowthRate: number;
  couponRate?: number;
  units?: number;
}

// XIRR calculation response
export interface XirrResponse {
  xirr: number;
  totalReturn: number;
  totalReturnPercent: number;
  capitalGain: number;
  interestIncome: number;
  maturityValue: number;
  cashflows: Cashflow[];
}

// Cashflow item
export interface Cashflow {
  date: string;
  amount: number;
  type: 'investment' | 'interest' | 'maturity';
  cumulative: number;
}

// Filter options
export interface SGBFilters {
  exchange: 'all' | 'BSE' | 'NSE';
  minDiscount: number;
  maxMaturityYears: number;
  minVolume: number;
  sortBy: 'discount' | 'yield' | 'maturity' | 'volume' | 'price';
  sortOrder: 'asc' | 'desc';
}

// Quick stats
export interface QuickStats {
  totalActive: number;
  bestDiscount: {
    value: number;
    sgb: string;
  };
  highestYield: {
    value: number;
    sgb: string;
  };
  maturingSoon: number;
}
