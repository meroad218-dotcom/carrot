import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Box, Container, Flex, Grid, Heading, Text, Button, Spinner, Badge, Card, Icon, IconButton } from '@chakra-ui/react';
import { supabase, Post } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { ChevronRight, TrendingUp, Clock, MapPin, ChevronLeft } from 'lucide-react';
import { getCurrentRegion } from '../utils/geolocation';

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
    const urlRegion = searchParams.get('region');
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

    loadPosts(region || '');
  };

  const loadPosts = async (region: string) => {
    try {
      if (!region) {
        const samplePosts: Post[] = [
          {
            id: 'sample-1',
            title: '서울 벚꽃 축제 개최 안내',
            content: '올해도 어김없이 봄을 맞아 서울 곳곳에서 벚꽃 축제가 열립니다. 여의도, 석촌호수 등 주요 명소에서 다채로운 행사가 준비되어 있습니다.',
            category: 'event',
            region: '서울',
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
        setPopularPosts(samplePosts);
        setRecentPosts(samplePosts);
        setLoading(false);
        return;
      }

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
    } catch (error) {
      console.error('Error loading posts:', error);
    } finally {
      setLoading(false);
    }
  };

  const slides = [
    {
      number: 1,
      title: '지역 선택',
      description: '관심있는 지역의 소식을 확인하세요',
      gradient: 'linear(to-r, blue.600, blue.500)',
    },
    {
      number: 2,
      title: '행사 확인',
      description: '해당 지역의 다양한 행사를 둘러보세요',
      gradient: 'linear(to-r, green.600, green.500)',
    },
    {
      number: 3,
      title: '키워드 알림',
      description: '관심 키워드를 설정하고 이메일 알림을 받으세요',
      gradient: 'linear(to-r, orange.600, orange.500)',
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
    <Box position="relative" overflow="hidden" mb="20" role="group">
      <Flex
        transition="transform 0.5s ease-out"
        transform={`translateX(-${currentSlide * 100}%)`}
      >
        {slides.map((slide, index) => (
          <Box
            key={index}
            minW="full"
            bgGradient={slide.gradient}
            color="white"
            py="32"
            px="16"
          >
            <Container maxW="3xl">
              <Heading size="6xl" mb="12">
                날좋아하니?당근
              </Heading>
              <Flex align="flex-start" gap="8">
                <Flex
                  w="24"
                  h="24"
                  bg="whiteAlpha.200"
                  rounded="3xl"
                  align="center"
                  justify="center"
                  flexShrink="0"
                >
                  <Text fontSize="5xl" fontWeight="bold">
                    {slide.number}
                  </Text>
                </Flex>
                <Box flex="1">
                  <Heading size="5xl" mb="4">
                    {slide.title}
                  </Heading>
                  <Text fontSize="2xl" color="whiteAlpha.900">
                    {slide.description}
                  </Text>
                </Box>
              </Flex>
            </Container>
          </Box>
        ))}
      </Flex>

      <IconButton
        onClick={prevSlide}
        position="absolute"
        left="8"
        top="50%"
        transform="translateY(-50%)"
        w="12"
        h="12"
        bg="whiteAlpha.200"
        _hover={{ bg: 'whiteAlpha.300' }}
        rounded="full"
        backdropFilter="blur(8px)"
        opacity="0"
        _groupHover={{ opacity: 1 }}
        aria-label="Previous slide"
      >
        <Icon fontSize="xl" color="white">
          <ChevronLeft />
        </Icon>
      </IconButton>

      <IconButton
        onClick={nextSlide}
        position="absolute"
        right="8"
        top="50%"
        transform="translateY(-50%)"
        w="12"
        h="12"
        bg="whiteAlpha.200"
        _hover={{ bg: 'whiteAlpha.300' }}
        rounded="full"
        backdropFilter="blur(8px)"
        opacity="0"
        _groupHover={{ opacity: 1 }}
        aria-label="Next slide"
      >
        <Icon fontSize="xl" color="white">
          <ChevronRight />
        </Icon>
      </IconButton>

      <Flex
        position="absolute"
        bottom="8"
        left="50%"
        transform="translateX(-50%)"
        gap="3"
      >
        {slides.map((_, index) => (
          <Button
            key={index}
            onClick={() => setCurrentSlide(index)}
            h="2"
            rounded="full"
            bg={currentSlide === index ? 'white' : 'whiteAlpha.500'}
            w={currentSlide === index ? '10' : '2'}
            minW="0"
            p="0"
            _hover={{ bg: currentSlide === index ? 'white' : 'whiteAlpha.700' }}
          />
        ))}
      </Flex>
    </Box>
  );

  const PostCard = ({ post }: { post: Post }) => (
    <Card.Root
      as={Link}
      to={`/posts/${post.id}`}
      _hover={{ shadow: 'lg' }}
      transition="all 0.2s"
    >
      <Card.Body p="6">
        <Flex gap="4">
          <Box flex="1" minW="0">
            <Flex justify="space-between" align="flex-start" gap="3" mb="3">
              <Heading size="lg" color="gray.900" noOfLines={2} flex="1">
                {post.title}
              </Heading>
              <Badge
                colorPalette={post.category === 'event' ? 'green' : 'blue'}
                flexShrink="0"
              >
                {post.category === 'event' ? '행사' : '소식'}
              </Badge>
            </Flex>
            <Text fontSize="md" color="gray.600" noOfLines={2} mb="4">
              {post.content}
            </Text>
            <Flex align="center" gap="4" fontSize="sm" color="gray.500">
              <Flex align="center" gap="1.5">
                <Icon fontSize="md">
                  <MapPin />
                </Icon>
                {post.region}
              </Flex>
              <Flex align="center" gap="1.5">
                <Icon fontSize="md">
                  <Clock />
                </Icon>
                {new Date(post.created_at).toLocaleDateString('ko-KR')}
              </Flex>
            </Flex>
          </Box>
          {post.image_url && (
            <Box w="32" h="32" flexShrink="0" rounded="lg" overflow="hidden" bg="gray.100">
              <img
                src={post.image_url}
                alt={post.title}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            </Box>
          )}
        </Flex>
      </Card.Body>
    </Card.Root>
  );

  if (loading) {
    return (
      <Flex align="center" justify="center" minH="100vh">
        <Box textAlign="center">
          <Spinner size="xl" colorPalette="blue" mb="4" />
          <Text color="gray.600">로딩 중...</Text>
        </Box>
      </Flex>
    );
  }

  const currentRegion = profile?.region || detectedRegion;

  return (
    <Container maxW="7xl" px="8" py="16">
      <ServiceBanner />

      {detectedRegion && (
        <Box mb="6" bg="blue.50" borderWidth="1px" borderColor="blue.200" rounded="xl" p="4">
          <Flex align="flex-start" gap="3">
            <Icon fontSize="lg" color="blue.600" mt="0.5" flexShrink="0">
              <MapPin />
            </Icon>
            <Box flex="1">
              <Text fontSize="sm" color="blue.900">
                현재 선택된 지역: <strong>{detectedRegion}</strong>
              </Text>
              {!profile && (
                <Text fontSize="xs" color="blue.700" mt="1">
                  <Link to="/signup" style={{ textDecoration: 'underline' }}>
                    회원가입
                  </Link>
                  하고 관심 키워드 알림을 받아보세요!
                </Text>
              )}
            </Box>
          </Flex>
        </Box>
      )}

      {currentRegion && (
        <Flex align="center" gap="3" color="gray.700" mb="12">
          <Icon fontSize="xl" color="gray.500">
            <MapPin />
          </Icon>
          <Text fontWeight="semibold" fontSize="xl">
            {currentRegion}
          </Text>
          <Text color="gray.500" fontSize="xl">
            지역의 공지사항
          </Text>
        </Flex>
      )}

      <Box as="section" mb="24">
        <Flex justify="space-between" align="center" mb="10">
          <Heading size="5xl" color="gray.900">
            축제 정보
          </Heading>
          <Button
            as={Link}
            to="/posts?sort=popular"
            variant="ghost"
            colorPalette="gray"
            fontSize="lg"
            fontWeight="semibold"
          >
            더보기
            <Icon ml="1" fontSize="xl">
              <ChevronRight />
            </Icon>
          </Button>
        </Flex>
        {popularPosts.length === 0 ? (
          <Box textAlign="center" py="12" bg="gray.50" rounded="xl">
            <Text color="gray.600">아직 공지사항이 없습니다</Text>
          </Box>
        ) : (
          <Grid gap="6" templateColumns={{ base: '1fr', md: 'repeat(2, 1fr)', lg: 'repeat(3, 1fr)' }}>
            {popularPosts.map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
          </Grid>
        )}
      </Box>

      <Box as="section">
        <Flex justify="space-between" align="center" mb="10">
          <Heading size="5xl" color="gray.900">
            공지사항 정보
          </Heading>
          <Button
            as={Link}
            to="/posts"
            variant="ghost"
            colorPalette="gray"
            fontSize="lg"
            fontWeight="semibold"
          >
            더보기
            <Icon ml="1" fontSize="xl">
              <ChevronRight />
            </Icon>
          </Button>
        </Flex>
        {recentPosts.length === 0 ? (
          <Box textAlign="center" py="12" bg="gray.50" rounded="xl">
            <Text color="gray.600">아직 공지사항이 없습니다</Text>
          </Box>
        ) : (
          <Grid gap="6" templateColumns={{ base: '1fr', md: 'repeat(2, 1fr)', lg: 'repeat(3, 1fr)' }}>
            {recentPosts.map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
          </Grid>
        )}
      </Box>
    </Container>
  );
}
