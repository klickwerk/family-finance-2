-- Create families table (household)
CREATE TABLE IF NOT EXISTS families (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  owner_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create family_members table (who belongs to which family)
CREATE TABLE IF NOT EXISTS family_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  family_id UUID NOT NULL REFERENCES families(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('owner', 'editor', 'viewer')),
  joined_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(family_id, user_id)
);

-- Create invitations table
CREATE TABLE IF NOT EXISTS invitations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  family_id UUID NOT NULL REFERENCES families(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('editor', 'viewer')),
  token TEXT NOT NULL UNIQUE,
  invited_by UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'declined', 'expired')),
  expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create notifications table
CREATE TABLE IF NOT EXISTS notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  family_id UUID NOT NULL REFERENCES families(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (type IN ('transaction_added', 'transaction_updated', 'transaction_deleted', 'budget_added', 'budget_updated', 'budget_deleted', 'member_joined', 'member_left')),
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  related_id UUID, -- ID of the transaction/budget/member
  actor_id UUID REFERENCES auth.users(id) ON DELETE SET NULL, -- Who performed the action
  read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Add family_id to existing tables
ALTER TABLE transactions ADD COLUMN IF NOT EXISTS family_id UUID REFERENCES families(id) ON DELETE CASCADE;
ALTER TABLE budgets ADD COLUMN IF NOT EXISTS family_id UUID REFERENCES families(id) ON DELETE CASCADE;
ALTER TABLE user_settings ADD COLUMN IF NOT EXISTS active_family_id UUID REFERENCES families(id) ON DELETE SET NULL;

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_families_owner_id ON families(owner_id);
CREATE INDEX IF NOT EXISTS idx_family_members_family_id ON family_members(family_id);
CREATE INDEX IF NOT EXISTS idx_family_members_user_id ON family_members(user_id);
CREATE INDEX IF NOT EXISTS idx_invitations_family_id ON invitations(family_id);
CREATE INDEX IF NOT EXISTS idx_invitations_email ON invitations(email);
CREATE INDEX IF NOT EXISTS idx_invitations_token ON invitations(token);
CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_family_id ON notifications(family_id);
CREATE INDEX IF NOT EXISTS idx_transactions_family_id ON transactions(family_id);
CREATE INDEX IF NOT EXISTS idx_budgets_family_id ON budgets(family_id);

-- Add triggers for updated_at
CREATE TRIGGER update_families_updated_at
  BEFORE UPDATE ON families
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Enable RLS
ALTER TABLE families ENABLE ROW LEVEL SECURITY;
ALTER TABLE family_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE invitations ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

-- Families policies
CREATE POLICY "Users can view their families" ON families
  FOR SELECT
  USING (
    auth.uid() = owner_id OR
    EXISTS (SELECT 1 FROM family_members WHERE family_members.family_id = families.id AND family_members.user_id = auth.uid())
  );

CREATE POLICY "Users can create families" ON families
  FOR INSERT
  WITH CHECK (auth.uid() = owner_id);

CREATE POLICY "Owners can update their families" ON families
  FOR UPDATE
  USING (auth.uid() = owner_id);

CREATE POLICY "Owners can delete their families" ON families
  FOR DELETE
  USING (auth.uid() = owner_id);

-- Family members policies
CREATE POLICY "Users can view family members of their families" ON family_members
  FOR SELECT
  USING (
    EXISTS (SELECT 1 FROM family_members fm WHERE fm.family_id = family_members.family_id AND fm.user_id = auth.uid())
  );

CREATE POLICY "Owners can add family members" ON family_members
  FOR INSERT
  WITH CHECK (
    EXISTS (SELECT 1 FROM families WHERE families.id = family_members.family_id AND families.owner_id = auth.uid())
  );

CREATE POLICY "Owners can update family members" ON family_members
  FOR UPDATE
  USING (
    EXISTS (SELECT 1 FROM families WHERE families.id = family_members.family_id AND families.owner_id = auth.uid())
  );

CREATE POLICY "Owners and members themselves can delete memberships" ON family_members
  FOR DELETE
  USING (
    auth.uid() = user_id OR
    EXISTS (SELECT 1 FROM families WHERE families.id = family_members.family_id AND families.owner_id = auth.uid())
  );

-- Invitations policies
CREATE POLICY "Users can view invitations to their families" ON invitations
  FOR SELECT
  USING (
    email = (SELECT email FROM auth.users WHERE id = auth.uid()) OR
    EXISTS (SELECT 1 FROM families WHERE families.id = invitations.family_id AND families.owner_id = auth.uid())
  );

CREATE POLICY "Owners can create invitations" ON invitations
  FOR INSERT
  WITH CHECK (
    EXISTS (SELECT 1 FROM families WHERE families.id = invitations.family_id AND families.owner_id = auth.uid())
  );

CREATE POLICY "Owners can update invitations" ON invitations
  FOR UPDATE
  USING (
    EXISTS (SELECT 1 FROM families WHERE families.id = invitations.family_id AND families.owner_id = auth.uid())
  );

-- Notifications policies
CREATE POLICY "Users can view their own notifications" ON notifications
  FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Family members can create notifications" ON notifications
  FOR INSERT
  WITH CHECK (
    EXISTS (SELECT 1 FROM family_members WHERE family_members.family_id = notifications.family_id AND family_members.user_id = auth.uid())
  );

CREATE POLICY "Users can update their own notifications" ON notifications
  FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own notifications" ON notifications
  FOR DELETE
  USING (auth.uid() = user_id);

-- Update transactions policies for family access
DROP POLICY IF EXISTS "Users can view their own transactions" ON transactions;
DROP POLICY IF EXISTS "Users can insert their own transactions" ON transactions;
DROP POLICY IF EXISTS "Users can update their own transactions" ON transactions;
DROP POLICY IF EXISTS "Users can delete their own transactions" ON transactions;

CREATE POLICY "Users can view their family transactions" ON transactions
  FOR SELECT
  USING (
    auth.uid() = user_id OR
    (family_id IS NOT NULL AND EXISTS (
      SELECT 1 FROM family_members WHERE family_members.family_id = transactions.family_id AND family_members.user_id = auth.uid()
    ))
  );

CREATE POLICY "Users can insert transactions" ON transactions
  FOR INSERT
  WITH CHECK (
    auth.uid() = user_id AND (
      family_id IS NULL OR
      EXISTS (SELECT 1 FROM family_members WHERE family_members.family_id = transactions.family_id AND family_members.user_id = auth.uid() AND family_members.role IN ('owner', 'editor'))
    )
  );

CREATE POLICY "Owners and editors can update transactions" ON transactions
  FOR UPDATE
  USING (
    auth.uid() = user_id OR
    (family_id IS NOT NULL AND EXISTS (
      SELECT 1 FROM family_members WHERE family_members.family_id = transactions.family_id AND family_members.user_id = auth.uid() AND family_members.role IN ('owner', 'editor')
    ))
  );

CREATE POLICY "Owners and editors can delete transactions" ON transactions
  FOR DELETE
  USING (
    auth.uid() = user_id OR
    (family_id IS NOT NULL AND EXISTS (
      SELECT 1 FROM family_members WHERE family_members.family_id = transactions.family_id AND family_members.user_id = auth.uid() AND family_members.role IN ('owner', 'editor')
    ))
  );

-- Update budgets policies for family access
DROP POLICY IF EXISTS "Users can view their own budgets" ON budgets;
DROP POLICY IF EXISTS "Users can insert their own budgets" ON budgets;
DROP POLICY IF EXISTS "Users can update their own budgets" ON budgets;
DROP POLICY IF EXISTS "Users can delete their own budgets" ON budgets;

CREATE POLICY "Users can view their family budgets" ON budgets
  FOR SELECT
  USING (
    auth.uid() = user_id OR
    (family_id IS NOT NULL AND EXISTS (
      SELECT 1 FROM family_members WHERE family_members.family_id = budgets.family_id AND family_members.user_id = auth.uid()
    ))
  );

CREATE POLICY "Users can insert budgets" ON budgets
  FOR INSERT
  WITH CHECK (
    auth.uid() = user_id AND (
      family_id IS NULL OR
      EXISTS (SELECT 1 FROM family_members WHERE family_members.family_id = budgets.family_id AND family_members.user_id = auth.uid() AND family_members.role IN ('owner', 'editor'))
    )
  );

CREATE POLICY "Owners and editors can update budgets" ON budgets
  FOR UPDATE
  USING (
    auth.uid() = user_id OR
    (family_id IS NOT NULL AND EXISTS (
      SELECT 1 FROM family_members WHERE family_members.family_id = budgets.family_id AND family_members.user_id = auth.uid() AND family_members.role IN ('owner', 'editor')
    ))
  );

CREATE POLICY "Owners and editors can delete budgets" ON budgets
  FOR DELETE
  USING (
    auth.uid() = user_id OR
    (family_id IS NOT NULL AND EXISTS (
      SELECT 1 FROM family_members WHERE family_members.family_id = budgets.family_id AND family_members.user_id = auth.uid() AND family_members.role IN ('owner', 'editor')
    ))
  );

-- Function to automatically create a family for new users
CREATE OR REPLACE FUNCTION create_default_family_for_user()
RETURNS TRIGGER AS $$
BEGIN
  -- Create a default family
  INSERT INTO families (owner_id, name)
  VALUES (NEW.id, 'My Family')
  RETURNING id INTO NEW.id;
  
  -- Add the user as owner in family_members
  INSERT INTO family_members (family_id, user_id, role)
  VALUES (NEW.id, NEW.id, 'owner');
  
  -- Set active family in user settings
  INSERT INTO user_settings (user_id, active_family_id)
  VALUES (NEW.id, NEW.id)
  ON CONFLICT (user_id) DO UPDATE SET active_family_id = NEW.id;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to create family on user signup
CREATE OR REPLACE TRIGGER create_family_on_signup
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION create_default_family_for_user();
