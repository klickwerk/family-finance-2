-- Add budget tags junction table
CREATE TABLE IF NOT EXISTS budget_tags (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  budget_id UUID NOT NULL REFERENCES budgets(id) ON DELETE CASCADE,
  tag_id UUID NOT NULL REFERENCES tags(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(budget_id, tag_id)
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_budget_tags_budget_id ON budget_tags(budget_id);
CREATE INDEX IF NOT EXISTS idx_budget_tags_tag_id ON budget_tags(tag_id);

-- RLS policies for budget tags
ALTER TABLE budget_tags ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view budget tags" ON budget_tags;
DROP POLICY IF EXISTS "Users can create budget tags" ON budget_tags;
DROP POLICY IF EXISTS "Users can delete budget tags" ON budget_tags;

CREATE POLICY "Users can view budget tags"
  ON budget_tags FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM budgets b
      WHERE b.id = budget_tags.budget_id
      AND (b.user_id = auth.uid() OR b.user_id IS NULL)
    )
  );

CREATE POLICY "Users can create budget tags"
  ON budget_tags FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM budgets b
      WHERE b.id = budget_tags.budget_id
      AND (b.user_id = auth.uid() OR b.user_id IS NULL)
    )
  );

CREATE POLICY "Users can delete budget tags"
  ON budget_tags FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM budgets b
      WHERE b.id = budget_tags.budget_id
      AND (b.user_id = auth.uid() OR b.user_id IS NULL)
    )
  );
