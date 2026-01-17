# SGB Analyzer - System Architecture

## High-Level Architecture

```
┌────────────────────────────────────────────────────────────────────────────┐
│                              USER BROWSER                                   │
└────────────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
┌────────────────────────────────────────────────────────────────────────────┐
│                         VERCEL EDGE NETWORK (CDN)                          │
│                         - Static assets cached                              │
│                         - ISR pages cached                                  │
└────────────────────────────────────────────────────────────────────────────┘
                                    │
                    ┌───────────────┴───────────────┐
                    ▼                               ▼
┌─────────────────────────────┐    ┌─────────────────────────────────────────┐
│     NEXT.JS APP (Vercel)     │    │          VERCEL SERVERLESS             │
│                              │    │                                         │
│  Pages (SSR/ISR):           │    │  API Routes:                            │
│  ├── / (Dashboard)          │    │  ├── /api/sgb/list                      │
│  ├── /sgb/[isin]            │    │  ├── /api/sgb/[isin]                    │
│  ├── /calculator            │    │  ├── /api/gold-price                    │
│  └── /learn                 │    │  ├── /api/calculate-xirr                │
│                              │    │  └── /api/cron/* (scheduled)            │
│  Client Components:         │    │                                         │
│  ├── SGBTable (interactive) │    │  Middleware:                            │
│  ├── FilterBar              │    │  ├── Rate limiting                      │
│  └── Calculator             │    │  └── CORS handling                      │
└─────────────────────────────┘    └─────────────────────────────────────────┘
                                                   │
                                                   ▼
                              ┌─────────────────────────────────────────────┐
                              │              SUPABASE                        │
                              │                                              │
                              │  PostgreSQL Database:                        │
                              │  ├── sgb_master (50 rows)                   │
                              │  ├── sgb_prices (~5000 rows/month)          │
                              │  ├── gold_prices (~30 rows/month)           │
                              │  ├── sgb_latest_prices (50 rows)            │
                              │  └── sgb_metrics (50 rows)                  │
                              │                                              │
                              │  Features Used:                              │
                              │  ├── Row Level Security                      │
                              │  ├── Database Functions                      │
                              │  └── REST API (auto-generated)               │
                              └─────────────────────────────────────────────┘
                                                   ▲
                                                   │
┌────────────────────────────────────────────────────────────────────────────┐
│                           DATA SCRAPER LAYER                                │
│                                                                             │
│  Option A: Vercel Cron Jobs (Pro plan required for <1hr intervals)         │
│  ├── /api/cron/scrape-bse     (every 30 min, market hours)                 │
│  ├── /api/cron/scrape-nse     (every 30 min, market hours)                 │
│  └── /api/cron/scrape-gold    (every 15 min)                               │
│                                                                             │
│  Option B: GitHub Actions (Free alternative)                                │
│  └── .github/workflows/scraper.yml                                          │
│      └── Runs Python script on schedule                                     │
│                                                                             │
│  Scraping Targets:                                                          │
│  ├── BSE: bseindia.com/markets/debt/                                       │
│  ├── NSE: nseindia.com/market-data/bonds-traded-in-capital-market          │
│  └── Gold: goodreturns.in/gold-rates/ or metals-api.com                    │
└────────────────────────────────────────────────────────────────────────────┘
```

## Data Flow Diagrams

### 1. User Request Flow

```
User visits /
    │
    ▼
Next.js checks ISR cache (revalidate: 60)
    │
    ├─[Cache Hit]──► Return cached page (< 50ms)
    │
    └─[Cache Miss]─► Call /api/sgb/list
                         │
                         ▼
                    Query Supabase:
                    SELECT from sgb_master
                    JOIN sgb_latest_prices
                    JOIN sgb_metrics
                         │
                         ▼
                    Return JSON (~100ms)
                         │
                         ▼
                    Render page + Cache
                         │
                         ▼
                    Return to User (~200ms total)
```

### 2. Scraper Data Flow

```
Cron Job Triggers (every 30 min)
    │
    ▼
Scraper fetches BSE/NSE page
    │
    ▼
Parse HTML → Extract SGB prices
    │
    ▼
Normalize data structure
    │
    ▼
UPSERT into sgb_prices table
    │
    ▼
Call update_latest_prices() function
    │
    ▼
Call calculate_sgb_metrics(gold_price) function
    │
    ▼
Log result to scrape_logs table
```

### 3. XIRR Calculation Flow

```
User enters buy price in Calculator
    │
    ▼
Client-side validation
    │
    ▼
POST /api/calculate-xirr
{buyPrice, maturityDate, goldGrowthRate}
    │
    ▼
Server calculates:
├── Generate cashflow schedule
├── Semi-annual interest payments
├── Maturity redemption value
└── Run Newton-Raphson XIRR
    │
    ▼
Return {xirr, cashflows, totalReturn}
    │
    ▼
Display results + chart
```

## Component Architecture

```
app/
├── layout.tsx                 # Root layout
│   └── Providers (SWR, Theme)
│
├── page.tsx                   # Dashboard
│   ├── <GoldPriceBanner />    # Server component
│   ├── <QuickStats />         # Server component
│   └── <SGBTableClient />     # Client component (interactive)
│       ├── <FilterBar />
│       ├── <SGBRow /> × N
│       └── <Pagination />
│
├── sgb/[isin]/page.tsx        # Detail page
│   ├── <PriceCard />
│   ├── <YieldAnalysis />
│   ├── <MaturityTimeline />
│   └── <MiniChart />
│
├── calculator/page.tsx        # Calculator
│   └── <XirrCalculator />     # Client component
│       ├── <InputForm />
│       ├── <CashflowTable />
│       └── <ResultsDisplay />
│
└── learn/page.tsx             # Static content (SSG)
    ├── <WhatIsSGB />
    ├── <TaxationGuide />
    └── <FAQ />
```

## API Route Structure

```
app/api/
├── sgb/
│   ├── list/route.ts          # GET - All SGBs with latest prices
│   └── [isin]/route.ts        # GET - Single SGB details
│
├── gold-price/route.ts        # GET - Current gold price
│
├── calculate-xirr/route.ts    # POST - XIRR calculation
│
└── cron/
    ├── scrape-bse/route.ts    # Vercel cron endpoint
    ├── scrape-nse/route.ts
    └── scrape-gold/route.ts
```

## Technology Stack Details

| Layer | Technology | Rationale |
|-------|------------|-----------|
| Framework | Next.js 14 (App Router) | RSC, ISR, API routes, Vercel integration |
| Styling | Tailwind CSS | Fast development, small bundle |
| State | SWR | Caching, revalidation, optimistic updates |
| Charts | Recharts | Lightweight, React-native, SSR-safe |
| Database | Supabase (PostgreSQL) | Free tier, auto-REST API, RLS |
| Hosting | Vercel | Zero-config, edge network, cron jobs |
| Scraping | Cheerio + node-fetch | Lightweight HTML parsing |

## Caching Strategy

```
┌─────────────────┬──────────────────┬─────────────────────────────┐
│ Data Type       │ Cache Duration   │ Invalidation Strategy       │
├─────────────────┼──────────────────┼─────────────────────────────┤
│ SGB Master      │ 24 hours         │ Manual / Weekly cron        │
│ SGB Prices      │ 60 seconds (ISR) │ On-demand revalidation      │
│ Gold Price      │ 5 minutes        │ API cache headers           │
│ Metrics         │ 5 minutes        │ Recalculated with prices    │
│ Static pages    │ Build time       │ Deploy                      │
└─────────────────┴──────────────────┴─────────────────────────────┘
```

## Error Handling

```
Scraper Fails
    │
    ├─[BSE Down]─► Fallback to MoneyControl
    │              └─► Still fails → Use last known prices
    │                               └─► Show "Data as of X" warning
    │
    ├─[Gold API Down]─► Use cached price
    │                   └─► Show "Gold price delayed" badge
    │
    └─[Database Error]─► Return 500 with friendly message
                         └─► Alert via Vercel logs
```

## Scaling Considerations (Future)

1. **If traffic grows**: Enable Vercel Edge Functions for API routes
2. **If data grows**: Add database indexes, consider read replicas
3. **If scraping is blocked**: Move to paid data provider (Upstox API)
4. **If latency matters**: Add Redis cache layer (Upstash)

## Security Measures

1. **RLS enabled**: Public can only read, service key required for writes
2. **Rate limiting**: API routes limited to 100 req/min per IP
3. **Input validation**: Zod schemas for all API inputs
4. **No secrets in client**: Service keys only in server components
5. **CORS**: Restricted to same-origin + specific domains
