# SGB Analyzer - Sprint Task Breakdown

## Week 1: Foundation & Data Layer

### Day 1-2: Project Setup

- [ ] **Task 1.1**: Initialize Next.js 14 project with TypeScript
  ```bash
  npx create-next-app@latest sgb-analyzer --typescript --tailwind --eslint --app
  ```

- [ ] **Task 1.2**: Configure Tailwind with custom theme (gold colors, typography)

- [ ] **Task 1.3**: Set up Supabase project
  - Create project at supabase.com
  - Run schema migration (001_initial_schema.sql)
  - Run seed data (002_seed_sgb_master.sql)
  - Configure RLS policies

- [ ] **Task 1.4**: Create environment configuration
  - `.env.local` for local development
  - Vercel environment variables

- [ ] **Task 1.5**: Set up project structure
  ```
  src/
  ├── app/
  ├── components/
  ├── lib/
  ├── hooks/
  └── types/
  ```

### Day 3-4: Scraper Development

- [ ] **Task 1.6**: Create BSE scraper (`/lib/scrapers/bse.ts`)
  - Target URL: `bseindia.com/markets/debt/`
  - Extract SGB prices from debt market page
  - Handle anti-bot measures (user-agent, delays)
  - Return normalized data structure

- [ ] **Task 1.7**: Create NSE scraper (`/lib/scrapers/nse.ts`)
  - Target URL: NSE bonds API endpoint
  - Handle cookie/session requirements
  - Extract SGB prices

- [ ] **Task 1.8**: Create Gold price scraper (`/lib/scrapers/gold.ts`)
  - Primary: goodreturns.in/gold-rates/
  - Fallback: metals-api.com (if API key available)
  - Return INR per gram (24K, Mumbai)

- [ ] **Task 1.9**: Create scraper orchestrator (`/lib/scrapers/index.ts`)
  - Coordinate all scrapers
  - Handle errors gracefully
  - Log results to scrape_logs table

### Day 5: API Routes

- [ ] **Task 1.10**: Create `/api/sgb/list/route.ts`
  - Query sgb_master + sgb_latest_prices + sgb_metrics
  - Support query params: exchange, minDiscount, sortBy
  - Add ISR with 60s revalidation

- [ ] **Task 1.11**: Create `/api/sgb/[isin]/route.ts`
  - Fetch single SGB with full details
  - Include 30-day price history
  - Calculate projected returns

- [ ] **Task 1.12**: Create `/api/gold-price/route.ts`
  - Return current gold price from DB
  - Include 24h change

- [ ] **Task 1.13**: Create `/api/calculate-xirr/route.ts`
  - Accept POST with buy price, maturity date, growth rate
  - Return XIRR, cashflows, total return

### Day 6-7: Data Pipeline Testing

- [ ] **Task 1.14**: Create cron endpoints
  - `/api/cron/scrape-bse/route.ts`
  - `/api/cron/scrape-nse/route.ts`
  - `/api/cron/scrape-gold/route.ts`

- [ ] **Task 1.15**: Manual data seeding
  - If scrapers fail, manually enter today's prices
  - Verify data flows correctly to API responses

- [ ] **Task 1.16**: Create Supabase functions trigger
  - Auto-update `sgb_latest_prices` on new price insert
  - Auto-calculate metrics when gold price updates

---

## Week 2: Frontend Core

### Day 1-2: Layout & Header

- [ ] **Task 2.1**: Create root layout (`/app/layout.tsx`)
  - Meta tags for SEO
  - Font loading (Inter)
  - Global styles

- [ ] **Task 2.2**: Create Header component
  - Logo
  - Navigation links
  - Live gold price display (updates every 5 min)
  - Exchange status indicator

- [ ] **Task 2.3**: Create Footer component
  - Disclaimer text
  - Navigation links
  - Copyright

- [ ] **Task 2.4**: Create mobile navigation
  - Hamburger menu
  - Bottom navigation bar for key pages

### Day 3-4: Dashboard Page

- [ ] **Task 2.5**: Create GoldPriceBanner component
  - Fetch from `/api/gold-price`
  - Display price, change, last updated
  - Subtle gradient background

- [ ] **Task 2.6**: Create QuickStats component
  - Total active SGBs
  - Best discount today
  - Highest yield SGB
  - SGBs maturing soon (<6 months)

- [ ] **Task 2.7**: Create FilterBar component
  - Exchange dropdown (All/BSE/NSE)
  - Maturity range selector
  - Minimum discount slider
  - Sort dropdown

- [ ] **Task 2.8**: Create SGBTable component
  - Column headers with sort indicators
  - SGBRow subcomponent
  - Pagination controls
  - Loading skeleton

- [ ] **Task 2.9**: Create SGBCard component (mobile)
  - Compact card layout
  - Key metrics visible
  - Tap to expand/navigate

- [ ] **Task 2.10**: Wire up dashboard page (`/app/page.tsx`)
  - Server component fetching initial data
  - Client components for interactivity
  - SWR for client-side updates

### Day 5: SGB Detail Page

- [ ] **Task 2.11**: Create PriceCard component
  - BSE and NSE prices side by side
  - Day range, volume
  - Best price highlighted

- [ ] **Task 2.12**: Create YieldCard component
  - Discount percentage with visual bar
  - XIRR display
  - Effective yield breakdown

- [ ] **Task 2.13**: Create MaturityInfo component
  - Issue date, maturity date
  - Remaining time (years/months)
  - Next interest payment date
  - Issue price

- [ ] **Task 2.14**: Create MiniChart component
  - 30-day price line chart
  - BSE vs NSE overlay
  - Gold price reference line
  - Interactive tooltips

- [ ] **Task 2.15**: Wire up detail page (`/app/sgb/[isin]/page.tsx`)
  - Dynamic routing
  - Metadata for SEO
  - Back navigation

### Day 6-7: Calculator Page

- [ ] **Task 2.16**: Create XirrCalculator component
  - SGB selector dropdown (populated from API)
  - Buy price input (pre-filled with current price)
  - Gold growth rate input
  - Units input
  - Calculate button

- [ ] **Task 2.17**: Create ResultsCard component
  - XIRR percentage (large display)
  - Breakdown: capital gain, interest income
  - Total return amount and percentage

- [ ] **Task 2.18**: Create CashflowTable component
  - Date, type, amount columns
  - Cumulative column
  - Visual timeline (optional)

- [ ] **Task 2.19**: Create XIRR calculation logic (`/lib/calculations.ts`)
  - Generate cashflow array
  - Newton-Raphson XIRR implementation
  - Handle edge cases (negative returns)

- [ ] **Task 2.20**: Wire up calculator page (`/app/calculator/page.tsx`)
  - Form state management
  - API call on submit
  - Results display

---

## Week 3: Polish & Launch

### Day 1-2: Responsive & Polish

- [ ] **Task 3.1**: Mobile responsiveness audit
  - Test all pages on 375px, 768px, 1024px
  - Fix layout issues
  - Optimize touch targets

- [ ] **Task 3.2**: Loading states
  - Skeleton components for tables
  - Spinner for calculations
  - Shimmer effect for cards

- [ ] **Task 3.3**: Error states
  - Empty state when no data
  - Error boundary for crashes
  - Retry buttons

- [ ] **Task 3.4**: Animations
  - Page transitions (subtle)
  - Number counting animation for stats
  - Hover effects on cards

### Day 3: Educational Content

- [ ] **Task 3.5**: Create Learn page structure (`/app/learn/page.tsx`)
  - Static content (SSG)
  - Table of contents

- [ ] **Task 3.6**: Write content sections
  - What are Sovereign Gold Bonds
  - How SGB pricing works
  - Taxation rules (capital gains, interest)
  - Interest payment mechanism
  - Early redemption rules
  - SGB vs Physical Gold vs Gold ETF

- [ ] **Task 3.7**: Create FAQ section
  - Accordion component
  - Common questions

- [ ] **Task 3.8**: Create disclaimer page
  - Legal disclaimer
  - Data sources
  - Contact information

### Day 4: SEO & Performance

- [ ] **Task 3.9**: SEO optimization
  - Page titles and descriptions
  - Open Graph tags
  - Twitter cards
  - Structured data (JSON-LD)
  - sitemap.xml
  - robots.txt

- [ ] **Task 3.10**: Performance optimization
  - Image optimization (next/image)
  - Code splitting verification
  - Lighthouse audit (target: 90+)
  - Core Web Vitals check

- [ ] **Task 3.11**: Analytics setup
  - Vercel Analytics
  - Google Analytics (optional)

### Day 5: Deployment

- [ ] **Task 3.12**: Vercel deployment
  - Connect GitHub repo
  - Configure environment variables
  - Set up custom domain
  - Enable cron jobs (if Pro plan)

- [ ] **Task 3.13**: Alternative: GitHub Actions for scraping
  - Create workflow file
  - Schedule cron (if Vercel hobby plan)
  - Test data pipeline

- [ ] **Task 3.14**: Monitoring setup
  - Vercel function logs
  - Scraper health dashboard
  - Error alerting (email/Discord)

### Day 6-7: Testing & Launch

- [ ] **Task 3.15**: End-to-end testing
  - Test all user flows
  - Cross-browser testing (Chrome, Safari, Firefox)
  - Mobile device testing

- [ ] **Task 3.16**: Data accuracy verification
  - Cross-check prices with BSE/NSE websites
  - Verify XIRR calculations manually
  - Test edge cases (no volume, missing data)

- [ ] **Task 3.17**: Soft launch
  - Share with beta testers
  - Gather feedback
  - Fix critical issues

- [ ] **Task 3.18**: Documentation
  - README.md with setup instructions
  - API documentation
  - Deployment guide

---

## Post-Launch (Phase 2 Backlog)

- [ ] User authentication (Supabase Auth)
- [ ] Watchlist feature
- [ ] Price alerts (email/push)
- [ ] Historical charts (1Y, 3Y, All)
- [ ] SGB vs Gold ETF comparison page
- [ ] Dark mode
- [ ] PWA support
- [ ] Portfolio tracker
- [ ] Export to PDF/Excel

---

## Risk Items & Mitigations

| Risk | Impact | Mitigation |
|------|--------|------------|
| BSE/NSE scraping blocked | High | Multiple fallback sources ready |
| Vercel cron limits (hobby) | Medium | GitHub Actions as backup |
| Gold price API downtime | Medium | 24h cache, show stale indicator |
| XIRR calculation edge cases | Low | Extensive test cases |
| Mobile UX issues | Medium | Early mobile testing |

---

## Definition of Done

Each task is complete when:
1. Code is written and tested
2. No TypeScript errors
3. Responsive on mobile
4. Accessible (keyboard nav, screen reader)
5. Error handling in place
6. Committed to Git with descriptive message
