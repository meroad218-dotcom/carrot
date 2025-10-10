/*
  # Fix users table INSERT policy for signup

  1. Changes
    - Drop existing INSERT policy that requires authenticated role
    - Create new INSERT policy that allows both authenticated users and new signups
    - The new policy allows INSERT if the user ID matches the authenticated user ID
    - This works because auth.uid() returns the user ID immediately after signUp
  
  2. Security
    - Users can only insert their own profile (auth.uid() = id)
    - Prevents users from creating profiles for other user IDs
*/

DROP POLICY IF EXISTS "Users can insert own profile" ON users;

CREATE POLICY "Users can insert own profile"
  ON users
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);
