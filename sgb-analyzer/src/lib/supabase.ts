import { createClient, SupabaseClient } from '@supabase/supabase-js';

// Build-safe defaults (will be overridden at runtime)
const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://placeholder.supabase.co';
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'placeholder-key';

// Check if Supabase is properly configured
export function isSupabaseConfigured(): boolean {
  return !!(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY &&
    !process.env.NEXT_PUBLIC_SUPABASE_URL.includes('placeholder')
  );
}

// Client for browser/client components
export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Server client with service role (for API routes)
export function createServerClient(): SupabaseClient {
  const serviceKey = process.env.SUPABASE_SERVICE_KEY;

  if (serviceKey && isSupabaseConfigured()) {
    return createClient(SUPABASE_URL, serviceKey);
  }

  // Fall back to anon key if service key not available
  return supabase;
}

// Database types based on our schema
export interface Database {
  public: {
    Tables: {
      sgb_master: {
        Row: {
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
          created_at: string;
          updated_at: string;
        };
      };
      sgb_prices: {
        Row: {
          id: string;
          isin: string;
          exchange: 'BSE' | 'NSE';
          trade_date: string;
          ltp: number | null;
          prev_close: number | null;
          open_price: number | null;
          high_price: number | null;
          low_price: number | null;
          close_price: number | null;
          volume: number;
          scraped_at: string;
        };
      };
      sgb_latest_prices: {
        Row: {
          isin: string;
          bse_ltp: number | null;
          bse_prev_close: number | null;
          bse_high: number | null;
          bse_low: number | null;
          bse_volume: number | null;
          bse_updated_at: string | null;
          nse_ltp: number | null;
          nse_prev_close: number | null;
          nse_high: number | null;
          nse_low: number | null;
          nse_volume: number | null;
          nse_updated_at: string | null;
          best_ltp: number | null;
          best_exchange: string | null;
          updated_at: string;
        };
      };
      gold_prices: {
        Row: {
          id: string;
          price_date: string;
          price_inr_per_gram: number;
          price_inr_per_10g: number;
          source: string;
          scraped_at: string;
        };
      };
      sgb_metrics: {
        Row: {
          isin: string;
          gold_price_used: number | null;
          discount_percent: number | null;
          premium_percent: number | null;
          xirr_percent: number | null;
          effective_yield: number | null;
          remaining_years: number | null;
          remaining_months: number | null;
          calculated_at: string;
        };
      };
    };
  };
}
