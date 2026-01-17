import { NextResponse } from 'next/server';
import { mockGoldPrice } from '@/lib/mock-data';

export const dynamic = 'force-dynamic';
export const revalidate = 300; // Revalidate every 5 minutes

export async function GET() {
  try {
    // In production, this would fetch from Supabase or scrape live data
    // For now, return mock data
    return NextResponse.json({
      success: true,
      data: mockGoldPrice
    });
  } catch (error) {
    console.error('Error fetching gold price:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch gold price' },
      { status: 500 }
    );
  }
}
