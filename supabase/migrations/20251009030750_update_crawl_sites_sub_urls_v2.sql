/*
  # Update crawl_sites table to support named sub URLs

  1. Changes
    - Change `sub_urls` column type from text[] to jsonb to store objects with name and url
    - This allows each sub URL to have a descriptive name/label
    
  2. Data Structure
    - New format: [{"name": "페이지 이름", "url": "https://example.com/page1"}, ...]
    - Old format (text[]): ["https://example.com/page1", ...]
*/

DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'crawl_sites' 
    AND column_name = 'sub_urls' 
    AND data_type = 'ARRAY'
  ) THEN
    ALTER TABLE crawl_sites ALTER COLUMN sub_urls TYPE jsonb USING '[]'::jsonb;
  END IF;
END $$;
