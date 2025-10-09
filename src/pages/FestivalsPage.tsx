import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { supabase, Post } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { MapPin, Clock, Filter } from 'lucide-react';

export function FestivalsPage() {
  const { profile } = useAuth();
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState<'recent' | 'popular'>('recent');

  useEffect(() => {
    loadPosts();
  }, [sortBy, profile]);

  const loadPosts = async () => {
    setLoading(true);
    try {
      const region = profile?.region || '';

      if (!region) {
        const samplePosts: Post[] = [
          {
            id: 'sample-1',
            title: '서울 벚꽃 축제 개최 안내',
            content: '올해도 어김없이 봄을 맞아 서울 곳곳에서 벚꽃 축제가 열립니다. 여의도, 석촌호수 등 주요 명소에서 다채로운 행사가 준비되어 있습니다.',
            category: 'event',
            region: '서울',
            image_url: 'https://images.pexels.com/photos/2486168/pexels-photo-2486168.jpeg?auto=compress&cs=tinysrgb&w=800',
            view_count: 1234,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
            is_active: true,
            author_id: 'sample',
          },
          {
            id: 'sample-2',
            title: '부산 불꽃축제 일정 공지',
            content: '광안리 해수욕장에서 열리는 불꽃축제가 10월에 개최됩니다. 화려한 불꽃쇼와 함께 다양한 공연이 펼쳐질 예정입니다.',
            category: 'event',
            region: '부산',
            image_url: 'https://images.pexels.com/photos/949592/pexels-photo-949592.jpeg?auto=compress&cs=tinysrgb&w=800',
            view_count: 987,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
            is_active: true,
            author_id: 'sample',
          },
          {
            id: 'sample-3',
            title: '제주 유채꽃 축제 안내',
            content: '제주 전역에서 유채꽃이 만개했습니다. 노란 유채꽃 물결을 배경으로 봄의 정취를 느껴보세요.',
            category: 'event',
            region: '제주',
            view_count: 756,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
            is_active: true,
            author_id: 'sample',
          },
        ];
        setPosts(samplePosts);
        setLoading(false);
        return;
      }

      let query = supabase
        .from('posts')
        .select('*')
        .eq('is_active', true)
        .eq('region', region)
        .eq('category', 'event');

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
            <span className="px-3 py-1 rounded-full text-xs font-medium flex-shrink-0 bg-green-100 text-green-700">
              축제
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
        <h1 className="text-3xl font-bold text-gray-900 mb-2">지역 축제</h1>
        <p className="text-gray-600">
          {profile?.region || '전국'} 지역의 다양한 축제와 행사를 확인하세요
        </p>
      </div>

      <div className="bg-white border border-gray-200 rounded-xl p-4 mb-6 flex flex-wrap items-center gap-4">
        <div className="flex items-center gap-2">
          <Filter className="w-5 h-5 text-gray-600" />
          <span className="font-medium text-gray-700">정렬</span>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'recent' | 'popular')}
            className="px-3 py-1.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
          >
            <option value="recent">최신순</option>
            <option value="popular">인기순</option>
          </select>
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
          <p className="text-gray-600">등록된 축제가 없습니다</p>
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
