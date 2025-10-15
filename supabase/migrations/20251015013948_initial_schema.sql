/*
  # Initial Database Schema for Regional News/Events Service
  
  ## Overview
  This migration sets up the complete database schema for a regional news and events aggregation platform.
  
  ## New Tables
  
  ### 1. users (extends auth.users)
  - `id` (uuid, primary key) - References auth.users
  - `nickname` (text, unique) - User nickname (max 8 chars, no special chars)
  - `profile_image_url` (text, nullable) - Profile picture URL
  - `profile_description` (text, nullable) - User bio
  - `region` (text) - User's primary region of interest
  - `email_notifications_enabled` (boolean) - Email notification preference
  - `is_admin` (boolean) - Admin status flag
  - `created_at` (timestamptz) - Account creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp
  
  ### 2. posts
  - `id` (uuid, primary key) - Unique post identifier
  - `title` (text) - Post title
  - `content` (text) - Post content/description
  - `category` (text) - 'news' or 'event'
  - `region` (text) - Geographic region
  - `source_url` (text, nullable) - Original source URL
  - `source_name` (text, nullable) - Source website name
  - `image_url` (text, nullable) - Post image URL
  - `view_count` (integer) - Number of views
  - `is_active` (boolean) - Visibility toggle for admin
  - `original_author` (text, nullable) - Original post author
  - `created_by` (uuid, nullable) - Admin user who added post
  - `created_at` (timestamptz) - Post creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp
  
  ### 3. bookmarks
  - `id` (uuid, primary key) - Unique bookmark identifier
  - `user_id` (uuid) - References users
  - `post_id` (uuid) - References posts
  - `created_at` (timestamptz) - Bookmark creation timestamp
  
  ### 4. keywords
  - `id` (uuid, primary key) - Unique keyword identifier
  - `user_id` (uuid) - References users
  - `keyword` (text) - Alert keyword (max 10 per user)
  - `created_at` (timestamptz) - Keyword creation timestamp
  
  ### 5. notifications
  - `id` (uuid, primary key) - Unique notification identifier
  - `user_id` (uuid) - References users
  - `post_id` (uuid) - References posts
  - `keyword` (text) - Matched keyword
  - `is_read` (boolean) - Read status
  - `created_at` (timestamptz) - Notification creation timestamp
  
  ### 6. crawl_sites
  - `id` (uuid, primary key) - Unique site identifier
  - `site_name` (text) - Website name
  - `site_url` (text) - Main domain URL
  - `site_description` (text, nullable) - Site description
  - `sub_urls` (jsonb, nullable) - Array of specific pages to crawl with labels
  - `crawl_policy` (jsonb, nullable) - Crawling configuration
  - `is_active` (boolean) - Enable/disable crawling
  - `created_at` (timestamptz) - Site addition timestamp
  - `updated_at` (timestamptz) - Last update timestamp
  
  ### 7. post_edit_history
  - `id` (uuid, primary key) - Unique history record identifier
  - `post_id` (uuid) - References posts
  - `edited_by` (uuid) - Admin who made the edit
  - `changes` (jsonb) - JSON object with changed fields
  - `created_at` (timestamptz) - Edit timestamp
  
  ## Security
  - Row Level Security (RLS) enabled on all tables
  - Policies restrict access based on user authentication and ownership
  - Admin-only access for crawl_sites and post management
  - Users can only access their own bookmarks, keywords, and notifications
*/

-- Create users profile table
CREATE TABLE IF NOT EXISTS users (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  nickname text UNIQUE NOT NULL,
  profile_image_url text,
  profile_description text,
  region text NOT NULL,
  email_notifications_enabled boolean DEFAULT false,
  is_admin boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create posts table
CREATE TABLE IF NOT EXISTS posts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  content text NOT NULL,
  category text NOT NULL CHECK (category IN ('news', 'event')),
  region text NOT NULL,
  source_url text,
  source_name text,
  image_url text,
  view_count integer DEFAULT 0,
  is_active boolean DEFAULT true,
  original_author text,
  created_by uuid REFERENCES auth.users(id),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create bookmarks table
CREATE TABLE IF NOT EXISTS bookmarks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  post_id uuid NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
  created_at timestamptz DEFAULT now(),
  UNIQUE(user_id, post_id)
);

-- Create keywords table
CREATE TABLE IF NOT EXISTS keywords (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  keyword text NOT NULL,
  created_at timestamptz DEFAULT now(),
  UNIQUE(user_id, keyword)
);

-- Create notifications table
CREATE TABLE IF NOT EXISTS notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  post_id uuid NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
  keyword text NOT NULL,
  is_read boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

-- Create crawl_sites table
CREATE TABLE IF NOT EXISTS crawl_sites (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  site_name text NOT NULL,
  site_url text NOT NULL UNIQUE,
  site_description text,
  sub_urls jsonb,
  crawl_policy jsonb,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create post_edit_history table
CREATE TABLE IF NOT EXISTS post_edit_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id uuid NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
  edited_by uuid NOT NULL REFERENCES users(id),
  changes jsonb NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_posts_region ON posts(region);
CREATE INDEX IF NOT EXISTS idx_posts_category ON posts(category);
CREATE INDEX IF NOT EXISTS idx_posts_created_at ON posts(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_posts_view_count ON posts(view_count DESC);
CREATE INDEX IF NOT EXISTS idx_bookmarks_user_id ON bookmarks(user_id);
CREATE INDEX IF NOT EXISTS idx_keywords_user_id ON keywords(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_is_read ON notifications(is_read);

-- Enable Row Level Security
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookmarks ENABLE ROW LEVEL SECURITY;
ALTER TABLE keywords ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE crawl_sites ENABLE ROW LEVEL SECURITY;
ALTER TABLE post_edit_history ENABLE ROW LEVEL SECURITY;

-- RLS Policies for users table
CREATE POLICY "Users can view own profile"
  ON users FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON users FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON users FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Allow anon users to insert during signup"
  ON users FOR INSERT
  TO anon
  WITH CHECK (true);

CREATE POLICY "Users can delete own profile"
  ON users FOR DELETE
  TO authenticated
  USING (auth.uid() = id);

-- RLS Policies for posts table
CREATE POLICY "Anyone can view active posts"
  ON posts FOR SELECT
  TO authenticated
  USING (is_active = true);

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

-- RLS Policies for bookmarks table
CREATE POLICY "Users can view own bookmarks"
  ON bookmarks FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create own bookmarks"
  ON bookmarks FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own bookmarks"
  ON bookmarks FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- RLS Policies for keywords table
CREATE POLICY "Users can view own keywords"
  ON keywords FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create own keywords"
  ON keywords FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own keywords"
  ON keywords FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own keywords"
  ON keywords FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- RLS Policies for notifications table
CREATE POLICY "Users can view own notifications"
  ON notifications FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can update own notifications"
  ON notifications FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- RLS Policies for crawl_sites table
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

-- RLS Policies for post_edit_history table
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

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Triggers for updated_at
CREATE TRIGGER update_users_updated_at
  BEFORE UPDATE ON users
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_posts_updated_at
  BEFORE UPDATE ON posts
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_crawl_sites_updated_at
  BEFORE UPDATE ON crawl_sites
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Create storage bucket for profile images
INSERT INTO storage.buckets (id, name, public)
VALUES ('profile-images', 'profile-images', true)
ON CONFLICT (id) DO NOTHING;

-- Storage policies for profile images
CREATE POLICY "Anyone can view profile images"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'profile-images');

CREATE POLICY "Authenticated users can upload profile images"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'profile-images');

CREATE POLICY "Users can update own profile images"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (bucket_id = 'profile-images' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users can delete own profile images"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (bucket_id = 'profile-images' AND auth.uid()::text = (storage.foldername(name))[1]);
