-- Add attachments support for transactions
ALTER TABLE transactions ADD COLUMN IF NOT EXISTS attachment_url TEXT;
ALTER TABLE transactions ADD COLUMN IF NOT EXISTS attachment_name TEXT;

-- Add index for faster queries
CREATE INDEX IF NOT EXISTS idx_transactions_attachment ON transactions(attachment_url) WHERE attachment_url IS NOT NULL;
