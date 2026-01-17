# SGB Analyzer

A production-ready Sovereign Gold Bond (SGB) analysis platform that helps retail investors make informed decisions about SGB investments.

## Quick Start

```bash
# 1. Clone and install
cd sgb-analyzer
npm install

# 2. Set up environment
cp .env.example .env.local
# Fill in Supabase credentials

# 3. Run development server
npm run dev
```

## Project Structure

```
sgb-analyzer-project/
├── docs/
│   ├── PROJECT_PLAN.md      # Full project plan & architecture
│   ├── ARCHITECTURE.md      # System architecture diagrams
│   ├── UI_WIREFRAMES.md     # UI design specifications
│   ├── SPRINT_TASKS.md      # Detailed task breakdown
│   └── database/
│       ├── 001_initial_schema.sql    # Database schema
│       └── 002_seed_sgb_master.sql   # SGB master data
└── README.md
```

## Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | Next.js 14, Tailwind CSS, Recharts |
| Backend | Next.js API Routes |
| Database | Supabase (PostgreSQL) |
| Hosting | Vercel |
| Data | Web scraping (BSE/NSE) |

## MVP Features (2-3 weeks)

- [x] SGB listings with real-time prices (BSE + NSE)
- [x] Gold price benchmarking
- [x] Discount/premium calculations
- [x] XIRR yield calculator
- [x] Filters and sorting
- [x] Mobile-responsive UI
- [x] Educational content

## Key Calculations

### Discount from Gold
```
Discount % = ((Gold Price - SGB Price) / Gold Price) × 100
```

### XIRR (Internal Rate of Return)
- Initial investment (negative)
- Semi-annual interest payments (2.5% p.a.)
- Maturity redemption at gold price

### Effective Yield
```
Effective Yield = (Discount / Remaining Years) + Coupon Rate
```

## Data Sources

| Data | Source | Frequency |
|------|--------|-----------|
| BSE SGB Prices | bseindia.com | 30 min |
| NSE SGB Prices | nseindia.com | 30 min |
| Gold Price | goodreturns.in | 15 min |

## Getting Started

### 1. Set up Supabase

1. Create project at [supabase.com](https://supabase.com)
2. Run `docs/database/001_initial_schema.sql` in SQL Editor
3. Run `docs/database/002_seed_sgb_master.sql` to load SGB data
4. Copy project URL and anon key to `.env.local`

### 2. Environment Variables

```bash
NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJxxx...
SUPABASE_SERVICE_KEY=eyJxxx...  # For scrapers only
```

### 3. Development

```bash
npm run dev      # Start dev server
npm run build    # Production build
npm run lint     # Run ESLint
```

## Deployment to Vercel

### Prerequisites
- Vercel account (free tier works, Pro recommended for cron jobs)
- GitHub repository connected to Vercel

### 1. Deploy to Vercel

```bash
# Install Vercel CLI
npm i -g vercel

# Login and deploy
vercel login
vercel
```

Or connect your GitHub repository in the Vercel dashboard for automatic deployments.

### 2. Configure Environment Variables

In Vercel Dashboard → Project Settings → Environment Variables, add:

| Variable | Description |
|----------|-------------|
| `NEXT_PUBLIC_SUPABASE_URL` | Your Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anonymous key |
| `SUPABASE_SERVICE_KEY` | Supabase service role key (for scrapers) |
| `NEXT_PUBLIC_APP_URL` | Your production URL (e.g., https://sgb-analyzer.vercel.app) |
| `CRON_SECRET` | Random secret for cron job auth (optional) |

### 3. Cron Jobs

The project includes automatic price scraping via Vercel Cron:

- **Schedule**: Every 30 minutes during Indian market hours (9:15 AM - 3:30 PM IST, Mon-Fri)
- **Endpoint**: `/api/cron/scrape`
- **Config**: See `vercel.json`

Note: Vercel Pro plan is required for cron jobs. For Hobby plan, use GitHub Actions as an alternative.

### GitHub Actions Alternative (for Hobby Plan)

Create `.github/workflows/scrape.yml`:

```yaml
name: Scrape SGB Prices
on:
  schedule:
    - cron: '15,45 3-10 * * 1-5'  # Market hours in UTC
  workflow_dispatch:

jobs:
  scrape:
    runs-on: ubuntu-latest
    steps:
      - name: Trigger scrape
        run: |
          curl -X POST "${{ secrets.APP_URL }}/api/cron/scrape" \
            -H "Authorization: Bearer ${{ secrets.CRON_SECRET }}"
```

## Sprint Timeline

| Week | Focus |
|------|-------|
| 1 | Database, Scrapers, API Routes |
| 2 | Dashboard, Detail Page, Calculator |
| 3 | Polish, SEO, Deployment |

See `docs/SPRINT_TASKS.md` for detailed breakdown.

## License

MIT

## Disclaimer

This platform is for informational purposes only and does not constitute investment advice. Always verify data with official sources before making investment decisions.
