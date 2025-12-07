-- Add type column to budgets table to support both expense and income budgets
ALTER TABLE budgets ADD COLUMN IF NOT EXISTS type TEXT DEFAULT 'expense' CHECK (type IN ('income', 'expense'));

-- Update existing budgets to be expense type
UPDATE budgets SET type = 'expense' WHERE type IS NULL;
