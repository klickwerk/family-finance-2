-- Add tags system for transactions and budgets
-- Tags table stores unique tag names
CREATE TABLE IF NOT EXISTS tags (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  color TEXT NOT NULL DEFAULT '#06b6d4', -- Default cyan color
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(user_id, name)
);

-- Transaction tags junction table
CREATE TABLE IF NOT EXISTS transaction_tags (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  transaction_id UUID NOT NULL REFERENCES transactions(id) ON DELETE CASCADE,
  tag_id UUID NOT NULL REFERENCES tags(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(transaction_id, tag_id)
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_tags_user_id ON tags(user_id);
CREATE INDEX IF NOT EXISTS idx_transaction_tags_transaction_id ON transaction_tags(transaction_id);
CREATE INDEX IF NOT EXISTS idx_transaction_tags_tag_id ON transaction_tags(tag_id);

-- RLS policies for tags
ALTER TABLE tags ENABLE ROW LEVEL SECURITY;
ALTER TABLE transaction_tags ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if any
DROP POLICY IF EXISTS "Users can view their tags" ON tags;
DROP POLICY IF EXISTS "Users can create tags" ON tags;
DROP POLICY IF EXISTS "Users can update their tags" ON tags;
DROP POLICY IF EXISTS "Users can delete their tags" ON tags;
DROP POLICY IF EXISTS "Users can view transaction tags" ON transaction_tags;
DROP POLICY IF EXISTS "Users can create transaction tags" ON transaction_tags;
DROP POLICY IF EXISTS "Users can delete transaction tags" ON transaction_tags;

-- Tags policies
CREATE POLICY "Users can view their tags"
  ON tags FOR SELECT
  USING (auth.uid() = user_id OR user_id IS NULL);

CREATE POLICY "Users can create tags"
  ON tags FOR INSERT
  WITH CHECK (auth.uid() = user_id OR user_id IS NULL);

CREATE POLICY "Users can update their tags"
  ON tags FOR UPDATE
  USING (auth.uid() = user_id OR user_id IS NULL);

CREATE POLICY "Users can delete their tags"
  ON tags FOR DELETE
  USING (auth.uid() = user_id OR user_id IS NULL);

-- Transaction tags policies
CREATE POLICY "Users can view transaction tags"
  ON transaction_tags FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM transactions t
      WHERE t.id = transaction_tags.transaction_id
      AND (t.user_id = auth.uid() OR t.user_id IS NULL)
    )
  );

CREATE POLICY "Users can create transaction tags"
  ON transaction_tags FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM transactions t
      WHERE t.id = transaction_tags.transaction_id
      AND (t.user_id = auth.uid() OR t.user_id IS NULL)
    )
  );

CREATE POLICY "Users can delete transaction tags"
  ON transaction_tags FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM transactions t
      WHERE t.id = transaction_tags.transaction_id
      AND (t.user_id = auth.uid() OR t.user_id IS NULL)
    )
  );
