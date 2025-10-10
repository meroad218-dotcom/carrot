/*
  # Allow user insertion during signup

  1. Changes
    - Drop existing INSERT policy
    - Create new INSERT policy that allows anon role during signup
    - This allows users to insert their profile even before email confirmation
  
  2. Security
    - Users can only insert their own profile (auth.uid() = id)
    - The auth.uid() is available immediately after signUp, even without email confirmation
*/

DROP POLICY IF EXISTS "Users can insert own profile" ON users;

CREATE POLICY "Users can insert own profile"
  ON users
  FOR INSERT
  TO authenticated, anon
  WITH CHECK (auth.uid() = id);
