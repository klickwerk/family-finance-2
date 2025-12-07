-- Fix family_members table - add email column
ALTER TABLE family_members ADD COLUMN IF NOT EXISTS email TEXT;

-- Create a simpler function to check user permissions
CREATE OR REPLACE FUNCTION user_family_role(p_user_id UUID, p_family_id UUID)
RETURNS TEXT AS $$
  SELECT role FROM family_members 
  WHERE user_id = p_user_id AND family_id = p_family_id
  LIMIT 1;
$$ LANGUAGE SQL STABLE SECURITY DEFINER;

-- Create a function to get user's families
CREATE OR REPLACE FUNCTION get_user_families(p_user_id UUID)
RETURNS TABLE (family_id UUID) AS $$
  SELECT family_id FROM family_members WHERE user_id = p_user_id;
$$ LANGUAGE SQL STABLE SECURITY DEFINER;

-- Drop all existing policies with correct names before recreating
DROP POLICY IF EXISTS "Users can view their families" ON families;
DROP POLICY IF EXISTS "Users can view family members of their families" ON family_members;
DROP POLICY IF EXISTS "Owners can add family members" ON family_members;
DROP POLICY IF EXISTS "Family members can be added" ON family_members;
DROP POLICY IF EXISTS "Users can view their family transactions" ON transactions;
DROP POLICY IF EXISTS "Users can view their family budgets" ON budgets;

-- Create simplified RLS policies using the functions
CREATE POLICY "Users can view their families" ON families
  FOR SELECT
  USING (
    auth.uid() = owner_id OR
    id IN (SELECT get_user_families(auth.uid()))
  );

CREATE POLICY "Users can view family members of their families" ON family_members
  FOR SELECT
  USING (
    family_id IN (SELECT get_user_families(auth.uid()))
  );

-- Temporarily allow all authenticated users to add family members (simplified)
CREATE POLICY "Family members can be added" ON family_members
  FOR INSERT
  WITH CHECK (auth.uid() IS NOT NULL);

-- Update transactions and budgets to use simpler checks
CREATE POLICY "Users can view their family transactions" ON transactions
  FOR SELECT
  USING (
    auth.uid() = user_id OR
    (family_id IS NOT NULL AND family_id IN (SELECT get_user_families(auth.uid())))
  );

CREATE POLICY "Users can view their family budgets" ON budgets
  FOR SELECT
  USING (
    auth.uid() = user_id OR
    (family_id IS NOT NULL AND family_id IN (SELECT get_user_families(auth.uid())))
  );
