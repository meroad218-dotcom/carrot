import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// 임시로 더미 클라이언트 생성 (DB 설정 전까지)
let supabase: any;

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn("Supabase environment variables not found. Using mock client.");
  // 더미 클라이언트 생성
  supabase = {
    auth: {
      getSession: () => Promise.resolve({ data: { session: null } }),
      onAuthStateChange: () => ({
        data: { subscription: { unsubscribe: () => {} } },
      }),
      signUp: () => Promise.resolve({ data: { user: null }, error: null }),
      signInWithPassword: () =>
        Promise.resolve({ data: { user: null }, error: null }),
      signOut: () => Promise.resolve({ error: null }),
    },
    from: () => ({
      select: () => ({ eq: () => ({ data: [], error: null }) }),
      insert: () => ({ data: [], error: null }),
      update: () => ({ eq: () => ({ data: [], error: null }) }),
      delete: () => ({ eq: () => ({ data: [], error: null }) }),
    }),
    rpc: () => Promise.resolve({ data: null, error: null }),
    storage: {
      from: () => ({
        upload: () => Promise.resolve({ data: null, error: null }),
        getPublicUrl: () => ({ data: { publicUrl: "" } }),
      }),
    },
  };
} else {
  supabase = createClient(supabaseUrl, supabaseAnonKey);
}

export { supabase };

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
  category: "news" | "event";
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
