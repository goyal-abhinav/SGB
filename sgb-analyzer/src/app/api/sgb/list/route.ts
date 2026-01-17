import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase';
import { getMockSGBListResponse } from '@/lib/mock-data';
import { SGBWithMetrics, GoldPrice } from '@/types';
import { calculateDiscount, calculateEffectiveYield, calculateRemainingMaturity } from '@/lib/calculations';

export const dynamic = 'force-dynamic';
export const revalidate = 60;

async function fetchFromSupabase(
  exchange: string,
  minDiscount: number,
  maxMaturity: number,
  sortBy: string,
  sortOrder: string
): Promise<{ sgbs: SGBWithMetrics[]; goldPrice: GoldPrice } | null> {
  try {
    const supabase = createServerClient();

    // Check if Supabase is configured
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL) {
      return null;
    }

    // Fetch gold price
    const { data: goldData } = await supabase
      .from('gold_prices')
      .select('*')
      .order('price_date', { ascending: false })
      .limit(1)
      .single();

    if (!goldData) return null;

    const goldPrice: GoldPrice = {
      pricePerGram: goldData.price_inr_per_gram,
      pricePer10g: goldData.price_inr_per_10g,
      change: 0,
      changePercent: 0,
      source: goldData.source,
      asOf: goldData.scraped_at
    };

    // Fetch SGBs with latest prices
    const { data: sgbData, error } = await supabase
      .from('sgb_master')
      .select(`
        *,
        sgb_latest_prices (*)
      `)
      .eq('is_active', true);

    if (error || !sgbData) return null;

    // Transform to SGBWithMetrics
    const sgbs: SGBWithMetrics[] = sgbData.map((sgb: any) => {
      const prices = sgb.sgb_latest_prices;
      const maturity = calculateRemainingMaturity(sgb.maturity_date);
      const bestPrice = Math.min(
        prices?.bse_ltp || Infinity,
        prices?.nse_ltp || Infinity
      );
      const actualBestPrice = bestPrice === Infinity ? null : bestPrice;
      const discount = actualBestPrice ? calculateDiscount(actualBestPrice, goldPrice.pricePerGram) : 0;

      return {
        isin: sgb.isin,
        seriesName: sgb.series_name,
        shortName: sgb.short_name,
        issueDate: sgb.issue_date,
        maturityDate: sgb.maturity_date,
        issuePrice: sgb.issue_price,
        couponRate: sgb.coupon_rate,
        remainingYears: maturity.years + maturity.months / 12,
        remainingMonths: maturity.totalMonths,
        remainingDisplay: maturity.display,
        bse: prices?.bse_ltp ? {
          ltp: prices.bse_ltp,
          prev_close: prices.bse_prev_close,
          open: null,
          high: prices.bse_high,
          low: prices.bse_low,
          volume: prices.bse_volume || 0,
          change: prices.bse_ltp - (prices.bse_prev_close || prices.bse_ltp),
          change_percent: prices.bse_prev_close
            ? ((prices.bse_ltp - prices.bse_prev_close) / prices.bse_prev_close) * 100
            : 0,
          updated_at: prices.bse_updated_at
        } : null,
        nse: prices?.nse_ltp ? {
          ltp: prices.nse_ltp,
          prev_close: prices.nse_prev_close,
          open: null,
          high: prices.nse_high,
          low: prices.nse_low,
          volume: prices.nse_volume || 0,
          change: prices.nse_ltp - (prices.nse_prev_close || prices.nse_ltp),
          change_percent: prices.nse_prev_close
            ? ((prices.nse_ltp - prices.nse_prev_close) / prices.nse_prev_close) * 100
            : 0,
          updated_at: prices.nse_updated_at
        } : null,
        bestPrice: actualBestPrice,
        bestExchange: prices?.best_exchange as 'BSE' | 'NSE' | null,
        goldPrice: goldPrice.pricePerGram,
        discount: Math.max(discount, 0),
        premium: Math.max(-discount, 0),
        xirr: null,
        effectiveYield: calculateEffectiveYield(discount, maturity.years + maturity.months / 12, sgb.coupon_rate)
      };
    });

    return { sgbs, goldPrice };
  } catch (error) {
    console.error('Supabase fetch failed:', error);
    return null;
  }
}

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;

    const exchange = searchParams.get('exchange') || 'all';
    const minDiscount = parseFloat(searchParams.get('minDiscount') || '0');
    const maxMaturity = parseFloat(searchParams.get('maxMaturity') || '100');
    const sortBy = searchParams.get('sortBy') || 'discount';
    const sortOrder = searchParams.get('sortOrder') || 'desc';

    // Try Supabase first, fallback to mock data
    let data = await fetchFromSupabase(exchange, minDiscount, maxMaturity, sortBy, sortOrder);

    if (!data) {
      // Fallback to mock data
      const mockResponse = getMockSGBListResponse();
      data = {
        sgbs: mockResponse.sgbs,
        goldPrice: mockResponse.goldPrice
      };
    }

    let filteredSGBs = [...data.sgbs];

    // Apply filters
    filteredSGBs = filteredSGBs.filter(sgb => {
      if (exchange !== 'all') {
        const hasExchangePrice = exchange === 'BSE' ? sgb.bse?.ltp : sgb.nse?.ltp;
        if (!hasExchangePrice) return false;
      }
      if (sgb.discount < minDiscount) return false;
      if (sgb.remainingYears > maxMaturity) return false;
      return true;
    });

    // Apply sorting
    filteredSGBs.sort((a, b) => {
      let valueA: number, valueB: number;

      switch (sortBy) {
        case 'discount':
          valueA = a.discount;
          valueB = b.discount;
          break;
        case 'yield':
          valueA = a.effectiveYield;
          valueB = b.effectiveYield;
          break;
        case 'maturity':
          valueA = a.remainingYears;
          valueB = b.remainingYears;
          break;
        case 'volume':
          valueA = (a.bse?.volume || 0) + (a.nse?.volume || 0);
          valueB = (b.bse?.volume || 0) + (b.nse?.volume || 0);
          break;
        case 'price':
          valueA = a.bestPrice || 0;
          valueB = b.bestPrice || 0;
          break;
        default:
          valueA = a.discount;
          valueB = b.discount;
      }

      return sortOrder === 'desc' ? valueB - valueA : valueA - valueB;
    });

    return NextResponse.json({
      success: true,
      data: {
        sgbs: filteredSGBs,
        goldPrice: data.goldPrice,
        totalCount: filteredSGBs.length,
        lastUpdated: new Date().toISOString()
      }
    });
  } catch (error) {
    console.error('Error fetching SGB list:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch SGB data' },
      { status: 500 }
    );
  }
}
