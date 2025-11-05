/*
  # Create user profiles and budget data tables

  1. New Tables
    - `user_profiles`
      - `id` (uuid, primary key, references auth.users)
      - `email` (text)
      - `display_name` (text)
      - `profile_photo` (text)
      - `phone` (text)
      - `date_of_birth` (date)
      - `occupation` (text)
      - `preferred_currency` (text, default 'USD')
      - `reminder_frequency` (text)
      - `reminder_time` (text)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)
    
    - `budget_data`
      - `id` (uuid, primary key)
      - `user_id` (uuid, references auth.users)
      - `date` (text)
      - `total_income` (decimal)
      - `total_expenses` (decimal)
      - `remaining` (decimal)
      - `savings_goal` (decimal)
      - `income_sources` (jsonb)
      - `expenses` (jsonb)
      - `status` (text)
      - `currency` (text, default 'USD')
      - `created_at` (timestamptz)

    - `transaction_messages`
      - `id` (uuid, primary key)
      - `user_id` (uuid, references auth.users)
      - `message_text` (text)
      - `parsed_amount` (decimal)
      - `parsed_category` (text)
      - `transaction_type` (text)
      - `analysis_result` (jsonb)
      - `created_at` (timestamptz)

  2. Security
    - Enable RLS on all tables
    - Add policies for authenticated users to manage their own data
*/

-- Create user_profiles table
CREATE TABLE IF NOT EXISTS user_profiles (
  id uuid REFERENCES auth.users(id) PRIMARY KEY,
  email text,
  display_name text,
  profile_photo text,
  phone text,
  date_of_birth date,
  occupation text,
  preferred_currency text DEFAULT 'USD',
  reminder_frequency text,
  reminder_time text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create budget_data table
CREATE TABLE IF NOT EXISTS budget_data (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid REFERENCES auth.users(id),
  date text,
  total_income decimal,
  total_expenses decimal,
  remaining decimal,
  savings_goal decimal,
  income_sources jsonb,
  expenses jsonb,
  status text,
  currency text DEFAULT 'USD',
  created_at timestamptz DEFAULT now()
);

-- Create transaction_messages table
CREATE TABLE IF NOT EXISTS transaction_messages (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid REFERENCES auth.users(id),
  message_text text NOT NULL,
  parsed_amount decimal,
  parsed_category text,
  transaction_type text,
  analysis_result jsonb,
  created_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE budget_data ENABLE ROW LEVEL SECURITY;
ALTER TABLE transaction_messages ENABLE ROW LEVEL SECURITY;

-- Create policies for user_profiles
CREATE POLICY "Users can read own profile"
  ON user_profiles
  FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON user_profiles
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON user_profiles
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

-- Create policies for budget_data
CREATE POLICY "Users can read own budget data"
  ON budget_data
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own budget data"
  ON budget_data
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own budget data"
  ON budget_data
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id);

-- Create policies for transaction_messages
CREATE POLICY "Users can read own transaction messages"
  ON transaction_messages
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own transaction messages"
  ON transaction_messages
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own transaction messages"
  ON transaction_messages
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id);