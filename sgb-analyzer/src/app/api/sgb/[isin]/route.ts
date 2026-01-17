import { NextRequest, NextResponse } from 'next/server';
import { getMockSGBByIsin, mockGoldPrice, generateMockPriceHistory } from '@/lib/mock-data';
import { getNextInterestDate, calculateRemainingInterest } from '@/lib/calculations';

export const dynamic = 'force-dynamic';

export async function GET(
  request: NextRequest,
  { params }: { params: { isin: string } }
) {
  try {
    const { isin } = params;

    if (!isin) {
      return NextResponse.json(
        { success: false, error: 'ISIN is required' },
        { status: 400 }
      );
    }

    const sgb = getMockSGBByIsin(isin);

    if (!sgb) {
      return NextResponse.json(
        { success: false, error: 'SGB not found' },
        { status: 404 }
      );
    }

    // Calculate additional details
    const nextInterestDate = getNextInterestDate(sgb.issueDate);
    const totalInterestRemaining = calculateRemainingInterest(
      sgb.bestPrice || sgb.issuePrice,
      sgb.maturityDate,
      sgb.couponRate
    );

    // Generate price history
    const priceHistory = generateMockPriceHistory(30);

    return NextResponse.json({
      success: true,
      data: {
        sgb,
        goldPrice: mockGoldPrice,
        priceHistory,
        nextInterestDate,
        totalInterestRemaining
      }
    });
  } catch (error) {
    console.error('Error fetching SGB details:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch SGB details' },
      { status: 500 }
    );
  }
}
