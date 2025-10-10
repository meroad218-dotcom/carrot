import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { supabase, Post } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { Bookmark, MapPin, Clock, Trash2 } from 'lucide-react';

export function BookmarksPage() {
  const { user } = useAuth();
  const [bookmarkedPosts, setBookmarkedPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      loadBookmarks();
    }
  }, [user]);

  const loadBookmarks = async () => {
    if (!user) return;

    try {
      const { data: bookmarks, error: bookmarksError } = await supabase
        .from('bookmarks')
        .select('post_id')
        .eq('user_id', user.id);

      if (bookmarksError) throw bookmarksError;

      if (bookmarks && bookmarks.length > 0) {
        const postIds = bookmarks.map((b) => b.post_id);
        const { data: posts, error: postsError } = await supabase
          .from('posts')
          .select('*')
          .in('id', postIds)
          .eq('is_active', true)
          .order('created_at', { ascending: false });

        if (postsError) throw postsError;
        setBookmarkedPosts(posts || []);
      } else {
        setBookmarkedPosts([]);
      }
    } catch (error) {
      console.error('Error loading bookmarks:', error);
    } finally {
      setLoading(false);
    }
  };

  const removeBookmark = async (postId: string) => {
    if (!user) return;

    try {
      await supabase
        .from('bookmarks')
        .delete()
        .eq('user_id', user.id)
        .eq('post_id', postId);

      setBookmarkedPosts(bookmarkedPosts.filter((post) => post.id !== postId));
    } catch (error) {
      console.error('Error removing bookmark:', error);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">로딩 중...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <Bookmark className="w-8 h-8 text-blue-600" />
          <h1 className="text-3xl font-bold text-gray-900">내 북마크</h1>
        </div>
        <p className="text-gray-600">저장한 공지사항을 확인하세요</p>
      </div>

      {bookmarkedPosts.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-xl border border-gray-200">
          <Bookmark className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-600 mb-4">아직 북마크한 게시글이 없습니다</p>
          <Link
            to="/posts"
            className="inline-block px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
          >
            공지사항 둘러보기
          </Link>
        </div>
      ) : (
        <div className="grid gap-4">
          {bookmarkedPosts.map((post) => (
            <div
              key={post.id}
              className="bg-white border border-gray-200 rounded-xl p-5 hover:shadow-md transition"
            >
              <div className="flex items-start gap-4">
                <Link to={`/posts/${post.id}`} className="flex-1 min-w-0">
                  <div className="flex gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-3 mb-3">
                        <h3 className="font-semibold text-lg text-gray-900 line-clamp-2 flex-1">
                          {post.title}
                        </h3>
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-medium flex-shrink-0 ${
                            post.category === 'event'
                              ? 'bg-green-100 text-green-700'
                              : 'bg-blue-100 text-blue-700'
                          }`}
                        >
                          {post.category === 'event' ? '행사' : '소식'}
                        </span>
                      </div>
                      <p className="text-gray-600 line-clamp-2 mb-4">{post.content}</p>
                      <div className="flex items-center gap-4 text-sm text-gray-500">
                        <div className="flex items-center gap-1">
                          <MapPin className="w-4 h-4" />
                          {post.region}
                        </div>
                        <div className="flex items-center gap-1">
                          <Clock className="w-4 h-4" />
                          {new Date(post.created_at).toLocaleDateString('ko-KR')}
                        </div>
                      </div>
                    </div>
                    {post.image_url && (
                      <div className="w-32 h-32 flex-shrink-0 rounded-lg overflow-hidden bg-gray-100">
                        <img
                          src={post.image_url}
                          alt={post.title}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}
                  </div>
                </Link>
                <button
                  onClick={() => removeBookmark(post.id)}
                  className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition flex-shrink-0"
                  title="북마크 제거"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
