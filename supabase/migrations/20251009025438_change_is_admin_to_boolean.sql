/*
  # Change is_admin from integer to boolean

  ## Overview
  This migration changes the is_admin column from integer (0/1) to boolean (true/false).

  ## Changes
  1. Alter is_admin column type
    - Change from integer to boolean
    - 0 becomes false (regular users)
    - 1 becomes true (admins)
    - Default value is false
  
  2. Security
    - Drop all policies first
    - Change column type
    - Recreate policies with boolean checks
*/

-- Drop all policies that depend on is_admin column
DROP POLICY IF EXISTS "Admins can insert posts" ON posts;
DROP POLICY IF EXISTS "Admins can update posts" ON posts;
DROP POLICY IF EXISTS "Admins can delete posts" ON posts;
DROP POLICY IF EXISTS "Admins can view crawl sites" ON crawl_sites;
DROP POLICY IF EXISTS "Admins can insert crawl sites" ON crawl_sites;
DROP POLICY IF EXISTS "Admins can update crawl sites" ON crawl_sites;
DROP POLICY IF EXISTS "Admins can delete crawl sites" ON crawl_sites;
DROP POLICY IF EXISTS "Admins can view all admins" ON admins;
DROP POLICY IF EXISTS "Admins can view edit history" ON post_edit_history;
DROP POLICY IF EXISTS "Admins can insert edit history" ON post_edit_history;

-- Drop the existing check constraint
ALTER TABLE users DROP CONSTRAINT IF EXISTS users_is_admin_check;

-- Drop the default before changing type
ALTER TABLE users ALTER COLUMN is_admin DROP DEFAULT;

-- Change the column type from integer to boolean
ALTER TABLE users ALTER COLUMN is_admin TYPE boolean USING (is_admin = 1);

-- Set default to false
ALTER TABLE users ALTER COLUMN is_admin SET DEFAULT false;

-- Recreate RLS policies for posts with boolean checks
CREATE POLICY "Admins can insert posts"
  ON posts FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (SELECT 1 FROM users WHERE users.id = auth.uid() AND users.is_admin = true)
  );

CREATE POLICY "Admins can update posts"
  ON posts FOR UPDATE
  TO authenticated
  USING (
    EXISTS (SELECT 1 FROM users WHERE users.id = auth.uid() AND users.is_admin = true)
  )
  WITH CHECK (
    EXISTS (SELECT 1 FROM users WHERE users.id = auth.uid() AND users.is_admin = true)
  );

CREATE POLICY "Admins can delete posts"
  ON posts FOR DELETE
  TO authenticated
  USING (
    EXISTS (SELECT 1 FROM users WHERE users.id = auth.uid() AND users.is_admin = true)
  );

-- Recreate RLS policies for crawl_sites with boolean checks
CREATE POLICY "Admins can view crawl sites"
  ON crawl_sites FOR SELECT
  TO authenticated
  USING (
    EXISTS (SELECT 1 FROM users WHERE users.id = auth.uid() AND users.is_admin = true)
  );

CREATE POLICY "Admins can insert crawl sites"
  ON crawl_sites FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (SELECT 1 FROM users WHERE users.id = auth.uid() AND users.is_admin = true)
  );

CREATE POLICY "Admins can update crawl sites"
  ON crawl_sites FOR UPDATE
  TO authenticated
  USING (
    EXISTS (SELECT 1 FROM users WHERE users.id = auth.uid() AND users.is_admin = true)
  )
  WITH CHECK (
    EXISTS (SELECT 1 FROM users WHERE users.id = auth.uid() AND users.is_admin = true)
  );

CREATE POLICY "Admins can delete crawl sites"
  ON crawl_sites FOR DELETE
  TO authenticated
  USING (
    EXISTS (SELECT 1 FROM users WHERE users.id = auth.uid() AND users.is_admin = true)
  );

-- Recreate RLS policy for admins table with boolean checks
CREATE POLICY "Admins can view all admins"
  ON admins FOR SELECT
  TO authenticated
  USING (
    EXISTS (SELECT 1 FROM users WHERE users.id = auth.uid() AND users.is_admin = true)
  );

-- Recreate RLS policies for post_edit_history with boolean checks
CREATE POLICY "Admins can view edit history"
  ON post_edit_history FOR SELECT
  TO authenticated
  USING (
    EXISTS (SELECT 1 FROM users WHERE users.id = auth.uid() AND users.is_admin = true)
  );

CREATE POLICY "Admins can insert edit history"
  ON post_edit_history FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (SELECT 1 FROM users WHERE users.id = auth.uid() AND users.is_admin = true)
  );