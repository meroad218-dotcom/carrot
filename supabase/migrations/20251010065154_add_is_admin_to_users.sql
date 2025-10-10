/*
  # Add is_admin column to users table

  1. Changes
    - Add `is_admin` boolean column to users table with default false
    - Update admin account to have is_admin = true
  
  2. Notes
    - This allows checking admin status directly from the users table
    - Existing users will default to non-admin (false)
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'users' AND column_name = 'is_admin'
  ) THEN
    ALTER TABLE users ADD COLUMN is_admin boolean DEFAULT false NOT NULL;
  END IF;
END $$;

UPDATE users SET is_admin = true WHERE id = 'fee6ff1b-de40-4a8a-bdbf-a2d84dbe85be';
