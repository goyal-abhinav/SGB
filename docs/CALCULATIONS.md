# SGB Analyzer - Calculation Reference

## Core Formulas

### 1. Discount/Premium from Gold Price

```typescript
/**
 * Calculate how much below (discount) or above (premium)
 * the SGB is trading relative to spot gold price
 */
function calculateDiscount(sgbPrice: number, goldPricePerGram: number): number {
  // SGB represents 1 gram of gold
  const discount = ((goldPricePerGram - sgbPrice) / goldPricePerGram) * 100;
  return Math.round(discount * 100) / 100;
}

// Example:
// Gold: ₹7,850/gram
// SGB: ₹6,250
// Discount = ((7850 - 6250) / 7850) × 100 = 20.38%
// Interpretation: SGB is 20.38% cheaper than buying physical gold
```

### 2. Remaining Maturity

```typescript
interface MaturityInfo {
  years: number;
  months: number;
  days: number;
  display: string;
}

function calculateRemainingMaturity(maturityDate: Date): MaturityInfo {
  const now = new Date();
  const diffMs = maturityDate.getTime() - now.getTime();
  const totalDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  const years = Math.floor(totalDays / 365);
  const remainingDays = totalDays % 365;
  const months = Math.floor(remainingDays / 30);
  const days = remainingDays % 30;

  let display = '';
  if (years > 0) display += `${years}y `;
  if (months > 0) display += `${months}m`;
  if (years === 0 && months === 0) display = `${days}d`;

  return { years, months, days, display: display.trim() };
}
```

### 3. XIRR (Extended Internal Rate of Return)

```typescript
interface Cashflow {
  date: Date;
  amount: number;
  type: 'investment' | 'interest' | 'maturity';
}

/**
 * Generate cashflow schedule for SGB investment
 */
function generateCashflows(
  buyDate: Date,
  buyPrice: number,
  maturityDate: Date,
  expectedMaturityPrice: number,
  couponRate: number = 2.5
): Cashflow[] {
  const cashflows: Cashflow[] = [];

  // Initial investment (negative)
  cashflows.push({
    date: buyDate,
    amount: -buyPrice,
    type: 'investment'
  });

  // Interest payments (semi-annual on issue anniversary)
  // Interest = buyPrice × couponRate / 100 / 2
  const interestPerPayment = (buyPrice * couponRate) / 100 / 2;

  // Find first interest date after buy date
  // Interest is paid on issue date anniversary (every 6 months)
  let interestDate = new Date(buyDate);

  // Simplified: assume interest every 6 months from buy date
  while (interestDate < maturityDate) {
    interestDate = addMonths(interestDate, 6);
    if (interestDate <= maturityDate) {
      cashflows.push({
        date: new Date(interestDate),
        amount: interestPerPayment,
        type: 'interest'
      });
    }
  }

  // Maturity redemption
  cashflows.push({
    date: maturityDate,
    amount: expectedMaturityPrice,
    type: 'maturity'
  });

  return cashflows;
}

/**
 * Calculate XIRR using Newton-Raphson method
 */
function calculateXIRR(cashflows: Cashflow[], guess: number = 0.1): number {
  const maxIterations = 100;
  const tolerance = 0.0001;

  // Convert to days from first cashflow
  const firstDate = cashflows[0].date;
  const values = cashflows.map(cf => ({
    amount: cf.amount,
    days: (cf.date.getTime() - firstDate.getTime()) / (1000 * 60 * 60 * 24)
  }));

  let rate = guess;

  for (let i = 0; i < maxIterations; i++) {
    let npv = 0;
    let dnpv = 0;

    for (const cf of values) {
      const factor = Math.pow(1 + rate, cf.days / 365);
      npv += cf.amount / factor;
      dnpv -= (cf.days / 365) * cf.amount / (factor * (1 + rate));
    }

    const newRate = rate - npv / dnpv;

    if (Math.abs(newRate - rate) < tolerance) {
      return newRate * 100; // Return as percentage
    }

    rate = newRate;
  }

  throw new Error('XIRR did not converge');
}

// Example usage:
// Buy SGBMAR29 at ₹6,250 today
// Maturity: March 2029 (3 years)
// Expected gold price at maturity: ₹9,200 (8% annual growth)
//
// Cashflows:
// -6,250 (today)
// +78.13 (interest every 6 months × 6 times)
// +9,200 (maturity)
//
// XIRR ≈ 12.5%
```

### 4. Effective Yield (Simple Approximation)

```typescript
/**
 * Quick estimate of annualized return
 * More intuitive but less accurate than XIRR
 */
function calculateEffectiveYield(
  discount: number,
  remainingYears: number,
  couponRate: number = 2.5
): number {
  // Capital appreciation annualized
  const capitalGainAnnualized = discount / remainingYears;

  // Total yield = capital gain + coupon
  const effectiveYield = capitalGainAnnualized + couponRate;

  return Math.round(effectiveYield * 100) / 100;
}

// Example:
// Discount: 20.38%
// Remaining: 2.6 years
// Coupon: 2.5%
//
// Effective Yield = (20.38 / 2.6) + 2.5 = 10.34%
```

### 5. Total Return Calculation

```typescript
interface ReturnBreakdown {
  capitalGain: number;
  interestIncome: number;
  totalReturn: number;
  percentageReturn: number;
}

function calculateTotalReturn(
  buyPrice: number,
  maturityPrice: number,
  holdingYears: number,
  couponRate: number = 2.5
): ReturnBreakdown {
  // Capital gain at maturity
  const capitalGain = maturityPrice - buyPrice;

  // Interest income (semi-annual for full years)
  const totalInterest = buyPrice * (couponRate / 100) * holdingYears;

  const totalReturn = capitalGain + totalInterest;
  const percentageReturn = (totalReturn / buyPrice) * 100;

  return {
    capitalGain,
    interestIncome: totalInterest,
    totalReturn,
    percentageReturn: Math.round(percentageReturn * 100) / 100
  };
}
```

### 6. Gold Price Projection

```typescript
/**
 * Project future gold price based on growth rate
 */
function projectGoldPrice(
  currentPrice: number,
  years: number,
  annualGrowthRate: number = 8
): number {
  // Compound growth formula: FV = PV × (1 + r)^n
  const futurePrice = currentPrice * Math.pow(1 + annualGrowthRate / 100, years);
  return Math.round(futurePrice);
}

// Example:
// Current gold: ₹7,850
// In 3 years at 8% growth:
// Future = 7850 × (1.08)^3 = ₹9,892
```

---

## Decision Metrics

### When is an SGB a Good Buy?

| Metric | Good | Average | Poor |
|--------|------|---------|------|
| Discount | > 15% | 5-15% | < 5% |
| XIRR | > 10% | 7-10% | < 7% |
| Remaining Maturity | 2-5 years | 5-7 years | < 2 years or > 7 years |
| Volume | > 100 | 20-100 | < 20 |

### Red Flags

- Trading at premium (negative discount)
- Very low volume (< 10 trades/day)
- Maturity < 6 months (limited upside)
- Very long maturity > 7 years (capital locked)

---

## Tax Considerations

```typescript
interface TaxCalculation {
  interestTaxable: number;      // Taxed at slab rate
  capitalGainsTax: number;      // Zero if held to maturity
  totalTax: number;
}

function calculateTax(
  interestIncome: number,
  capitalGains: number,
  heldToMaturity: boolean,
  taxSlab: number  // e.g., 30 for 30% bracket
): TaxCalculation {
  // Interest is always taxable at slab rate
  const interestTax = interestIncome * (taxSlab / 100);

  // Capital gains: ZERO if held to maturity
  // If sold before maturity: Long-term capital gains (after 3 years) = 20% with indexation
  let capitalGainsTax = 0;
  if (!heldToMaturity && capitalGains > 0) {
    capitalGainsTax = capitalGains * 0.20; // Simplified, ignoring indexation
  }

  return {
    interestTaxable: interestTax,
    capitalGainsTax,
    totalTax: interestTax + capitalGainsTax
  };
}
```

---

## Sample Data for Testing

```typescript
const testSGB = {
  isin: 'IN0020200389',
  seriesName: 'SGB 2020-21 Series XII',
  issueDate: new Date('2021-03-22'),
  maturityDate: new Date('2029-03-22'),
  issuePrice: 4662,
  couponRate: 2.5,
  currentBsePrice: 6250,
  currentNsePrice: 6245,
  currentGoldPrice: 7850
};

// Expected calculations:
// Discount: 20.38%
// Remaining: 3y 2m
// Effective Yield: 8.93%
// If gold grows 8%: XIRR ≈ 12.5%
```
