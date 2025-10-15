import React, { useState, useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { supabase, Post } from "../lib/supabase";
import { useAuth } from "../contexts/AuthContext";
import {
  ChevronRight,
  TrendingUp,
  Clock,
  MapPin,
  ChevronLeft,
} from "lucide-react";
import { getCurrentRegion } from "../utils/geolocation";

export function HomePage() {
  const { profile } = useAuth();
  const [searchParams] = useSearchParams();
  const [popularPosts, setPopularPosts] = useState<Post[]>([]);
  const [recentPosts, setRecentPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [detectedRegion, setDetectedRegion] = useState<string | null>(null);

  useEffect(() => {
    initializeRegionAndLoadPosts();
  }, [profile, searchParams]);

  const initializeRegionAndLoadPosts = async () => {
    const urlRegion = searchParams.get("region");
    let region = urlRegion || profile?.region;

    if (!region) {
      const gpsRegion = await getCurrentRegion();
      if (gpsRegion) {
        setDetectedRegion(gpsRegion);
        region = gpsRegion;
      }
    } else if (urlRegion) {
      setDetectedRegion(urlRegion);
    }

    loadPosts(region || "");
  };

  const loadPosts = async (region: string) => {
    try {
      // 임시로 항상 샘플 데이터 표시 (DB 설정 전까지)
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

      // 인기순과 최신순으로 나누기
      const popularPosts = [...samplePosts].sort(
        (a, b) => b.view_count - a.view_count
      );
      const recentPosts = [...samplePosts].sort(
        (a, b) =>
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      );

      setPopularPosts(popularPosts);
      setRecentPosts(recentPosts);
      setLoading(false);
      return;

      // 원래 DB 로직 (주석 처리)
      /*
      const oneMonthAgo = new Date();
      oneMonthAgo.setMonth(oneMonthAgo.getMonth() - 1);

      const { data: popular } = await supabase
        .from('posts')
        .select('*')
        .eq('is_active', true)
        .eq('region', region)
        .gte('created_at', oneMonthAgo.toISOString())
        .order('view_count', { ascending: false })
        .limit(5);

      const { data: recent } = await supabase
        .from('posts')
        .select('*')
        .eq('is_active', true)
        .eq('region', region)
        .order('created_at', { ascending: false })
        .limit(5);

      setPopularPosts(popular || []);
      setRecentPosts(recent || []);
      */
    } catch (error) {
      console.error("Error loading posts:", error);
    } finally {
      setLoading(false);
    }
  };

  const slides = [
    {
      number: 1,
      title: "지역 선택",
      description: "관심있는 지역의 소식을 확인하세요",
      gradient: "from-blue-600 to-blue-500",
    },
    {
      number: 2,
      title: "행사 확인",
      description: "해당 지역의 다양한 행사를 둘러보세요",
      gradient: "from-green-600 to-green-500",
    },
    {
      number: 3,
      title: "키워드 알림",
      description: "관심 키워드를 설정하고 이메일 알림을 받으세요",
      gradient: "from-orange-600 to-orange-500",
    },
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 5000);

    return () => clearInterval(timer);
  }, []);

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % slides.length);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const ServiceBanner = () => (
    <div className="relative overflow-hidden mb-20 group">
      <div
        className="flex transition-transform duration-500 ease-out"
        style={{ transform: `translateX(-${currentSlide * 100}%)` }}
      >
        {slides.map((slide, index) => (
          <div
            key={index}
            className={`min-w-full bg-gradient-to-r ${slide.gradient} text-white py-32 px-16 flex items-center justify-center`}
          >
            <div className="max-w-3xl">
              <h2 className="text-5xl font-bold mb-12 leading-tight">
                날좋아하니?당근
              </h2>
              <div className="flex items-start gap-8">
                <div className="w-24 h-24 bg-white/20 rounded-3xl flex items-center justify-center flex-shrink-0">
                  <span className="text-5xl font-bold">{slide.number}</span>
                </div>
                <div className="flex-1">
                  <h3 className="text-4xl font-bold mb-4 leading-tight">
                    {slide.title}
                  </h3>
                  <p className="text-white/90 text-2xl leading-relaxed">
                    {slide.description}
                  </p>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <button
        onClick={prevSlide}
        className="absolute left-8 top-1/2 -translate-y-1/2 w-12 h-12 bg-white/20 hover:bg-white/30 rounded-full flex items-center justify-center backdrop-blur-sm transition opacity-0 group-hover:opacity-100"
      >
        <ChevronLeft className="w-7 h-7 text-white" />
      </button>

      <button
        onClick={nextSlide}
        className="absolute right-8 top-1/2 -translate-y-1/2 w-12 h-12 bg-white/20 hover:bg-white/30 rounded-full flex items-center justify-center backdrop-blur-sm transition opacity-0 group-hover:opacity-100"
      >
        <ChevronRight className="w-7 h-7 text-white" />
      </button>

      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex gap-3">
        {slides.map((_, index) => (
          <button
            key={index}
            onClick={() => setCurrentSlide(index)}
            className={`h-2 rounded-full transition ${
              currentSlide === index ? "bg-white w-10" : "bg-white/50 w-2"
            }`}
          />
        ))}
      </div>
    </div>
  );

  const PostCard = ({ post }: { post: Post }) => (
    <Link
      to={`/posts/${post.id}`}
      className="block bg-white border border-gray-200 rounded-2xl p-6 hover:shadow-lg transition-shadow"
    >
      <div className="flex gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-3 mb-3">
            <h3 className="font-bold text-gray-900 line-clamp-2 flex-1 text-lg">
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
          <p className="text-base text-gray-600 line-clamp-2 mb-4">
            {post.content}
          </p>
          <div className="flex items-center gap-4 text-sm text-gray-500">
            <div className="flex items-center gap-1.5">
              <MapPin className="w-4 h-4" />
              {post.region}
            </div>
            <div className="flex items-center gap-1.5">
              <Clock className="w-4 h-4" />
              {new Date(post.created_at).toLocaleDateString("ko-KR")}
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
  );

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

  const currentRegion = profile?.region || detectedRegion;

  return (
    <div className="max-w-7xl mx-auto px-8 py-16">
      <ServiceBanner />

      {detectedRegion && (
        <div className="mb-6 bg-blue-50 border border-blue-200 rounded-xl p-4">
          <div className="flex items-start gap-3">
            <MapPin className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
            <div className="flex-1">
              <p className="text-sm text-blue-900">
                현재 선택된 지역: <strong>{detectedRegion}</strong>
              </p>
              {!profile && (
                <p className="text-xs text-blue-700 mt-1">
                  <Link to="/signup" className="underline hover:text-blue-800">
                    회원가입
                  </Link>
                  하고 관심 키워드 알림을 받아보세요!
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {currentRegion && (
        <div className="mb-12 flex items-center gap-3 text-gray-700">
          <MapPin className="w-6 h-6 text-gray-500" />
          <span className="font-semibold text-xl">{currentRegion}</span>
          <span className="text-gray-500 text-xl">지역의 공지사항</span>
        </div>
      )}

      <section className="mb-24">
        <div className="flex items-center justify-between mb-10">
          <h2 className="text-4xl font-bold text-gray-900">축제 정보</h2>
          <Link
            to="/posts?sort=popular"
            className="flex items-center gap-1 text-gray-700 hover:text-gray-900 font-semibold text-lg"
          >
            더보기
            <ChevronRight className="w-6 h-6" />
          </Link>
        </div>
        {popularPosts.length === 0 ? (
          <div className="text-center py-12 bg-gray-50 rounded-xl">
            <p className="text-gray-600">아직 공지사항이 없습니다</p>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {popularPosts.map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
          </div>
        )}
      </section>

      <section>
        <div className="flex items-center justify-between mb-10">
          <h2 className="text-4xl font-bold text-gray-900">공지사항 정보</h2>
          <Link
            to="/posts"
            className="flex items-center gap-1 text-gray-700 hover:text-gray-900 font-semibold text-lg"
          >
            더보기
            <ChevronRight className="w-6 h-6" />
          </Link>
        </div>
        {recentPosts.length === 0 ? (
          <div className="text-center py-12 bg-gray-50 rounded-xl">
            <p className="text-gray-600">아직 공지사항이 없습니다</p>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {recentPosts.map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
