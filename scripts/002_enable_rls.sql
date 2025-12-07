-- Enable Row Level Security
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE budgets ENABLE ROW LEVEL SECURITY;
ALTER TABLE budget_expenses ENABLE ROW LEVEL SECURITY;

-- Create policies to allow all operations (for now, since we don't have auth yet)
-- These policies allow anyone to read/write data
-- When you add authentication, you can modify these to be user-specific

CREATE POLICY "Allow all operations on transactions" ON transactions
  FOR ALL
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow all operations on budgets" ON budgets
  FOR ALL
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow all operations on budget_expenses" ON budget_expenses
  FOR ALL
  USING (true)
  WITH CHECK (true);
