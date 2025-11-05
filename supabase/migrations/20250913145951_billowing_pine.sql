/*
  # Add Business Account Features

  1. New Tables
    - `business_profiles` - Business account information
    - `business_transactions` - Business transaction records
    - `business_reports` - Financial reports and analytics
    - `investment_data` - Real-time investment information
  
  2. Security
    - Enable RLS on all new tables
    - Add policies for business users
  
  3. Updates
    - Add account_type to user_profiles
    - Add business-specific fields
*/

-- Add account type to user profiles
ALTER TABLE user_profiles ADD COLUMN IF NOT EXISTS account_type TEXT DEFAULT 'personal';
ALTER TABLE user_profiles ADD COLUMN IF NOT EXISTS business_name TEXT;
ALTER TABLE user_profiles ADD COLUMN IF NOT EXISTS business_type TEXT;
ALTER TABLE user_profiles ADD COLUMN IF NOT EXISTS tax_id TEXT;

-- Business profiles table
CREATE TABLE IF NOT EXISTS business_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id),
  business_name TEXT NOT NULL,
  business_type TEXT NOT NULL,
  industry TEXT,
  tax_id TEXT,
  registration_number TEXT,
  address TEXT,
  employees_count INTEGER DEFAULT 0,
  annual_revenue DECIMAL,
  fiscal_year_end DATE,
  accounting_method TEXT DEFAULT 'accrual',
  currency TEXT DEFAULT 'USD',
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE business_profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own business profile"
  ON business_profiles
  FOR ALL
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Business transactions table
CREATE TABLE IF NOT EXISTS business_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id),
  business_id UUID REFERENCES business_profiles(id),
  transaction_date DATE NOT NULL,
  description TEXT NOT NULL,
  category TEXT NOT NULL,
  subcategory TEXT,
  amount DECIMAL NOT NULL,
  transaction_type TEXT NOT NULL CHECK (transaction_type IN ('income', 'expense', 'asset', 'liability', 'equity')),
  account TEXT,
  tax_deductible BOOLEAN DEFAULT false,
  receipt_url TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE business_transactions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own business transactions"
  ON business_transactions
  FOR ALL
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Business reports table
CREATE TABLE IF NOT EXISTS business_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id),
  business_id UUID REFERENCES business_profiles(id),
  report_type TEXT NOT NULL,
  report_period TEXT NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  report_data JSONB NOT NULL,
  generated_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE business_reports ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own business reports"
  ON business_reports
  FOR ALL
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Investment data table for real-time data
CREATE TABLE IF NOT EXISTS investment_data (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  symbol TEXT NOT NULL,
  name TEXT NOT NULL,
  current_price DECIMAL,
  change_percent DECIMAL,
  market_cap BIGINT,
  volume BIGINT,
  sector TEXT,
  exchange TEXT,
  investment_url TEXT,
  broker_links JSONB,
  last_updated TIMESTAMPTZ DEFAULT now(),
  UNIQUE(symbol)
);

-- Insert sample investment data
INSERT INTO investment_data (symbol, name, current_price, change_percent, market_cap, sector, exchange, investment_url, broker_links) VALUES
('AAPL', 'Apple Inc.', 175.50, 2.3, 2800000000000, 'Technology', 'NASDAQ', 'https://finance.yahoo.com/quote/AAPL', '{"etrade": "https://etrade.com", "robinhood": "https://robinhood.com", "fidelity": "https://fidelity.com"}'),
('MSFT', 'Microsoft Corporation', 420.25, 1.8, 3100000000000, 'Technology', 'NASDAQ', 'https://finance.yahoo.com/quote/MSFT', '{"etrade": "https://etrade.com", "robinhood": "https://robinhood.com", "fidelity": "https://fidelity.com"}'),
('GOOGL', 'Alphabet Inc.', 140.75, -0.5, 1800000000000, 'Technology', 'NASDAQ', 'https://finance.yahoo.com/quote/GOOGL', '{"etrade": "https://etrade.com", "robinhood": "https://robinhood.com", "fidelity": "https://fidelity.com"}'),
('TSLA', 'Tesla Inc.', 245.80, 3.2, 780000000000, 'Automotive', 'NASDAQ', 'https://finance.yahoo.com/quote/TSLA', '{"etrade": "https://etrade.com", "robinhood": "https://robinhood.com", "fidelity": "https://fidelity.com"}'),
('AMZN', 'Amazon.com Inc.', 155.90, 1.1, 1600000000000, 'E-commerce', 'NASDAQ', 'https://finance.yahoo.com/quote/AMZN', '{"etrade": "https://etrade.com", "robinhood": "https://robinhood.com", "fidelity": "https://fidelity.com"}')
ON CONFLICT (symbol) DO NOTHING;