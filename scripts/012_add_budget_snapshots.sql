-- Add budget_limit_snapshot to preserve historical budget limits
ALTER TABLE budget_expenses ADD COLUMN IF NOT EXISTS budget_limit_snapshot NUMERIC;

-- Backfill existing budget expenses with current budget limits
UPDATE budget_expenses be
SET budget_limit_snapshot = b.monthly_limit
FROM budgets b
WHERE be.budget_id = b.id AND be.budget_limit_snapshot IS NULL;

-- Make budget_limit_snapshot NOT NULL for future entries
ALTER TABLE budget_expenses ALTER COLUMN budget_limit_snapshot SET NOT NULL;
