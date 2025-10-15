import React, { useState } from "react";
import { Link } from "react-router-dom";
import { supabase, Post } from "../lib/supabase";
import { useAuth } from "../contexts/AuthContext";
import { Search, MapPin, Clock } from "lucide-react";

export function SearchPage() {
  const { profile } = useAuth();
  const [query, setQuery] = useState("");
  const [searchResults, setSearchResults] = useState<{
    news: Post[];
    events: Post[];
  }>({ news: [], events: [] });
  const [loading, setLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    setLoading(true);
    setHasSearched(true);

    try {
      // 임시 샘플 데이터 사용
      const samplePosts: Post[] = [
        {
          id: "sample-1",
          title: "서울 벚꽃 축제 개최 안내",
          content:
            "올해도 어김없이 봄을 맞아 서울 곳곳에서 벚꽃 축제가 열립니다. 여의도, 석촌호수 등 주요 명소에서 다채로운 행사가 준비되어 있습니다.",
          category: "event",
          region: "서울",
          image_url:
            "https://images.pexels.com/photos/2486168/pexels-photo-2486168.jpeg?auto=compress&cs=tinysrgb&w=800",
          view_count: 1234,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          is_active: true,
          author_id: "sample",
        },
        {
          id: "sample-2",
          title: "부산 불꽃축제 일정 공지",
          content:
            "광안리 해수욕장에서 열리는 불꽃축제가 10월에 개최됩니다. 화려한 불꽃쇼와 함께 다양한 공연이 펼쳐질 예정입니다.",
          category: "event",
          region: "부산",
          image_url:
            "https://images.pexels.com/photos/949592/pexels-photo-949592.jpeg?auto=compress&cs=tinysrgb&w=800",
          view_count: 987,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          is_active: true,
          author_id: "sample",
        },
        {
          id: "sample-3",
          title: "제주 유채꽃 축제 안내",
          content:
            "제주 전역에서 유채꽃이 만개했습니다. 노란 유채꽃 물결을 배경으로 봄의 정취를 느껴보세요.",
          category: "event",
          region: "제주",
          image_url:
            "https://images.pexels.com/photos/338504/pexels-photo-338504.jpeg?auto=compress&cs=tinysrgb&w=800",
          view_count: 756,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          is_active: true,
          author_id: "sample",
        },
        {
          id: "sample-4",
          title: "서울시 도로 보수 공사 안내",
          content:
            "강남대로 일대 도로 보수 공사가 진행됩니다. 교통 혼잡이 예상되오니 우회 도로를 이용해 주시기 바랍니다.",
          category: "news",
          region: "서울",
          image_url:
            "https://images.pexels.com/photos/1051838/pexels-photo-1051838.jpeg?auto=compress&cs=tinysrgb&w=800",
          view_count: 542,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          is_active: true,
          author_id: "sample",
        },
        {
          id: "sample-5",
          title: "부산시 재활용 수거 일정 변경",
          content:
            "설 연휴 기간 동안 재활용 쓰레기 수거 일정이 변경됩니다. 자세한 내용은 구청 홈페이지를 확인해 주세요.",
          category: "news",
          region: "부산",
          view_count: 389,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          is_active: true,
          author_id: "sample",
        },
        {
          id: "sample-6",
          title: "제주 관광지 입장료 조정 안내",
          content:
            "제주도 주요 관광지 입장료가 조정됩니다. 변경된 요금은 다음 달부터 적용됩니다.",
          category: "news",
          region: "제주",
          image_url:
            "https://images.pexels.com/photos/338504/pexels-photo-338504.jpeg?auto=compress&cs=tinysrgb&w=800",
          view_count: 276,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          is_active: true,
          author_id: "sample",
        },
      ];

      // 간단한 검색 필터링 (제목과 내용에서 검색어 포함 여부 확인)
      const filteredPosts = samplePosts.filter(
        (post) =>
          post.title.toLowerCase().includes(query.toLowerCase()) ||
          post.content.toLowerCase().includes(query.toLowerCase())
      );

      const news = filteredPosts.filter((p) => p.category === "news");
      const events = filteredPosts.filter((p) => p.category === "event");

      setSearchResults({ news, events });
    } catch (err) {
      console.error("Error searching:", err);
    } finally {
      setLoading(false);
    }
  };

  const PostCard = ({ post }: { post: Post }) => (
    <Link
      to={`/posts/${post.id}`}
      className="block bg-white border border-gray-200 rounded-xl p-4 hover:shadow-md transition"
    >
      <div className="flex gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-3 mb-2">
            <h3 className="font-semibold text-gray-900 line-clamp-2 flex-1">
              {post.title}
            </h3>
            <span
              className={`px-2 py-1 rounded text-xs font-medium flex-shrink-0 ${
                post.category === "event"
                  ? "bg-green-100 text-green-700"
                  : "bg-blue-100 text-blue-700"
              }`}
            >
              {post.category === "event" ? "행사" : "소식"}
            </span>
          </div>
          <p className="text-sm text-gray-600 line-clamp-2 mb-3">
            {post.content}
          </p>
          <div className="flex items-center gap-4 text-xs text-gray-500">
            <div className="flex items-center gap-1">
              <MapPin className="w-3 h-3" />
              {post.region}
            </div>
            <div className="flex items-center gap-1">
              <Clock className="w-3 h-3" />
              {new Date(post.created_at).toLocaleDateString("ko-KR")}
            </div>
          </div>
        </div>
        {post.image_url && (
          <div className="w-24 h-24 flex-shrink-0 rounded-lg overflow-hidden bg-gray-100">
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
        <div className="flex items-center gap-3 mb-2">
          <Search className="w-8 h-8 text-blue-600" />
          <h1 className="text-3xl font-bold text-gray-900">검색</h1>
        </div>
        <p className="text-gray-600">제목이나 내용으로 공지사항을 검색하세요</p>
      </div>

      <form onSubmit={handleSearch} className="mb-8">
        <div className="flex gap-3">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="검색어를 입력하세요"
            className="flex-1 px-6 py-4 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent text-lg"
          />
          <button
            type="submit"
            disabled={loading || !query.trim()}
            className="px-8 py-4 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 font-medium"
          >
            <Search className="w-5 h-5" />
            검색
          </button>
        </div>
      </form>

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-gray-600">검색 중...</p>
          </div>
        </div>
      ) : hasSearched ? (
        <>
          {searchResults.news.length === 0 &&
          searchResults.events.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-xl border border-gray-200">
              <Search className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-600">검색 결과가 없습니다</p>
            </div>
          ) : (
            <div className="space-y-8">
              {searchResults.news.length > 0 && (
                <section>
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-2xl font-bold text-gray-900">
                      소식 ({searchResults.news.length})
                    </h2>
                  </div>
                  <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {searchResults.news.slice(0, 5).map((post) => (
                      <PostCard key={post.id} post={post} />
                    ))}
                  </div>
                  {searchResults.news.length > 5 && (
                    <div className="mt-4 text-center">
                      <Link
                        to={`/posts?category=news&search=${query}`}
                        className="text-blue-600 hover:text-blue-700 font-medium"
                      >
                        소식 더보기 →
                      </Link>
                    </div>
                  )}
                </section>
              )}

              {searchResults.events.length > 0 && (
                <section>
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-2xl font-bold text-gray-900">
                      행사 ({searchResults.events.length})
                    </h2>
                  </div>
                  <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {searchResults.events.slice(0, 5).map((post) => (
                      <PostCard key={post.id} post={post} />
                    ))}
                  </div>
                  {searchResults.events.length > 5 && (
                    <div className="mt-4 text-center">
                      <Link
                        to={`/posts?category=event&search=${query}`}
                        className="text-green-600 hover:text-green-700 font-medium"
                      >
                        행사 더보기 →
                      </Link>
                    </div>
                  )}
                </section>
              )}
            </div>
          )}
        </>
      ) : (
        <div className="text-center py-12 bg-white rounded-xl border border-gray-200">
          <Search className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-600">
            검색어를 입력하고 검색 버튼을 눌러주세요
          </p>
        </div>
      )}
    </div>
  );
}
