# SGB Analyzer - UI Wireframes & Design System

## Design Principles

1. **Finance-first**: Clean, data-dense, trustworthy aesthetic
2. **Scannable**: Key metrics visible at a glance
3. **Color-coded**: Green = opportunity, Red = caution, Gray = neutral
4. **Mobile-first**: Works on phones where investors check prices

## Color Palette

```css
/* Primary */
--gold-500: #D4AF37;       /* Gold accent */
--gold-600: #B8972E;

/* Semantic */
--positive: #10B981;       /* Green - discounts, gains */
--negative: #EF4444;       /* Red - premiums, losses */
--neutral: #6B7280;        /* Gray - no change */

/* Background */
--bg-primary: #FFFFFF;
--bg-secondary: #F9FAFB;
--bg-card: #FFFFFF;

/* Text */
--text-primary: #111827;
--text-secondary: #6B7280;
--text-muted: #9CA3AF;

/* Borders */
--border: #E5E7EB;
--border-focus: #D4AF37;
```

## Typography

```css
/* Font Stack */
font-family: Inter, system-ui, sans-serif;

/* Sizes */
--text-xs: 0.75rem;    /* 12px - labels */
--text-sm: 0.875rem;   /* 14px - body small */
--text-base: 1rem;     /* 16px - body */
--text-lg: 1.125rem;   /* 18px - subheads */
--text-xl: 1.25rem;    /* 20px - section titles */
--text-2xl: 1.5rem;    /* 24px - page titles */
--text-3xl: 1.875rem;  /* 30px - hero */
```

---

## Page Wireframes

### 1. Dashboard (Home Page)

```
┌────────────────────────────────────────────────────────────────────────────┐
│ HEADER (Sticky)                                                             │
│ ┌────────────┐ ┌────────────────────────────────┐ ┌───────────────────────┐│
│ │ SGB        │ │ 🔍 Search SGBs...               │ │ Gold: ₹7,850/g ▲0.5% ││
│ │ Analyzer   │ └────────────────────────────────┘ │ BSE: Open | NSE: Open ││
│ └────────────┘                                    └───────────────────────┘│
├────────────────────────────────────────────────────────────────────────────┤
│ GOLD PRICE BANNER                                                           │
│ ┌──────────────────────────────────────────────────────────────────────────┐│
│ │ 24K Gold Price: ₹7,850/gram | ₹78,500/10g | Last updated: 10:30 AM IST ││
│ │ ▲ +₹45 (+0.58%) from yesterday                                          ││
│ └──────────────────────────────────────────────────────────────────────────┘│
├────────────────────────────────────────────────────────────────────────────┤
│ QUICK STATS ROW                                                             │
│ ┌─────────────────┐ ┌─────────────────┐ ┌─────────────────┐ ┌─────────────┐│
│ │ Total SGBs      │ │ Best Discount   │ │ Highest Yield   │ │ Maturing    ││
│ │ 52 Active       │ │ 22.5%           │ │ 15.2% XIRR      │ │ Soon: 3     ││
│ │                 │ │ SGBMAR29        │ │ SGBDEC25        │ │ <6 months   ││
│ └─────────────────┘ └─────────────────┘ └─────────────────┘ └─────────────┘│
├────────────────────────────────────────────────────────────────────────────┤
│ FILTER BAR                                                                  │
│ ┌──────────────┐ ┌──────────────┐ ┌──────────────────┐ ┌──────────────────┐│
│ │ Exchange ▼   │ │ Maturity ▼   │ │ Min Discount ▼   │ │ Sort: Discount ▼ ││
│ │ All          │ │ All          │ │ Any              │ │ High to Low      ││
│ └──────────────┘ └──────────────┘ └──────────────────┘ └──────────────────┘│
├────────────────────────────────────────────────────────────────────────────┤
│ SGB TABLE                                                                   │
│ ┌──────────────────────────────────────────────────────────────────────────┐│
│ │ Series        │ Maturity  │ BSE Price │ NSE Price │ Discount │ Yield    ││
│ ├──────────────────────────────────────────────────────────────────────────┤│
│ │ SGBMAR29      │ 2.2y      │ ₹6,250    │ ₹6,245    │ 🟢 20.4% │ 12.5%    ││
│ │ SGB 2020-21   │ Mar 2029  │ ▲0.8%     │ ▲0.7%     │          │          ││
│ │               │           │ Vol: 150  │ Vol: 200  │          │ →        ││
│ ├──────────────────────────────────────────────────────────────────────────┤│
│ │ SGBFEB29      │ 2.1y      │ ₹6,180    │ ₹6,175    │ 🟢 21.3% │ 13.1%    ││
│ │ SGB 2020-21   │ Feb 2029  │ ▲0.5%     │ ▲0.4%     │          │          ││
│ │               │           │ Vol: 80   │ Vol: 120  │          │ →        ││
│ ├──────────────────────────────────────────────────────────────────────────┤│
│ │ ... more rows                                                            ││
│ └──────────────────────────────────────────────────────────────────────────┘│
│                                                                             │
│ ┌──────────────────────────────────────────────────────────────────────────┐│
│ │ Showing 1-20 of 52 SGBs              [< Prev] [1] [2] [3] [Next >]       ││
│ └──────────────────────────────────────────────────────────────────────────┘│
├────────────────────────────────────────────────────────────────────────────┤
│ FOOTER                                                                      │
│ Data for informational purposes only. Not investment advice.               │
│ © 2026 SGB Analyzer | About | Learn | Calculator                           │
└────────────────────────────────────────────────────────────────────────────┘
```

### 2. SGB Detail Page (`/sgb/[isin]`)

```
┌────────────────────────────────────────────────────────────────────────────┐
│ HEADER                                                                      │
├────────────────────────────────────────────────────────────────────────────┤
│ ← Back to List                                                              │
│                                                                             │
│ ┌────────────────────────────────────────────────────────────────────────┐ │
│ │ SGBMAR29 - Sovereign Gold Bond 2020-21 Series XII                      │ │
│ │ ISIN: IN0020200389                                                      │ │
│ └────────────────────────────────────────────────────────────────────────┘ │
│                                                                             │
│ ┌─────────────────────────────┐ ┌─────────────────────────────────────────┐│
│ │ PRICE CARD                  │ │ YIELD ANALYSIS                          ││
│ │                             │ │                                         ││
│ │ BSE          NSE           │ │ Discount from Gold                      ││
│ │ ₹6,250      ₹6,245         │ │ ┌─────────────────────────────────────┐ ││
│ │ ▲₹50(0.8%)  ▲₹40(0.6%)     │ │ │ █████████████████████░░░░  20.4%   │ ││
│ │                             │ │ └─────────────────────────────────────┘ ││
│ │ Best Price: NSE ₹6,245     │ │                                         ││
│ │                             │ │ XIRR (if held to maturity): 12.5%      ││
│ │ Day Range: ₹6,200 - ₹6,280 │ │ Effective Yield: 10.3% + 2.5% coupon  ││
│ │ Volume: 350 (BSE+NSE)      │ │                                         ││
│ └─────────────────────────────┘ │ 🟢 This SGB is trading at a discount   ││
│                                 └─────────────────────────────────────────┘│
│                                                                             │
│ ┌─────────────────────────────┐ ┌─────────────────────────────────────────┐│
│ │ MATURITY DETAILS            │ │ RETURNS PROJECTION                      ││
│ │                             │ │                                         ││
│ │ Issue Date: 22 Mar 2021    │ │ If gold grows 8% annually:              ││
│ │ Maturity:   22 Mar 2029    │ │                                         ││
│ │ Remaining:  2y 2m          │ │ Buy Today:     ₹6,250                   ││
│ │                             │ │ Maturity Value: ~₹9,200                 ││
│ │ Issue Price: ₹4,662        │ │ Interest (5×): ~₹780                    ││
│ │ Coupon: 2.5% p.a.          │ │ ─────────────────────                   ││
│ │                             │ │ Total Return:  ~₹3,730 (60%)           ││
│ │ Next Interest: 22 Mar 2026 │ │                                         ││
│ │ Amount: ₹78/bond           │ │ [Open Calculator →]                     ││
│ └─────────────────────────────┘ └─────────────────────────────────────────┘│
│                                                                             │
│ ┌──────────────────────────────────────────────────────────────────────────┐│
│ │ 30-DAY PRICE CHART                                                       ││
│ │                                                                          ││
│ │     ₹6,300 ─┼─────────────────────────────────────╮                     ││
│ │             │                           ╱╲    ╱╲  │                     ││
│ │     ₹6,200 ─┼───────────────────╱╲────╱──╲──╱────│                     ││
│ │             │        ╱╲────────╱──╲──╱                                  ││
│ │     ₹6,100 ─┼───────╱──╲──────╱                                        ││
│ │             │──────╱                                                    ││
│ │     ₹6,000 ─┼─────┴──────────────────────────────────────────          ││
│ │             Jan 1      Jan 7      Jan 14                                ││
│ │                                                                          ││
│ │ — BSE  - - NSE  ─── Gold Price                                          ││
│ └──────────────────────────────────────────────────────────────────────────┘│
└────────────────────────────────────────────────────────────────────────────┘
```

### 3. XIRR Calculator Page (`/calculator`)

```
┌────────────────────────────────────────────────────────────────────────────┐
│ HEADER                                                                      │
├────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│ ┌────────────────────────────────────────────────────────────────────────┐ │
│ │ SGB Returns Calculator                                                  │ │
│ │ Calculate your expected returns from Sovereign Gold Bond investment    │ │
│ └────────────────────────────────────────────────────────────────────────┘ │
│                                                                             │
│ ┌─────────────────────────────────┐ ┌────────────────────────────────────┐ │
│ │ INPUT FORM                      │ │ RESULTS                            │ │
│ │                                 │ │                                    │ │
│ │ Select SGB:                     │ │ ┌────────────────────────────────┐ │ │
│ │ ┌─────────────────────────────┐ │ │ │ Your XIRR                      │ │ │
│ │ │ SGBMAR29 - Mar 2029      ▼  │ │ │ │ ┌────────────────────────────┐│ │ │
│ │ └─────────────────────────────┘ │ │ │ │      12.5% p.a.            ││ │ │
│ │                                 │ │ │ └────────────────────────────┘│ │ │
│ │ Buy Price (₹/unit):            │ │ │ │                              │ │ │
│ │ ┌─────────────────────────────┐ │ │ │ │ Breakdown:                  │ │ │
│ │ │ 6250                        │ │ │ │ │ Capital Gain:    ₹2,950    │ │ │
│ │ └─────────────────────────────┘ │ │ │ │ Interest Income: ₹780      │ │ │
│ │ Current: BSE ₹6,250 | NSE ₹6,245│ │ │ │ ─────────────────          │ │ │
│ │                                 │ │ │ │ Total Return:    ₹3,730    │ │ │
│ │ Expected Gold Growth (%/year): │ │ │ │                              │ │ │
│ │ ┌─────────────────────────────┐ │ │ │ │ Return %:        59.7%     │ │ │
│ │ │ 8                           │ │ │ └────────────────────────────┘ │ │
│ │ └─────────────────────────────┘ │ │                                    │ │
│ │ Historical avg: 8-10%           │ │ ┌────────────────────────────────┐ │ │
│ │                                 │ │ │ Comparison                     │ │ │
│ │ Units:                          │ │ │                                │ │ │
│ │ ┌─────────────────────────────┐ │ │ │ If you buy Physical Gold:    │ │ │
│ │ │ 1                           │ │ │ │ - No interest income         │ │ │
│ │ └─────────────────────────────┘ │ │ │ - Making charges ~8%         │ │ │
│ │                                 │ │ │ - Storage/insurance costs    │ │ │
│ │ [Calculate Returns]             │ │ │ - LTCG tax on gains          │ │ │
│ │                                 │ │ │                                │ │ │
│ └─────────────────────────────────┘ │ │ SGB Advantage: ~15% better    │ │ │
│                                     │ └────────────────────────────────┘ │ │
│                                     └────────────────────────────────────┘ │
│                                                                             │
│ ┌──────────────────────────────────────────────────────────────────────────┐│
│ │ CASHFLOW TIMELINE                                                        ││
│ │                                                                          ││
│ │ Date           Type        Amount       Cumulative                       ││
│ │ ─────────────────────────────────────────────────────────────────────── ││
│ │ 15 Jan 2026    Investment  -₹6,250      -₹6,250                         ││
│ │ 22 Mar 2026    Interest    +₹78         -₹6,172                         ││
│ │ 22 Sep 2026    Interest    +₹78         -₹6,094                         ││
│ │ 22 Mar 2027    Interest    +₹78         -₹6,016                         ││
│ │ 22 Sep 2027    Interest    +₹78         -₹5,938                         ││
│ │ 22 Mar 2028    Interest    +₹78         -₹5,860                         ││
│ │ 22 Sep 2028    Interest    +₹78         -₹5,782                         ││
│ │ 22 Mar 2029    Maturity    +₹9,200      +₹3,418                         ││
│ │                                                                          ││
│ └──────────────────────────────────────────────────────────────────────────┘│
└────────────────────────────────────────────────────────────────────────────┘
```

### 4. Mobile Dashboard View

```
┌─────────────────────────┐
│ ≡  SGB Analyzer         │
│    Gold: ₹7,850 ▲0.5%   │
├─────────────────────────┤
│ ┌─────────────────────┐ │
│ │ Best Discount Today │ │
│ │ SGBMAR29: 20.4%     │ │
│ │ Yield: 12.5% XIRR   │ │
│ └─────────────────────┘ │
├─────────────────────────┤
│ [Filter ▼] [Sort ▼]     │
├─────────────────────────┤
│ ┌─────────────────────┐ │
│ │ SGBMAR29           →│ │
│ │ Matures: Mar 2029   │ │
│ │ ₹6,250 (BSE)        │ │
│ │ 🟢 20.4% discount   │ │
│ └─────────────────────┘ │
│ ┌─────────────────────┐ │
│ │ SGBFEB29           →│ │
│ │ Matures: Feb 2029   │ │
│ │ ₹6,180 (NSE)        │ │
│ │ 🟢 21.3% discount   │ │
│ └─────────────────────┘ │
│ ┌─────────────────────┐ │
│ │ SGBJAN29           →│ │
│ │ Matures: Jan 2029   │ │
│ │ ₹6,100 (BSE)        │ │
│ │ 🟢 22.3% discount   │ │
│ └─────────────────────┘ │
│         ...             │
└─────────────────────────┘
```

---

## Component Specifications

### SGBRow Component

```
Props:
- sgb: SGB data object
- goldPrice: current gold price
- onSelect: click handler

Visual States:
- Default: White background
- Hover: Light gold tint (#FEF9E7)
- Selected: Gold left border

Indicators:
- Discount > 15%: Green dot + bold discount
- Discount 5-15%: Green text
- Discount 0-5%: Gray text
- Premium: Red text with "⚠️"
```

### DiscountBadge Component

```
Props:
- value: discount percentage
- size: 'sm' | 'md' | 'lg'

Variants:
- High discount (>15%): Green bg, white text, "🔥 Hot"
- Medium (5-15%): Green outline, green text
- Low (<5%): Gray outline, gray text
- Premium: Red bg, white text, "⚠️"
```

### GoldPriceBanner Component

```
Props:
- price: price per gram
- change: change from yesterday
- lastUpdated: timestamp

Layout:
- Full width, subtle gold gradient background
- Price prominently displayed
- Change indicator with arrow
- "Updated X mins ago" in muted text
```

---

## Responsive Breakpoints

```css
/* Mobile first */
@media (min-width: 640px) { /* sm */ }
@media (min-width: 768px) { /* md - tablet */ }
@media (min-width: 1024px) { /* lg - desktop */ }
@media (min-width: 1280px) { /* xl - wide */ }
```

| Breakpoint | Layout |
|------------|--------|
| < 640px | Single column, cards, bottom nav |
| 640-1024px | Two columns where applicable |
| > 1024px | Full table view, sidebar possible |

---

## Accessibility Requirements

1. **Color contrast**: All text meets WCAG AA (4.5:1 ratio)
2. **Keyboard nav**: All interactive elements focusable
3. **Screen readers**: Proper ARIA labels on data tables
4. **Focus indicators**: Visible focus rings (gold color)
5. **Text scaling**: Works up to 200% zoom
