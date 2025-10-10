import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export interface UserProfile {
  id: string;
  nickname: string;
  profile_image_url?: string;
  profile_description?: string;
  region: string;
  email_notifications_enabled: boolean;
  is_admin: boolean;
  created_at: string;
  updated_at: string;
}

export interface Post {
  id: string;
  title: string;
  content: string;
  category: 'news' | 'event';
  region: string;
  image_url?: string;
  source_url?: string;
  source_name?: string;
  view_count: number;
  is_active: boolean;
  original_author?: string;
  created_by?: string;
  author_id?: string;
  created_at: string;
  updated_at: string;
}

export interface Bookmark {
  id: string;
  user_id: string;
  post_id: string;
  created_at: string;
}

export interface Keyword {
  id: string;
  user_id: string;
  keyword: string;
  created_at: string;
}

export interface Notification {
  id: string;
  user_id: string;
  post_id: string;
  keyword: string;
  is_read: boolean;
  created_at: string;
}
