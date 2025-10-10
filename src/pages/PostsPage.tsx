import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { supabase, Post } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { MapPin, Clock, Filter } from 'lucide-react';

export function PostsPage() {
  const [searchParams] = useSearchParams();
  const { profile } = useAuth();
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState<'recent' | 'popular'>(
    (searchParams.get('sort') as 'recent' | 'popular') || 'recent'
  );
  const [filterCategory, setFilterCategory] = useState<'all' | 'news' | 'event'>('all');

  useEffect(() => {
    loadPosts();
  }, [sortBy, filterCategory, profile]);

  const loadPosts = async () => {
    setLoading(true);
    try {
      let query = supabase
        .from('posts')
        .select('*')
        .eq('is_active', true)
        .eq('region', profile?.region || '');

      if (filterCategory !== 'all') {
        query = query.eq('category', filterCategory);
      }

      if (sortBy === 'popular') {
        query = query.order('view_count', { ascending: false });
      } else {
        query = query.order('created_at', { ascending: false });
      }

      const { data, error } = await query.limit(20);

      if (error) throw error;
      setPosts(data || []);
    } catch (error) {
      console.error('Error loading posts:', error);
    } finally {
      setLoading(false);
    }
  };

  const PostCard = ({ post }: { post: Post }) => (
    <Link
      to={`/posts/${post.id}`}
      className="block bg-white border border-gray-200 rounded-xl p-5 hover:shadow-md transition"
    >
      <div className="flex gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-3 mb-3">
            <h3 className="font-semibold text-lg text-gray-900 line-clamp-2 flex-1">{post.title}</h3>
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
            <div className="ml-auto text-gray-400">조회 {post.view_count}</div>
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
  );

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">공지사항</h1>
        <p className="text-gray-600">
          {profile?.region || '지역'} 지역의 소식과 행사를 확인하세요
        </p>
      </div>

      <div className="bg-white border border-gray-200 rounded-xl p-4 mb-6 flex flex-wrap items-center gap-4">
        <div className="flex items-center gap-2">
          <Filter className="w-5 h-5 text-gray-600" />
          <span className="font-medium text-gray-700">필터</span>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-600">정렬:</span>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'recent' | 'popular')}
            className="px-3 py-1.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
          >
            <option value="recent">최신순</option>
            <option value="popular">인기순</option>
          </select>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-600">카테고리:</span>
          <div className="flex gap-2">
            <button
              onClick={() => setFilterCategory('all')}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition ${
                filterCategory === 'all'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              전체
            </button>
            <button
              onClick={() => setFilterCategory('news')}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition ${
                filterCategory === 'news'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              소식
            </button>
            <button
              onClick={() => setFilterCategory('event')}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition ${
                filterCategory === 'event'
                  ? 'bg-green-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              행사
            </button>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-gray-600">로딩 중...</p>
          </div>
        </div>
      ) : posts.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-xl border border-gray-200">
          <p className="text-gray-600">해당하는 공지사항이 없습니다</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {posts.map((post) => (
            <PostCard key={post.id} post={post} />
          ))}
        </div>
      )}
    </div>
  );
}
