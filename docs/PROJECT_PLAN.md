# SGB Analyzer - Project Plan

## Executive Summary

Build an MVP SGB (Sovereign Gold Bond) analyzer in **2-3 weeks** using:
- **Frontend**: Next.js 14 + Tailwind CSS (deployed on Vercel)
- **Backend**: Next.js API Routes + Python scraper
- **Database**: Supabase (PostgreSQL)
- **Data Source**: Web scraping from BSE/NSE/MoneyControl

---

## Phase 1: MVP Scope (Weeks 1-3)

### In Scope
- [ ] SGB listings with real-time market data
- [ ] Gold price benchmarking
- [ ] Discount/premium calculations
- [ ] XIRR yield calculator
- [ ] Basic filters and sorting
- [ ] Mobile-responsive UI
- [ ] Educational content pages

### Out of Scope (Phase 2)
- User authentication
- Watchlists and alerts
- Portfolio tracking
- Historical charts (beyond 30 days)
- Dark mode
- Comparison tools (SGB vs ETF vs Physical)

---

## System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         FRONTEND (Vercel)                        │
│                    Next.js 14 + Tailwind CSS                     │
├─────────────────────────────────────────────────────────────────┤
│  Pages:                                                          │
│  ├── / (Dashboard - SGB Listings)                               │
│  ├── /sgb/[isin] (SGB Detail Page)                              │
│  ├── /calculator (XIRR Calculator)                              │
│  ├── /learn (Educational Content)                               │
│  └── /about (About + Disclaimer)                                │
├─────────────────────────────────────────────────────────────────┤
│                         API ROUTES                               │
│  ├── /api/sgb/list                                              │
│  ├── /api/sgb/[isin]                                            │
│  ├── /api/gold-price                                            │
│  └── /api/calculate-xirr                                        │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                      SUPABASE (Database)                         │
├─────────────────────────────────────────────────────────────────┤
│  Tables:                                                         │
│  ├── sgb_master (SGB metadata)                                  │
│  ├── sgb_prices (daily price history)                           │
│  ├── gold_prices (gold price history)                           │
│  └── scrape_logs (scraper health monitoring)                    │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                    DATA SCRAPER (Cron Job)                       │
│              Python script on Vercel Cron / GitHub Actions       │
├─────────────────────────────────────────────────────────────────┤
│  Sources:                                                        │
│  ├── BSE India (bseindia.com) - SGB prices                      │
│  ├── NSE India (nseindia.com) - SGB prices                      │
│  └── Gold Price API / IBJA - Spot gold price                    │
└─────────────────────────────────────────────────────────────────┘
```

---

## Data Scraping Strategy

### Primary Sources

| Data | Source | Method | Frequency |
|------|--------|--------|-----------|
| BSE SGB Prices | bseindia.com/markets/debt | Scrape HTML table | Every 30 min (market hours) |
| NSE SGB Prices | nseindia.com | API endpoint (requires cookies) | Every 30 min |
| Gold Spot Price | goodreturns.in or metals-api.com | Scrape/API | Every 15 min |
| SGB Master Data | RBI website | Manual initial load | Weekly check |

### Scraping Considerations

1. **Rate Limiting**: Max 1 request per 30 seconds per source
2. **User-Agent Rotation**: Mimic browser requests
3. **Fallback Sources**: If BSE fails, use MoneyControl
4. **Error Handling**: Log failures, use cached data
5. **Legal**: Only scrape publicly available data

### Sample BSE Scraper Pseudocode

```python
# Scrape BSE SGB bonds page
def scrape_bse_sgb():
    url = "https://www.bseindia.com/markets/debt/debt_corporate_EOD.aspx"
    # Filter for "SGB" in security name
    # Extract: Security Code, Name, LTP, Prev Close, High, Low, Volume
    # Parse maturity date from security name (e.g., "SGBMAR29")
```

---

## Database Schema (Supabase)

### Tables

```sql
-- SGB Master Data
CREATE TABLE sgb_master (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    isin VARCHAR(12) UNIQUE NOT NULL,
    series_name VARCHAR(50) NOT NULL,
    issue_date DATE NOT NULL,
    maturity_date DATE NOT NULL,
    issue_price DECIMAL(10,2) NOT NULL,
    coupon_rate DECIMAL(4,2) DEFAULT 2.50,
    bse_scrip_code VARCHAR(20),
    nse_symbol VARCHAR(20),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Daily Price Data
CREATE TABLE sgb_prices (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    isin VARCHAR(12) REFERENCES sgb_master(isin),
    exchange VARCHAR(3) CHECK (exchange IN ('BSE', 'NSE')),
    trade_date DATE NOT NULL,
    ltp DECIMAL(10,2),           -- Last traded price
    prev_close DECIMAL(10,2),
    open_price DECIMAL(10,2),
    high_price DECIMAL(10,2),
    low_price DECIMAL(10,2),
    volume INTEGER DEFAULT 0,
    scraped_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(isin, exchange, trade_date)
);

-- Gold Price History
CREATE TABLE gold_prices (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    price_date DATE NOT NULL,
    price_per_gram DECIMAL(10,2) NOT NULL,
    price_per_10g DECIMAL(12,2) NOT NULL,
    source VARCHAR(50),
    scraped_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(price_date)
);

-- Scraper Health Logs
CREATE TABLE scrape_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    source VARCHAR(50) NOT NULL,
    status VARCHAR(20) CHECK (status IN ('success', 'failed', 'partial')),
    records_updated INTEGER DEFAULT 0,
    error_message TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX idx_sgb_prices_date ON sgb_prices(trade_date DESC);
CREATE INDEX idx_sgb_prices_isin ON sgb_prices(isin);
CREATE INDEX idx_gold_prices_date ON gold_prices(price_date DESC);
```

### Initial SGB Master Data

All active SGBs need to be loaded initially. There are approximately 60-70 active SGB series. Key fields:
- ISIN (e.g., IN0020200025)
- Series Name (e.g., "Sovereign Gold Bond 2020-21 Series V")
- Issue Date
- Maturity Date (8 years from issue)
- Issue Price (gold price at time of issue)

---

## API Contracts

### GET /api/sgb/list

**Response:**
```json
{
  "success": true,
  "data": {
    "sgbs": [
      {
        "isin": "IN0020200025",
        "seriesName": "SGB 2020-21 Series V",
        "issueDate": "2020-08-31",
        "maturityDate": "2028-08-31",
        "remainingYears": 2.6,
        "bse": {
          "ltp": 6250,
          "prevClose": 6200,
          "high": 6280,
          "low": 6200,
          "volume": 150,
          "change": 0.81
        },
        "nse": {
          "ltp": 6255,
          "prevClose": 6205,
          "high": 6275,
          "low": 6210,
          "volume": 200,
          "change": 0.81
        },
        "goldPrice": 7850,
        "impliedGoldPrice": 6250,
        "discount": 20.38,
        "xirr": 12.5,
        "effectiveYield": 15.0
      }
    ],
    "goldPrice": {
      "perGram": 7850,
      "per10g": 78500,
      "asOf": "2026-01-15T10:30:00Z"
    },
    "lastUpdated": "2026-01-15T10:30:00Z"
  }
}
```

### GET /api/sgb/[isin]

**Response:**
```json
{
  "success": true,
  "data": {
    "isin": "IN0020200025",
    "seriesName": "SGB 2020-21 Series V",
    "issueDate": "2020-08-31",
    "maturityDate": "2028-08-31",
    "issuePrice": 5334,
    "couponRate": 2.5,
    "remainingYears": 2.6,
    "nextInterestDate": "2026-02-28",
    "prices": {
      "bse": { "ltp": 6250, "volume": 150 },
      "nse": { "ltp": 6255, "volume": 200 }
    },
    "analytics": {
      "discount": 20.38,
      "xirr": 12.5,
      "totalReturn": 47.2,
      "interestEarned": 333,
      "capitalGain": 1600
    },
    "priceHistory": [
      { "date": "2026-01-15", "bse": 6250, "nse": 6255 },
      { "date": "2026-01-14", "bse": 6200, "nse": 6205 }
    ]
  }
}
```

### POST /api/calculate-xirr

**Request:**
```json
{
  "buyPrice": 6250,
  "maturityDate": "2028-08-31",
  "currentGoldPrice": 7850,
  "goldGrowthRate": 8,
  "couponRate": 2.5
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "xirr": 12.5,
    "totalReturn": 47.2,
    "breakeven": {
      "goldPrice": 6250,
      "date": "2026-01-15"
    },
    "cashflows": [
      { "date": "2026-01-15", "amount": -6250, "type": "investment" },
      { "date": "2026-02-28", "amount": 156.25, "type": "interest" },
      { "date": "2028-08-31", "amount": 9233, "type": "maturity" }
    ]
  }
}
```

---

## Frontend Component Architecture

```
src/
├── app/
│   ├── layout.tsx              # Root layout with header
│   ├── page.tsx                # Dashboard (SGB listings)
│   ├── sgb/
│   │   └── [isin]/
│   │       └── page.tsx        # SGB detail page
│   ├── calculator/
│   │   └── page.tsx            # XIRR calculator
│   ├── learn/
│   │   └── page.tsx            # Educational content
│   └── api/
│       ├── sgb/
│       │   ├── list/route.ts
│       │   └── [isin]/route.ts
│       ├── gold-price/route.ts
│       └── calculate-xirr/route.ts
│
├── components/
│   ├── layout/
│   │   ├── Header.tsx          # Sticky header with gold price
│   │   ├── Footer.tsx
│   │   └── MobileNav.tsx
│   │
│   ├── dashboard/
│   │   ├── SGBTable.tsx        # Main SGB listing table
│   │   ├── SGBCard.tsx         # Mobile card view
│   │   ├── FilterBar.tsx       # Sort & filter controls
│   │   ├── GoldPriceBanner.tsx # Live gold price display
│   │   └── QuickStats.tsx      # Summary stats cards
│   │
│   ├── sgb-detail/
│   │   ├── PriceCard.tsx       # Current price info
│   │   ├── YieldCard.tsx       # Yield calculations
│   │   ├── MaturityInfo.tsx    # Maturity timeline
│   │   └── MiniChart.tsx       # 30-day price chart
│   │
│   ├── calculator/
│   │   ├── XirrCalculator.tsx  # Main calculator form
│   │   ├── CashflowTable.tsx   # Cashflow breakdown
│   │   └── ResultsCard.tsx     # Calculation results
│   │
│   └── ui/
│       ├── Badge.tsx           # Discount/premium badges
│       ├── Skeleton.tsx        # Loading skeletons
│       ├── Tooltip.tsx
│       └── Select.tsx
│
├── lib/
│   ├── supabase.ts             # Supabase client
│   ├── calculations.ts         # XIRR, yield formulas
│   ├── formatters.ts           # Number/date formatting
│   └── constants.ts            # SGB master data
│
├── hooks/
│   ├── useSGBList.ts           # SWR hook for SGB data
│   ├── useGoldPrice.ts
│   └── useCalculator.ts
│
└── types/
    └── index.ts                # TypeScript interfaces
```

---

## Key Calculation Logic

### 1. Discount/Premium Calculation

```typescript
function calculateDiscount(currentPrice: number, goldPrice: number): number {
  // SGB is issued for 1 gram of gold
  // If current SGB price < gold spot price, it's at a discount
  const discount = ((goldPrice - currentPrice) / goldPrice) * 100;
  return Math.round(discount * 100) / 100;
}

// Example:
// Gold price: ₹7,850/gram
// SGB LTP: ₹6,250
// Discount = ((7850 - 6250) / 7850) * 100 = 20.38%
```

### 2. XIRR Calculation

```typescript
import { xirr } from 'xirr';

interface Cashflow {
  date: Date;
  amount: number;
}

function calculateSGBXirr(
  buyPrice: number,
  buyDate: Date,
  maturityDate: Date,
  expectedGoldPrice: number, // Gold price at maturity
  couponRate: number = 2.5
): number {
  const cashflows: Cashflow[] = [];

  // Initial investment (negative)
  cashflows.push({ date: buyDate, amount: -buyPrice });

  // Semi-annual interest payments
  const interestPerPayment = (buyPrice * couponRate) / 100 / 2;
  let interestDate = new Date(buyDate);

  while (interestDate < maturityDate) {
    interestDate = addMonths(interestDate, 6);
    if (interestDate <= maturityDate) {
      cashflows.push({ date: interestDate, amount: interestPerPayment });
    }
  }

  // Maturity redemption (gold price at maturity)
  cashflows.push({ date: maturityDate, amount: expectedGoldPrice });

  // Calculate XIRR
  return xirr(cashflows) * 100;
}
```

### 3. Effective Yield Calculation

```typescript
function calculateEffectiveYield(
  discount: number,
  remainingYears: number,
  couponRate: number = 2.5
): number {
  // Simple approximation:
  // Capital gain annualized + coupon yield
  const capitalGainAnnualized = discount / remainingYears;
  const effectiveYield = capitalGainAnnualized + couponRate;
  return Math.round(effectiveYield * 100) / 100;
}

// Example:
// Discount: 20.38%, Remaining: 2.6 years, Coupon: 2.5%
// Effective Yield = (20.38 / 2.6) + 2.5 = 10.34%
```

### 4. Remaining Maturity Calculation

```typescript
function getRemainingMaturity(maturityDate: Date): {
  years: number;
  months: number;
  display: string;
} {
  const now = new Date();
  const diffMs = maturityDate.getTime() - now.getTime();
  const diffDays = diffMs / (1000 * 60 * 60 * 24);
  const years = Math.floor(diffDays / 365);
  const months = Math.floor((diffDays % 365) / 30);

  return {
    years,
    months,
    display: years > 0 ? `${years}y ${months}m` : `${months}m`
  };
}
```

---

## Sprint Plan (3 Weeks)

### Week 1: Foundation & Data Layer

| Day | Tasks |
|-----|-------|
| 1-2 | Project setup (Next.js, Supabase), DB schema creation |
| 3-4 | Python scraper for BSE/NSE + gold price |
| 5 | API routes for /api/sgb/list, /api/gold-price |
| 6-7 | Initial SGB master data load, scraper testing |

**Deliverables:**
- Working database with schema
- Scraper pulling live data
- Basic API endpoints returning data

### Week 2: Frontend Core

| Day | Tasks |
|-----|-------|
| 1-2 | Layout, Header (with gold price), Dashboard page structure |
| 3-4 | SGBTable component with sorting/filtering |
| 5 | SGB detail page |
| 6-7 | XIRR Calculator page |

**Deliverables:**
- Functional dashboard with SGB listings
- Detail page for each SGB
- Working calculator

### Week 3: Polish & Launch

| Day | Tasks |
|-----|-------|
| 1-2 | Mobile responsiveness, loading states |
| 3 | Educational content pages |
| 4 | SEO optimization, meta tags |
| 5 | Deployment to Vercel, domain setup |
| 6-7 | Testing, bug fixes, monitoring setup |

**Deliverables:**
- Production-ready MVP
- Live on custom domain
- Basic monitoring/alerting

---

## Deployment Strategy

### Vercel Configuration

```yaml
# vercel.json
{
  "crons": [
    {
      "path": "/api/cron/scrape-prices",
      "schedule": "*/30 9-16 * * 1-5"  # Every 30 min during market hours
    },
    {
      "path": "/api/cron/scrape-gold",
      "schedule": "*/15 * * * *"  # Every 15 min
    }
  ]
}
```

### Environment Variables

```bash
# Supabase
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_KEY=

# Optional: Gold price API
METALS_API_KEY=

# App
NEXT_PUBLIC_APP_URL=https://sgbanalyzer.com
```

### Monitoring

1. **Vercel Analytics**: Built-in performance monitoring
2. **Supabase Dashboard**: Database metrics
3. **Custom Scrape Logs**: Monitor scraper health via `scrape_logs` table
4. **Alerts**: Set up Discord/Slack webhook for scraper failures

---

## Risk Mitigation

| Risk | Mitigation |
|------|------------|
| BSE/NSE blocks scraping | Multiple fallback sources (MoneyControl, Yahoo Finance) |
| Rate limiting | Aggressive caching, reduce scrape frequency |
| Data accuracy issues | Cross-verify BSE vs NSE prices, alert on anomalies |
| Vercel cron limitations (hobby plan) | Use GitHub Actions as backup scheduler |
| Gold price API downtime | Cache last known price, show "as of" timestamp |

---

## File Checklist for MVP

```
[ ] package.json with dependencies
[ ] next.config.js
[ ] tailwind.config.js
[ ] .env.local template
[ ] Database migration scripts
[ ] Python scraper (standalone)
[ ] All page components
[ ] All API routes
[ ] TypeScript types
[ ] Utility functions
[ ] README with setup instructions
```

---

## Next Steps

1. **Create Supabase project** and run schema migrations
2. **Initialize Next.js project** with Tailwind
3. **Build Python scraper** and test data extraction
4. **Implement API routes** with Supabase queries
5. **Build UI components** iteratively

Ready to start coding when you give the go-ahead.
