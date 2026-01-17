import { NextRequest, NextResponse } from 'next/server';
import { calculateSGBReturns } from '@/lib/calculations';
import { XirrRequest } from '@/types';

export async function POST(request: NextRequest) {
  try {
    const body: XirrRequest = await request.json();

    const {
      buyPrice,
      buyDate,
      maturityDate,
      currentGoldPrice,
      goldGrowthRate = 8,
      couponRate = 2.5,
      units = 1
    } = body;

    // Validate required fields
    if (!buyPrice || !buyDate || !maturityDate || !currentGoldPrice) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Validate numeric values
    if (buyPrice <= 0 || currentGoldPrice <= 0) {
      return NextResponse.json(
        { success: false, error: 'Price values must be positive' },
        { status: 400 }
      );
    }

    // Calculate returns
    const result = calculateSGBReturns(
      buyPrice,
      buyDate,
      maturityDate,
      currentGoldPrice,
      goldGrowthRate,
      couponRate,
      units
    );

    return NextResponse.json({
      success: true,
      data: result
    });
  } catch (error) {
    console.error('Error calculating XIRR:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to calculate returns' },
      { status: 500 }
    );
  }
}
