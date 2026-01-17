import { addMonths, differenceInDays, format, parseISO } from 'date-fns';
import { Cashflow, XirrResponse } from '@/types';

/**
 * Calculate discount from gold price
 * Positive = SGB cheaper than gold (good to buy)
 * Negative = SGB more expensive than gold (premium)
 */
export function calculateDiscount(sgbPrice: number, goldPricePerGram: number): number {
  if (!sgbPrice || !goldPricePerGram) return 0;
  const discount = ((goldPricePerGram - sgbPrice) / goldPricePerGram) * 100;
  return Math.round(discount * 100) / 100;
}

/**
 * Calculate remaining maturity
 */
export function calculateRemainingMaturity(maturityDate: string | Date): {
  years: number;
  months: number;
  totalMonths: number;
  display: string;
} {
  const maturity = typeof maturityDate === 'string' ? parseISO(maturityDate) : maturityDate;
  const now = new Date();

  const totalDays = differenceInDays(maturity, now);
  if (totalDays <= 0) {
    return { years: 0, months: 0, totalMonths: 0, display: 'Matured' };
  }

  const years = Math.floor(totalDays / 365);
  const remainingDays = totalDays % 365;
  const months = Math.floor(remainingDays / 30);
  const totalMonths = Math.floor(totalDays / 30);

  let display = '';
  if (years > 0) {
    display = `${years}y ${months}m`;
  } else if (months > 0) {
    display = `${months}m`;
  } else {
    display = `${totalDays}d`;
  }

  return { years, months, totalMonths, display };
}

/**
 * Calculate effective yield (simple approximation)
 * Capital gain annualized + coupon rate
 */
export function calculateEffectiveYield(
  discount: number,
  remainingYears: number,
  couponRate: number = 2.5
): number {
  if (remainingYears <= 0) return couponRate;
  const capitalGainAnnualized = discount / remainingYears;
  return Math.round((capitalGainAnnualized + couponRate) * 100) / 100;
}

/**
 * Project future gold price based on compound growth
 */
export function projectGoldPrice(
  currentPrice: number,
  years: number,
  annualGrowthRate: number = 8
): number {
  return Math.round(currentPrice * Math.pow(1 + annualGrowthRate / 100, years));
}

/**
 * Generate cashflow schedule for SGB investment
 */
export function generateCashflows(
  buyPrice: number,
  buyDate: Date,
  maturityDate: Date,
  maturityValue: number,
  couponRate: number = 2.5,
  units: number = 1
): Cashflow[] {
  const cashflows: Cashflow[] = [];
  let cumulative = 0;

  // Initial investment (negative)
  const investment = -buyPrice * units;
  cumulative += investment;
  cashflows.push({
    date: format(buyDate, 'yyyy-MM-dd'),
    amount: investment,
    type: 'investment',
    cumulative
  });

  // Semi-annual interest payments
  // Interest = (buyPrice * couponRate / 100 / 2) per unit
  const interestPerPayment = Math.round((buyPrice * couponRate / 100 / 2) * units * 100) / 100;

  // Generate interest payment dates (every 6 months)
  let interestDate = new Date(buyDate);
  while (interestDate < maturityDate) {
    interestDate = addMonths(interestDate, 6);
    if (interestDate <= maturityDate) {
      cumulative += interestPerPayment;
      cashflows.push({
        date: format(interestDate, 'yyyy-MM-dd'),
        amount: interestPerPayment,
        type: 'interest',
        cumulative: Math.round(cumulative * 100) / 100
      });
    }
  }

  // Maturity redemption
  const maturityAmount = maturityValue * units;
  cumulative += maturityAmount;
  cashflows.push({
    date: format(maturityDate, 'yyyy-MM-dd'),
    amount: maturityAmount,
    type: 'maturity',
    cumulative: Math.round(cumulative * 100) / 100
  });

  return cashflows;
}

/**
 * Calculate XIRR using Newton-Raphson method
 * Returns annualized rate as percentage
 */
export function calculateXIRR(cashflows: Cashflow[], guess: number = 0.1): number {
  const maxIterations = 100;
  const tolerance = 0.0001;

  if (cashflows.length < 2) return 0;

  // Convert to numeric format
  const firstDate = parseISO(cashflows[0].date);
  const values = cashflows.map(cf => ({
    amount: cf.amount,
    days: differenceInDays(parseISO(cf.date), firstDate)
  }));

  let rate = guess;

  for (let i = 0; i < maxIterations; i++) {
    let npv = 0;
    let dnpv = 0;

    for (const cf of values) {
      const yearFraction = cf.days / 365;
      const factor = Math.pow(1 + rate, yearFraction);
      npv += cf.amount / factor;
      dnpv -= (yearFraction * cf.amount) / (factor * (1 + rate));
    }

    if (Math.abs(dnpv) < 0.0001) break; // Avoid division by zero

    const newRate = rate - npv / dnpv;

    if (Math.abs(newRate - rate) < tolerance) {
      return Math.round(newRate * 10000) / 100; // Return as percentage with 2 decimals
    }

    rate = newRate;

    // Bounds check to prevent divergence
    if (rate < -0.99) rate = -0.99;
    if (rate > 10) rate = 10;
  }

  return Math.round(rate * 10000) / 100;
}

/**
 * Calculate complete SGB returns
 */
export function calculateSGBReturns(
  buyPrice: number,
  buyDate: string,
  maturityDate: string,
  currentGoldPrice: number,
  goldGrowthRate: number = 8,
  couponRate: number = 2.5,
  units: number = 1
): XirrResponse {
  const buyDateObj = parseISO(buyDate);
  const maturityDateObj = parseISO(maturityDate);

  // Calculate remaining years
  const remainingYears = differenceInDays(maturityDateObj, buyDateObj) / 365;

  // Project gold price at maturity
  const maturityGoldPrice = projectGoldPrice(currentGoldPrice, remainingYears, goldGrowthRate);

  // Generate cashflows
  const cashflows = generateCashflows(
    buyPrice,
    buyDateObj,
    maturityDateObj,
    maturityGoldPrice,
    couponRate,
    units
  );

  // Calculate XIRR
  const xirr = calculateXIRR(cashflows);

  // Calculate totals
  const totalInvestment = buyPrice * units;
  const totalInterest = cashflows
    .filter(cf => cf.type === 'interest')
    .reduce((sum, cf) => sum + cf.amount, 0);
  const maturityValue = maturityGoldPrice * units;
  const capitalGain = maturityValue - totalInvestment;
  const totalReturn = capitalGain + totalInterest;
  const totalReturnPercent = (totalReturn / totalInvestment) * 100;

  return {
    xirr,
    totalReturn: Math.round(totalReturn * 100) / 100,
    totalReturnPercent: Math.round(totalReturnPercent * 100) / 100,
    capitalGain: Math.round(capitalGain * 100) / 100,
    interestIncome: Math.round(totalInterest * 100) / 100,
    maturityValue: Math.round(maturityValue * 100) / 100,
    cashflows
  };
}

/**
 * Calculate next interest payment date based on issue date
 */
export function getNextInterestDate(issueDate: string): string {
  const issue = parseISO(issueDate);
  const now = new Date();

  let nextDate = new Date(issue);

  // Find the next interest date (every 6 months from issue date)
  while (nextDate <= now) {
    nextDate = addMonths(nextDate, 6);
  }

  return format(nextDate, 'yyyy-MM-dd');
}

/**
 * Calculate total remaining interest payments
 */
export function calculateRemainingInterest(
  currentPrice: number,
  maturityDate: string,
  couponRate: number = 2.5
): number {
  const maturity = parseISO(maturityDate);
  const now = new Date();

  const remainingDays = differenceInDays(maturity, now);
  if (remainingDays <= 0) return 0;

  // Number of remaining semi-annual payments
  const remainingPayments = Math.floor(remainingDays / 182.5);
  const interestPerPayment = (currentPrice * couponRate / 100) / 2;

  return Math.round(remainingPayments * interestPerPayment * 100) / 100;
}
