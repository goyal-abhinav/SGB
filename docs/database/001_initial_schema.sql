-- SGB Analyzer Database Schema
-- Run this in Supabase SQL Editor

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- SGB Master Data Table
-- ============================================
CREATE TABLE sgb_master (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    isin VARCHAR(12) UNIQUE NOT NULL,
    series_name VARCHAR(100) NOT NULL,
    short_name VARCHAR(20) NOT NULL,        -- e.g., "SGBMAR29"
    issue_date DATE NOT NULL,
    maturity_date DATE NOT NULL,
    issue_price DECIMAL(10,2) NOT NULL,     -- Gold price at issuance
    coupon_rate DECIMAL(4,2) DEFAULT 2.50,
    bse_scrip_code VARCHAR(20),
    nse_symbol VARCHAR(20),
    face_value DECIMAL(10,2) DEFAULT 1,     -- 1 gram of gold
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- SGB Daily Price Data
-- ============================================
CREATE TABLE sgb_prices (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    isin VARCHAR(12) NOT NULL REFERENCES sgb_master(isin) ON DELETE CASCADE,
    exchange VARCHAR(3) NOT NULL CHECK (exchange IN ('BSE', 'NSE')),
    trade_date DATE NOT NULL,
    ltp DECIMAL(10,2),              -- Last traded price
    prev_close DECIMAL(10,2),
    open_price DECIMAL(10,2),
    high_price DECIMAL(10,2),
    low_price DECIMAL(10,2),
    close_price DECIMAL(10,2),
    volume INTEGER DEFAULT 0,
    value DECIMAL(15,2),            -- Total traded value
    num_trades INTEGER DEFAULT 0,
    scraped_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(isin, exchange, trade_date)
);

-- ============================================
-- Gold Price History
-- ============================================
CREATE TABLE gold_prices (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    price_date DATE NOT NULL,
    price_inr_per_gram DECIMAL(10,2) NOT NULL,
    price_inr_per_10g DECIMAL(12,2) NOT NULL,
    price_usd_per_oz DECIMAL(10,2),         -- International reference
    source VARCHAR(50) NOT NULL,            -- 'IBJA', 'MCX', 'goodreturns'
    city VARCHAR(50) DEFAULT 'Mumbai',      -- Gold prices vary by city
    purity VARCHAR(10) DEFAULT '24K',
    scraped_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(price_date, source, city)
);

-- ============================================
-- Latest Price View (Materialized for performance)
-- ============================================
CREATE TABLE sgb_latest_prices (
    isin VARCHAR(12) PRIMARY KEY REFERENCES sgb_master(isin),
    bse_ltp DECIMAL(10,2),
    bse_prev_close DECIMAL(10,2),
    bse_high DECIMAL(10,2),
    bse_low DECIMAL(10,2),
    bse_volume INTEGER,
    bse_updated_at TIMESTAMPTZ,
    nse_ltp DECIMAL(10,2),
    nse_prev_close DECIMAL(10,2),
    nse_high DECIMAL(10,2),
    nse_low DECIMAL(10,2),
    nse_volume INTEGER,
    nse_updated_at TIMESTAMPTZ,
    best_ltp DECIMAL(10,2),                 -- Lower of BSE/NSE
    best_exchange VARCHAR(3),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- Scraper Health Logs
-- ============================================
CREATE TABLE scrape_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    source VARCHAR(50) NOT NULL,            -- 'BSE', 'NSE', 'GOLD_GOODRETURNS'
    scrape_type VARCHAR(20) NOT NULL,       -- 'prices', 'gold', 'master'
    status VARCHAR(20) NOT NULL CHECK (status IN ('success', 'failed', 'partial')),
    records_found INTEGER DEFAULT 0,
    records_updated INTEGER DEFAULT 0,
    records_inserted INTEGER DEFAULT 0,
    duration_ms INTEGER,
    error_message TEXT,
    metadata JSONB,                         -- Additional debug info
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- Calculated Metrics Cache
-- ============================================
CREATE TABLE sgb_metrics (
    isin VARCHAR(12) PRIMARY KEY REFERENCES sgb_master(isin),
    gold_price_used DECIMAL(10,2),
    discount_percent DECIMAL(5,2),
    premium_percent DECIMAL(5,2),
    xirr_percent DECIMAL(5,2),
    effective_yield DECIMAL(5,2),
    remaining_years DECIMAL(4,2),
    remaining_months INTEGER,
    next_interest_date DATE,
    total_interest_remaining DECIMAL(10,2),
    calculated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- Indexes for Performance
-- ============================================

-- SGB Prices indexes
CREATE INDEX idx_sgb_prices_isin ON sgb_prices(isin);
CREATE INDEX idx_sgb_prices_date ON sgb_prices(trade_date DESC);
CREATE INDEX idx_sgb_prices_isin_exchange_date ON sgb_prices(isin, exchange, trade_date DESC);

-- Gold prices indexes
CREATE INDEX idx_gold_prices_date ON gold_prices(price_date DESC);
CREATE INDEX idx_gold_prices_source ON gold_prices(source);

-- Scrape logs indexes
CREATE INDEX idx_scrape_logs_source ON scrape_logs(source);
CREATE INDEX idx_scrape_logs_created ON scrape_logs(created_at DESC);
CREATE INDEX idx_scrape_logs_status ON scrape_logs(status);

-- SGB Master indexes
CREATE INDEX idx_sgb_master_maturity ON sgb_master(maturity_date);
CREATE INDEX idx_sgb_master_active ON sgb_master(is_active);

-- ============================================
-- Row Level Security (RLS)
-- ============================================

-- Enable RLS on all tables
ALTER TABLE sgb_master ENABLE ROW LEVEL SECURITY;
ALTER TABLE sgb_prices ENABLE ROW LEVEL SECURITY;
ALTER TABLE gold_prices ENABLE ROW LEVEL SECURITY;
ALTER TABLE sgb_latest_prices ENABLE ROW LEVEL SECURITY;
ALTER TABLE sgb_metrics ENABLE ROW LEVEL SECURITY;
ALTER TABLE scrape_logs ENABLE ROW LEVEL SECURITY;

-- Public read access policies
CREATE POLICY "Public read access" ON sgb_master FOR SELECT USING (true);
CREATE POLICY "Public read access" ON sgb_prices FOR SELECT USING (true);
CREATE POLICY "Public read access" ON gold_prices FOR SELECT USING (true);
CREATE POLICY "Public read access" ON sgb_latest_prices FOR SELECT USING (true);
CREATE POLICY "Public read access" ON sgb_metrics FOR SELECT USING (true);

-- Service role write access (for scrapers)
CREATE POLICY "Service write access" ON sgb_master FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Service write access" ON sgb_prices FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Service write access" ON gold_prices FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Service write access" ON sgb_latest_prices FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Service write access" ON sgb_metrics FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Service write access" ON scrape_logs FOR ALL USING (true) WITH CHECK (true);

-- ============================================
-- Functions
-- ============================================

-- Function to update latest prices from sgb_prices
CREATE OR REPLACE FUNCTION update_latest_prices()
RETURNS void AS $$
BEGIN
    INSERT INTO sgb_latest_prices (
        isin,
        bse_ltp, bse_prev_close, bse_high, bse_low, bse_volume, bse_updated_at,
        nse_ltp, nse_prev_close, nse_high, nse_low, nse_volume, nse_updated_at,
        best_ltp, best_exchange, updated_at
    )
    SELECT
        m.isin,
        bse.ltp, bse.prev_close, bse.high_price, bse.low_price, bse.volume, bse.scraped_at,
        nse.ltp, nse.prev_close, nse.high_price, nse.low_price, nse.volume, nse.scraped_at,
        LEAST(COALESCE(bse.ltp, 999999), COALESCE(nse.ltp, 999999)),
        CASE
            WHEN COALESCE(bse.ltp, 999999) <= COALESCE(nse.ltp, 999999) THEN 'BSE'
            ELSE 'NSE'
        END,
        NOW()
    FROM sgb_master m
    LEFT JOIN LATERAL (
        SELECT * FROM sgb_prices
        WHERE isin = m.isin AND exchange = 'BSE'
        ORDER BY trade_date DESC LIMIT 1
    ) bse ON true
    LEFT JOIN LATERAL (
        SELECT * FROM sgb_prices
        WHERE isin = m.isin AND exchange = 'NSE'
        ORDER BY trade_date DESC LIMIT 1
    ) nse ON true
    WHERE m.is_active = true
    ON CONFLICT (isin) DO UPDATE SET
        bse_ltp = EXCLUDED.bse_ltp,
        bse_prev_close = EXCLUDED.bse_prev_close,
        bse_high = EXCLUDED.bse_high,
        bse_low = EXCLUDED.bse_low,
        bse_volume = EXCLUDED.bse_volume,
        bse_updated_at = EXCLUDED.bse_updated_at,
        nse_ltp = EXCLUDED.nse_ltp,
        nse_prev_close = EXCLUDED.nse_prev_close,
        nse_high = EXCLUDED.nse_high,
        nse_low = EXCLUDED.nse_low,
        nse_volume = EXCLUDED.nse_volume,
        nse_updated_at = EXCLUDED.nse_updated_at,
        best_ltp = EXCLUDED.best_ltp,
        best_exchange = EXCLUDED.best_exchange,
        updated_at = NOW();
END;
$$ LANGUAGE plpgsql;

-- Function to calculate metrics for all SGBs
CREATE OR REPLACE FUNCTION calculate_sgb_metrics(gold_price DECIMAL)
RETURNS void AS $$
BEGIN
    INSERT INTO sgb_metrics (
        isin,
        gold_price_used,
        discount_percent,
        premium_percent,
        remaining_years,
        remaining_months,
        calculated_at
    )
    SELECT
        m.isin,
        gold_price,
        CASE
            WHEN lp.best_ltp < gold_price THEN ROUND(((gold_price - lp.best_ltp) / gold_price * 100)::numeric, 2)
            ELSE 0
        END,
        CASE
            WHEN lp.best_ltp > gold_price THEN ROUND(((lp.best_ltp - gold_price) / gold_price * 100)::numeric, 2)
            ELSE 0
        END,
        ROUND(EXTRACT(EPOCH FROM (m.maturity_date - CURRENT_DATE)) / 86400 / 365, 2),
        ROUND(EXTRACT(EPOCH FROM (m.maturity_date - CURRENT_DATE)) / 86400 / 30),
        NOW()
    FROM sgb_master m
    JOIN sgb_latest_prices lp ON m.isin = lp.isin
    WHERE m.is_active = true
    ON CONFLICT (isin) DO UPDATE SET
        gold_price_used = EXCLUDED.gold_price_used,
        discount_percent = EXCLUDED.discount_percent,
        premium_percent = EXCLUDED.premium_percent,
        remaining_years = EXCLUDED.remaining_years,
        remaining_months = EXCLUDED.remaining_months,
        calculated_at = NOW();
END;
$$ LANGUAGE plpgsql;

-- Updated at trigger
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_sgb_master_updated_at
    BEFORE UPDATE ON sgb_master
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();
