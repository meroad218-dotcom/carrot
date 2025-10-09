import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase, Post, Bookmark } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { MapPin, Clock, Bookmark as BookmarkIcon, ArrowLeft, ExternalLink } from 'lucide-react';

export function PostDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [post, setPost] = useState<Post | null>(null);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      loadPost();
      checkBookmark();
      incrementViewCount();
    }
  }, [id, user]);

  const loadPost = async () => {
    try {
      const { data, error } = await supabase
        .from('posts')
        .select('*')
        .eq('id', id)
        .eq('is_active', true)
        .maybeSingle();

      if (error) throw error;
      setPost(data);
    } catch (error) {
      console.error('Error loading post:', error);
    } finally {
      setLoading(false);
    }
  };

  const checkBookmark = async () => {
    if (!user || !id) return;

    try {
      const { data } = await supabase
        .from('bookmarks')
        .select('*')
        .eq('user_id', user.id)
        .eq('post_id', id)
        .maybeSingle();

      setIsBookmarked(!!data);
    } catch (error) {
      console.error('Error checking bookmark:', error);
    }
  };

  const incrementViewCount = async () => {
    if (!id) return;

    try {
      await supabase.rpc('increment_view_count', { post_id: id });
    } catch (error) {
      console.error('Error incrementing view count:', error);
    }
  };

  const toggleBookmark = async () => {
    if (!user || !id) return;

    try {
      if (isBookmarked) {
        await supabase
          .from('bookmarks')
          .delete()
          .eq('user_id', user.id)
          .eq('post_id', id);
        setIsBookmarked(false);
      } else {
        await supabase
          .from('bookmarks')
          .insert({ user_id: user.id, post_id: id });
        setIsBookmarked(true);
      }
    } catch (error) {
      console.error('Error toggling bookmark:', error);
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

  if (!post) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="text-center py-12 bg-white rounded-xl border border-gray-200">
          <p className="text-gray-600 mb-4">게시글을 찾을 수 없습니다</p>
          <button
            onClick={() => navigate('/posts')}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
          >
            목록으로 돌아가기
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6"
      >
        <ArrowLeft className="w-5 h-5" />
        뒤로가기
      </button>

      <article className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="p-8">
          <div className="flex items-start justify-between gap-4 mb-6">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-3">
                <span
                  className={`px-3 py-1 rounded-full text-sm font-medium ${
                    post.category === 'event'
                      ? 'bg-green-100 text-green-700'
                      : 'bg-blue-100 text-blue-700'
                  }`}
                >
                  {post.category === 'event' ? '행사' : '소식'}
                </span>
                <div className="flex items-center gap-2 text-sm text-gray-500">
                  <MapPin className="w-4 h-4" />
                  {post.region}
                </div>
              </div>
              <h1 className="text-3xl font-bold text-gray-900 mb-4">{post.title}</h1>
              <div className="flex items-center gap-4 text-sm text-gray-500">
                <div className="flex items-center gap-1">
                  <Clock className="w-4 h-4" />
                  {new Date(post.created_at).toLocaleDateString('ko-KR', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  })}
                </div>
                <div>조회 {post.view_count}</div>
              </div>
            </div>
            {user && (
              <button
                onClick={toggleBookmark}
                className={`p-3 rounded-lg transition ${
                  isBookmarked
                    ? 'bg-yellow-100 text-yellow-600 hover:bg-yellow-200'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
                title={isBookmarked ? '북마크 제거' : '북마크 추가'}
              >
                <BookmarkIcon className={`w-6 h-6 ${isBookmarked ? 'fill-current' : ''}`} />
              </button>
            )}
          </div>

          <div className="prose max-w-none mb-8">
            <div className="text-gray-700 leading-relaxed whitespace-pre-wrap">{post.content}</div>
          </div>

          {post.source_url && (
            <div className="border-t border-gray-200 pt-6">
              <div className="flex items-start gap-3 p-4 bg-gray-50 rounded-lg">
                <ExternalLink className="w-5 h-5 text-gray-600 flex-shrink-0 mt-0.5" />
                <div className="flex-1 min-w-0">
                  <div className="text-sm text-gray-600 mb-1">출처</div>
                  <a
                    href={post.source_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:text-blue-700 font-medium break-all"
                  >
                    {post.source_name || post.source_url}
                  </a>
                </div>
              </div>
            </div>
          )}

          {post.original_author && (
            <div className="border-t border-gray-200 pt-6 mt-6">
              <div className="text-sm text-gray-600">
                작성자: <span className="font-medium text-gray-900">{post.original_author}</span>
              </div>
            </div>
          )}
        </div>
      </article>
    </div>
  );
}
