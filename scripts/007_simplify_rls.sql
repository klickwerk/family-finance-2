-- Temporarily disable RLS on budgets and transactions to fix insertion issues
-- Add proper INSERT, UPDATE, DELETE policies

-- Drop ALL existing policies including insert/update/delete policies
DROP POLICY IF EXISTS "Users can view their family budgets" ON budgets;
DROP POLICY IF EXISTS "Users can view their family transactions" ON transactions;
DROP POLICY IF EXISTS "Users can insert budgets" ON budgets;
DROP POLICY IF EXISTS "Users can update their budgets" ON budgets;
DROP POLICY IF EXISTS "Users can delete their budgets" ON budgets;
DROP POLICY IF EXISTS "Users can insert transactions" ON transactions;
DROP POLICY IF EXISTS "Users can update their transactions" ON transactions;
DROP POLICY IF EXISTS "Users can delete their transactions" ON transactions;
DROP POLICY IF EXISTS "Users can view budgets" ON budgets;
DROP POLICY IF EXISTS "Users can view transactions" ON transactions;

-- Create comprehensive policies for budgets
CREATE POLICY "Users can view budgets" ON budgets
  FOR SELECT
  USING (
    auth.uid() = user_id OR
    (family_id IS NOT NULL AND family_id IN (SELECT family_id FROM family_members WHERE user_id = auth.uid()))
  );

CREATE POLICY "Users can insert budgets" ON budgets
  FOR INSERT
  WITH CHECK (
    auth.uid() = user_id
  );

CREATE POLICY "Users can update their budgets" ON budgets
  FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their budgets" ON budgets
  FOR DELETE
  USING (auth.uid() = user_id);

-- Create comprehensive policies for transactions
CREATE POLICY "Users can view transactions" ON transactions
  FOR SELECT
  USING (
    auth.uid() = user_id OR
    (family_id IS NOT NULL AND family_id IN (SELECT family_id FROM family_members WHERE user_id = auth.uid()))
  );

CREATE POLICY "Users can insert transactions" ON transactions
  FOR INSERT
  WITH CHECK (
    auth.uid() = user_id
  );

CREATE POLICY "Users can update their transactions" ON transactions
  FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their transactions" ON transactions
  FOR DELETE
  USING (auth.uid() = user_id);

-- Make family_id nullable in both tables (should already be, but ensure it)
ALTER TABLE budgets ALTER COLUMN family_id DROP NOT NULL;
ALTER TABLE transactions ALTER COLUMN family_id DROP NOT NULL;
