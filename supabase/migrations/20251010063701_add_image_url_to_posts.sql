/*
  # Add image_url column to posts table

  1. Changes
    - Add `image_url` column to `posts` table
      - Type: text (nullable)
      - Description: URL of the post's featured image
    
  2. Notes
    - This column is optional and allows posts to have an associated image
    - Existing posts will have NULL value for this column
*/

-- Add image_url column to posts table
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'posts' AND column_name = 'image_url'
  ) THEN
    ALTER TABLE posts ADD COLUMN image_url text;
  END IF;
END $$;
