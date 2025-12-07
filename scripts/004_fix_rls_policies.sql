-- Simplified RLS policies that work with authenticated users

-- First, drop all existing policies
DROP POLICY IF EXISTS "Users can view their own transactions" ON transactions;
DROP POLICY IF EXISTS "Users can insert their own transactions" ON transactions;
DROP POLICY IF EXISTS "Users can update their own transactions" ON transactions;
DROP POLICY IF EXISTS "Users can delete their own transactions" ON transactions;

DROP POLICY IF EXISTS "Users can view their own budgets" ON budgets;
DROP POLICY IF EXISTS "Users can insert their own budgets" ON budgets;
DROP POLICY IF EXISTS "Users can update their own budgets" ON budgets;
DROP POLICY IF EXISTS "Users can delete their own budgets" ON budgets;

DROP POLICY IF EXISTS "Users can view their own budget expenses" ON budget_expenses;
DROP POLICY IF EXISTS "Users can insert their own budget expenses" ON budget_expenses;
DROP POLICY IF EXISTS "Users can update their own budget expenses" ON budget_expenses;
DROP POLICY IF EXISTS "Users can delete their own budget expenses" ON budget_expenses;

DROP POLICY IF EXISTS "Authenticated users manage their transactions" ON transactions;
DROP POLICY IF EXISTS "Authenticated users manage their budgets" ON budgets;
DROP POLICY IF EXISTS "Authenticated users manage budget expenses" ON budget_expenses;

-- Create new simple policies
CREATE POLICY "transactions_policy" ON transactions
  FOR ALL
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "budgets_policy" ON budgets
  FOR ALL
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "budget_expenses_policy" ON budget_expenses
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM budgets 
      WHERE budgets.id = budget_expenses.budget_id 
      AND budgets.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM budgets 
      WHERE budgets.id = budget_expenses.budget_id 
      AND budgets.user_id = auth.uid()
    )
  );
