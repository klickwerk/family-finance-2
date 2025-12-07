-- Add user_id column to all tables
ALTER TABLE transactions ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE;
ALTER TABLE budgets ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE;

-- Create user_settings table
CREATE TABLE IF NOT EXISTS user_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE,
  currency TEXT NOT NULL DEFAULT 'EUR',
  language TEXT NOT NULL DEFAULT 'en',
  date_format TEXT NOT NULL DEFAULT 'DD.MM.YYYY',
  first_day_of_week INTEGER NOT NULL DEFAULT 1 CHECK (first_day_of_week >= 0 AND first_day_of_week <= 6),
  notifications_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create index for user_settings
CREATE INDEX IF NOT EXISTS idx_user_settings_user_id ON user_settings(user_id);

-- Add user_id indexes for existing tables
CREATE INDEX IF NOT EXISTS idx_transactions_user_id ON transactions(user_id);
CREATE INDEX IF NOT EXISTS idx_budgets_user_id ON budgets(user_id);

-- Add trigger for user_settings updated_at
DROP TRIGGER IF EXISTS update_user_settings_updated_at ON user_settings;
CREATE TRIGGER update_user_settings_updated_at
  BEFORE UPDATE ON user_settings
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Enable RLS for user_settings
ALTER TABLE user_settings ENABLE ROW LEVEL SECURITY;

-- Update RLS policies to be user-specific
DROP POLICY IF EXISTS "Allow all operations on transactions" ON transactions;
DROP POLICY IF EXISTS "Allow all operations on budgets" ON budgets;
DROP POLICY IF EXISTS "Allow all operations on budget_expenses" ON budget_expenses;

-- Transactions policies
CREATE POLICY "Users can view their own transactions" ON transactions
  FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own transactions" ON transactions
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own transactions" ON transactions
  FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own transactions" ON transactions
  FOR DELETE
  USING (auth.uid() = user_id);

-- Budgets policies
CREATE POLICY "Users can view their own budgets" ON budgets
  FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own budgets" ON budgets
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own budgets" ON budgets
  FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own budgets" ON budgets
  FOR DELETE
  USING (auth.uid() = user_id);

-- Budget expenses policies (access through budget ownership)
CREATE POLICY "Users can view their own budget expenses" ON budget_expenses
  FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM budgets WHERE budgets.id = budget_expenses.budget_id AND budgets.user_id = auth.uid()
  ));

CREATE POLICY "Users can insert their own budget expenses" ON budget_expenses
  FOR INSERT
  WITH CHECK (EXISTS (
    SELECT 1 FROM budgets WHERE budgets.id = budget_expenses.budget_id AND budgets.user_id = auth.uid()
  ));

CREATE POLICY "Users can update their own budget expenses" ON budget_expenses
  FOR UPDATE
  USING (EXISTS (
    SELECT 1 FROM budgets WHERE budgets.id = budget_expenses.budget_id AND budgets.user_id = auth.uid()
  ));

CREATE POLICY "Users can delete their own budget expenses" ON budget_expenses
  FOR DELETE
  USING (EXISTS (
    SELECT 1 FROM budgets WHERE budgets.id = budget_expenses.budget_id AND budgets.user_id = auth.uid()
  ));

-- User settings policies
CREATE POLICY "Users can view their own settings" ON user_settings
  FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own settings" ON user_settings
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own settings" ON user_settings
  FOR UPDATE
  USING (auth.uid() = user_id);
