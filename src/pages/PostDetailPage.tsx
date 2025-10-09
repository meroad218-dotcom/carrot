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
      if (id?.startsWith('sample-')) {
        const samplePosts: Record<string, Post> = {
          'sample-1': {
            id: 'sample-1',
            title: '서울 벚꽃 축제 개최 안내',
            content: `올해도 어김없이 봄을 맞아 서울 곳곳에서 벚꽃 축제가 열립니다.

주요 명소:
• 여의도 윤중로 - 벚꽃 터널과 야경
• 석촌호수 - 잠실 타워와 함께하는 벚꽃 풍경
• 남산 순환로 - 서울 시내를 조망하며 즐기는 벚꽃길
• 경의선 숲길 - 도심 속 벚꽃 산책로

각 명소에서는 벚꽃 시즌 동안 다양한 공연과 체험 행사가 준비되어 있습니다.
가족, 친구, 연인과 함께 아름다운 봄을 만끽해보세요!

일정: 4월 초부터 중순까지 (개화 시기에 따라 변동)
입장료: 무료
문의: 서울시 관광과 02-2133-2222`,
            category: 'event',
            region: '서울',
            image_url: 'https://images.pexels.com/photos/2486168/pexels-photo-2486168.jpeg?auto=compress&cs=tinysrgb&w=1200',
            view_count: 1234,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
            is_active: true,
            author_id: 'sample',
            source_url: 'https://www.seoul.go.kr',
            source_name: '서울시청',
            original_author: '서울시 관광과',
          },
          'sample-2': {
            id: 'sample-2',
            title: '부산 불꽃축제 일정 공지',
            content: `광안리 해수욕장에서 열리는 부산 불꽃축제가 10월에 개최됩니다.

축제 하이라이트:
• 화려한 불꽃쇼 - 약 80,000발의 불꽃이 밤하늘을 수놓습니다
• 해상 레이저쇼 - 광안대교를 배경으로 펼쳐지는 레이저 공연
• K-POP 콘서트 - 유명 가수들의 특별 공연
• 푸드 페스티벌 - 부산의 다양한 먹거리 체험

전국에서 가장 큰 규모의 불꽃축제로, 매년 100만 명 이상의 관람객이 찾는 대표 축제입니다.

일정: 10월 중순 (정확한 날짜는 추후 공지)
장소: 광안리 해수욕장 일대
문의: 부산시 문화관광과 051-888-5000`,
            category: 'event',
            region: '부산',
            image_url: 'https://images.pexels.com/photos/949592/pexels-photo-949592.jpeg?auto=compress&cs=tinysrgb&w=1200',
            view_count: 987,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
            is_active: true,
            author_id: 'sample',
            source_url: 'https://www.busan.go.kr',
            source_name: '부산시청',
            original_author: '부산시 문화관광과',
          },
          'sample-3': {
            id: 'sample-3',
            title: '제주 유채꽃 축제 안내',
            content: `제주 전역에서 유채꽃이 만개했습니다. 노란 유채꽃 물결을 배경으로 봄의 정취를 느껴보세요.

추천 유채꽃 명소:
• 가시리 유채꽃 단지 - 제주에서 가장 넓은 유채꽃밭
• 섭지코지 - 바다와 유채꽃의 조화
• 산방산 유채꽃밭 - 산과 들판의 아름다운 풍경
• 성산일출봉 주변 - 일출과 유채꽃을 함께 감상

기간 중에는 유채꽃 사진 콘테스트, 전통 먹거리 장터, 농산물 직거래 장터 등 다양한 이벤트가 진행됩니다.

기간: 3월 말부터 4월 말까지
입장료: 무료
주차: 주요 명소마다 주차장 운영
문의: 제주관광공사 064-740-6000`,
            category: 'event',
            region: '제주',
            view_count: 756,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
            is_active: true,
            author_id: 'sample',
            source_url: 'https://www.visitjeju.net',
            source_name: '제주관광공사',
            original_author: '제주관광공사',
          },
        };

        const samplePost = samplePosts[id];
        if (samplePost) {
          setPost(samplePost);
        } else {
          setPost(null);
        }
        setLoading(false);
        return;
      }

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
    if (!id || id.startsWith('sample-')) return;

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
        {post.image_url && (
          <div className="w-full aspect-video overflow-hidden bg-gray-100">
            <img
              src={post.image_url}
              alt={post.title}
              className="w-full h-full object-cover"
            />
          </div>
        )}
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
