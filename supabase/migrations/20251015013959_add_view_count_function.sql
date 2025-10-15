/*
  # Add View Count Increment Function
  
  ## Overview
  This migration creates a function to safely increment post view counts.
  
  ## Changes
  1. New Function
    - `increment_view_count(post_id uuid)` - Safely increments view count for a post
  
  ## Security
  - Function is accessible to authenticated users
  - Uses SECURITY DEFINER to bypass RLS for update operation
*/

CREATE OR REPLACE FUNCTION increment_view_count(post_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  UPDATE posts
  SET view_count = view_count + 1
  WHERE id = post_id;
END;
$$;
