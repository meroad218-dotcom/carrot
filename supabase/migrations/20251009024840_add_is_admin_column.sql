/*
  # Add is_admin column to users table

  ## Overview
  This migration adds an is_admin column to the users table to distinguish between regular users and administrators.

  ## Changes
  1. Add is_admin column to users table
    - `is_admin` (integer) - 0 for regular users, 1 for admins
    - Default value is 0 (regular user)
  
  2. Security
    - This replaces the need for a separate admins table
    - RLS policies will be updated to check is_admin instead of the admins table
*/

-- Add is_admin column to users table
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'users' AND column_name = 'is_admin'
  ) THEN
    ALTER TABLE users ADD COLUMN is_admin integer DEFAULT 0 NOT NULL;
  END IF;
END $$;

-- Add check constraint to ensure is_admin is 0 or 1
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'users_is_admin_check'
  ) THEN
    ALTER TABLE users ADD CONSTRAINT users_is_admin_check CHECK (is_admin IN (0, 1));
  END IF;
END $$;

-- Update existing RLS policies for posts to use is_admin column
DROP POLICY IF EXISTS "Admins can insert posts" ON posts;
CREATE POLICY "Admins can insert posts"
  ON posts FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (SELECT 1 FROM users WHERE users.id = auth.uid() AND users.is_admin = 1)
  );

DROP POLICY IF EXISTS "Admins can update posts" ON posts;
CREATE POLICY "Admins can update posts"
  ON posts FOR UPDATE
  TO authenticated
  USING (
    EXISTS (SELECT 1 FROM users WHERE users.id = auth.uid() AND users.is_admin = 1)
  )
  WITH CHECK (
    EXISTS (SELECT 1 FROM users WHERE users.id = auth.uid() AND users.is_admin = 1)
  );

DROP POLICY IF EXISTS "Admins can delete posts" ON posts;
CREATE POLICY "Admins can delete posts"
  ON posts FOR DELETE
  TO authenticated
  USING (
    EXISTS (SELECT 1 FROM users WHERE users.id = auth.uid() AND users.is_admin = 1)
  );

-- Update RLS policies for crawl_sites to use is_admin column
DROP POLICY IF EXISTS "Admins can view crawl sites" ON crawl_sites;
CREATE POLICY "Admins can view crawl sites"
  ON crawl_sites FOR SELECT
  TO authenticated
  USING (
    EXISTS (SELECT 1 FROM users WHERE users.id = auth.uid() AND users.is_admin = 1)
  );

DROP POLICY IF EXISTS "Admins can insert crawl sites" ON crawl_sites;
CREATE POLICY "Admins can insert crawl sites"
  ON crawl_sites FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (SELECT 1 FROM users WHERE users.id = auth.uid() AND users.is_admin = 1)
  );

DROP POLICY IF EXISTS "Admins can update crawl sites" ON crawl_sites;
CREATE POLICY "Admins can update crawl sites"
  ON crawl_sites FOR UPDATE
  TO authenticated
  USING (
    EXISTS (SELECT 1 FROM users WHERE users.id = auth.uid() AND users.is_admin = 1)
  )
  WITH CHECK (
    EXISTS (SELECT 1 FROM users WHERE users.id = auth.uid() AND users.is_admin = 1)
  );

DROP POLICY IF EXISTS "Admins can delete crawl sites" ON crawl_sites;
CREATE POLICY "Admins can delete crawl sites"
  ON crawl_sites FOR DELETE
  TO authenticated
  USING (
    EXISTS (SELECT 1 FROM users WHERE users.id = auth.uid() AND users.is_admin = 1)
  );

-- Update RLS policy for admins table to use is_admin column
DROP POLICY IF EXISTS "Admins can view all admins" ON admins;
CREATE POLICY "Admins can view all admins"
  ON admins FOR SELECT
  TO authenticated
  USING (
    EXISTS (SELECT 1 FROM users WHERE users.id = auth.uid() AND users.is_admin = 1)
  );

-- Update RLS policies for post_edit_history to use is_admin column
DROP POLICY IF EXISTS "Admins can view edit history" ON post_edit_history;
CREATE POLICY "Admins can view edit history"
  ON post_edit_history FOR SELECT
  TO authenticated
  USING (
    EXISTS (SELECT 1 FROM users WHERE users.id = auth.uid() AND users.is_admin = 1)
  );

DROP POLICY IF EXISTS "Admins can insert edit history" ON post_edit_history;
CREATE POLICY "Admins can insert edit history"
  ON post_edit_history FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (SELECT 1 FROM users WHERE users.id = auth.uid() AND users.is_admin = 1)
  );