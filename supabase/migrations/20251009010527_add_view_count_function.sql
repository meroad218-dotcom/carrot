/*
  # Add view count increment function
  
  This migration adds a database function to safely increment post view counts.
  
  ## Changes
  - Creates `increment_view_count` function that updates view_count atomically
*/

CREATE OR REPLACE FUNCTION increment_view_count(post_id uuid)
RETURNS void AS $$
BEGIN
  UPDATE posts
  SET view_count = view_count + 1
  WHERE id = post_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;