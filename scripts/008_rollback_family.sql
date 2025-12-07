-- Rollback family multi-user features
-- This removes all family-related tables and restores simple user-based RLS

-- Drop family tables
DROP TABLE IF EXISTS notifications CASCADE;
DROP TABLE IF EXISTS family_invitations CASCADE;
DROP TABLE IF EXISTS family_members CASCADE;
DROP TABLE IF EXISTS families CASCADE;

-- Remove family_id columns from existing tables
ALTER TABLE transactions DROP COLUMN IF EXISTS family_id;
ALTER TABLE budgets DROP COLUMN IF EXISTS family_id;
ALTER TABLE budget_expenses DROP COLUMN IF EXISTS family_id;

-- Ensure user_id column exists before creating policies
-- Add user_id if it doesn't exist
DO $$ 
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='transactions' AND column_name='user_id') THEN
    ALTER TABLE transactions ADD COLUMN user_id UUID REFERENCES auth.users(id);
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='budgets' AND column_name='user_id') THEN
    ALTER TABLE budgets ADD COLUMN user_id UUID REFERENCES auth.users(id);
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='budget_expenses' AND column_name='user_id') THEN
    ALTER TABLE budget_expenses ADD COLUMN user_id UUID REFERENCES auth.users(id);
  END IF;
END $$;

-- Drop all existing RLS policies
DROP POLICY IF EXISTS "Users can view their transactions" ON transactions;
DROP POLICY IF EXISTS "Users can insert their transactions" ON transactions;
DROP POLICY IF EXISTS "Users can update their transactions" ON transactions;
DROP POLICY IF EXISTS "Users can delete their transactions" ON transactions;
DROP POLICY IF EXISTS "Users can insert transactions" ON transactions;
DROP POLICY IF EXISTS "Users can update transactions" ON transactions;
DROP POLICY IF EXISTS "Users can delete transactions" ON transactions;
DROP POLICY IF EXISTS "Users can manage their own transactions" ON transactions;

DROP POLICY IF EXISTS "Users can view their budgets" ON budgets;
DROP POLICY IF EXISTS "Users can insert their budgets" ON budgets;
DROP POLICY IF EXISTS "Users can update their budgets" ON budgets;
DROP POLICY IF EXISTS "Users can delete their budgets" ON budgets;
DROP POLICY IF EXISTS "Users can insert budgets" ON budgets;
DROP POLICY IF EXISTS "Users can update budgets" ON budgets;
DROP POLICY IF EXISTS "Users can delete budgets" ON budgets;
DROP POLICY IF EXISTS "Users can manage their own budgets" ON budgets;

DROP POLICY IF EXISTS "Users can view their budget expenses" ON budget_expenses;
DROP POLICY IF EXISTS "Users can insert their budget expenses" ON budget_expenses;
DROP POLICY IF EXISTS "Users can update their budget expenses" ON budget_expenses;
DROP POLICY IF EXISTS "Users can delete their budget expenses" ON budget_expenses;
DROP POLICY IF EXISTS "Users can insert budget expenses" ON budget_expenses;
DROP POLICY IF EXISTS "Users can update budget expenses" ON budget_expenses;
DROP POLICY IF EXISTS "Users can delete budget expenses" ON budget_expenses;
DROP POLICY IF EXISTS "Users can manage their own budget expenses" ON budget_expenses;

-- Create simple single-user RLS policies
CREATE POLICY "Users can manage their own transactions"
  ON transactions
  FOR ALL
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can manage their own budgets"
  ON budgets
  FOR ALL
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can manage their own budget expenses"
  ON budget_expenses
  FOR ALL
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());
