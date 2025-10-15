import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Box, Container, Heading, Text, Button, Card, Badge, HStack, VStack, Icon, IconButton, Flex, SimpleGrid } from '@chakra-ui/react';
import { supabase, Post } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { TrendingUp, Clock, MapPin, ChevronLeft, ChevronRight } from 'lucide-react';
import { getCurrentRegion } from '../utils/geolocation';

export function HomePage() {
  const { profile } = useAuth();
  const [popularPosts, setPopularPosts] = useState<Post[]>([]);
  const [recentPosts, setRecentPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [detectedRegion, setDetectedRegion] = useState<string | null>(null);

  useEffect(() => {
    initializeRegionAndLoadPosts();
  }, [profile]);

  const initializeRegionAndLoadPosts = async () => {
    let region = profile?.region;

    if (!region) {
      const gpsRegion = await getCurrentRegion();
      if (gpsRegion) {
        setDetectedRegion(gpsRegion);
        region = gpsRegion;
      }
    }

    loadPosts(region || '');
  };

  const loadPosts = async (region: string) => {
    try {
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
      <Box
        display="flex"
        transition="transform 0.5s ease-out"
        transform={`translateX(-${currentSlide * 100}%)`}
      >
        {slides.map((slide, index) => (
          <Box
            key={index}
            minW="100%"
            bgGradient={slide.gradient}
            color="white"
            py="32"
            px="16"
            display="flex"
            alignItems="center"
            justifyContent="center"
          >
            <Box maxW="3xl">
              <Heading size="5xl" mb="12" lineHeight="tight">
                날좋아하니?당근
              </Heading>
              <Flex gap="8" align="start">
                <Box
                  w="24"
                  h="24"
                  bg="whiteAlpha.200"
                  rounded="3xl"
                  display="flex"
                  alignItems="center"
                  justifyContent="center"
                  flexShrink={0}
                >
                  <Text fontSize="5xl" fontWeight="bold">
                    {slide.number}
                  </Text>
                </Box>
                <Box flex="1">
                  <Heading size="4xl" mb="4" lineHeight="tight">
                    {slide.title}
                  </Heading>
                  <Text color="whiteAlpha.900" fontSize="2xl" lineHeight="relaxed">
                    {slide.description}
                  </Text>
                </Box>
              </Flex>
            </Box>
          </Box>
        ))}
      </Box>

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
        transition="opacity 0.2s"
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
        transition="opacity 0.2s"
        aria-label="Next slide"
      >
        <Icon fontSize="xl" color="white">
          <ChevronRight />
        </Icon>
      </IconButton>

      <HStack
        position="absolute"
        bottom="8"
        left="50%"
        transform="translateX(-50%)"
        gap="3"
      >
        {slides.map((_, index) => (
          <Box
            key={index}
            as="button"
            onClick={() => setCurrentSlide(index)}
            h="2"
            rounded="full"
            bg={currentSlide === index ? 'white' : 'whiteAlpha.500'}
            w={currentSlide === index ? '10' : '2'}
            transition="all 0.2s"
          />
        ))}
      </HStack>
    </Box>
  );

  const PostCard = ({ post }: { post: Post }) => (
    <Card.Root
      as={Link}
      to={`/posts/${post.id}`}
      _hover={{ shadow: 'lg' }}
      transition="shadow 0.2s"
    >
      <Card.Body p="6">
        <Flex justify="space-between" align="start" gap="3" mb="3">
          <Heading size="lg" flex="1" noOfLines={2}>
            {post.title}
          </Heading>
          <Badge
            colorPalette={post.category === 'event' ? 'green' : 'blue'}
            size="sm"
          >
            {post.category === 'event' ? '행사' : '소식'}
          </Badge>
        </Flex>
        <Text color="gray.600" fontSize="md" noOfLines={2} mb="4">
          {post.content}
        </Text>
        <HStack gap="4" fontSize="sm" color="gray.500">
          <HStack gap="1.5">
            <Icon fontSize="md">
              <MapPin />
            </Icon>
            <Text>{post.region}</Text>
          </HStack>
          <HStack gap="1.5">
            <Icon fontSize="md">
              <Clock />
            </Icon>
            <Text>{new Date(post.created_at).toLocaleDateString('ko-KR')}</Text>
          </HStack>
        </HStack>
      </Card.Body>
    </Card.Root>
  );

  if (loading) {
    return (
      <Flex minH="100vh" align="center" justify="center">
        <VStack>
          <Box
            w="12"
            h="12"
            borderWidth="4px"
            borderColor="blue.600"
            borderTopColor="transparent"
            rounded="full"
            animation="spin 1s linear infinite"
          />
          <Text color="gray.600">로딩 중...</Text>
        </VStack>
      </Flex>
    );
  }

  const currentRegion = profile?.region || detectedRegion;

  return (
    <Container maxW="7xl" px="8" py="16">
      <ServiceBanner />

      {!profile && detectedRegion && (
        <Card.Root mb="6" colorPalette="blue" variant="subtle">
          <Card.Body p="4">
            <Flex gap="3" align="start">
              <Icon fontSize="lg" color="blue.600" mt="0.5" flexShrink={0}>
                <MapPin />
              </Icon>
              <Box flex="1">
                <Text fontSize="sm" color="blue.900">
                  현재 위치가 <strong>{detectedRegion}</strong>로 감지되었습니다.
                </Text>
                <Text fontSize="xs" color="blue.700" mt="1">
                  <Link to="/signup" style={{ textDecoration: 'underline' }}>
                    회원가입
                  </Link>
                  하고 관심 키워드 알림을 받아보세요!
                </Text>
              </Box>
            </Flex>
          </Card.Body>
        </Card.Root>
      )}

      {currentRegion && (
        <HStack mb="12" gap="3" color="gray.700">
          <Icon fontSize="xl" color="gray.500">
            <MapPin />
          </Icon>
          <Text fontWeight="semibold" fontSize="xl">
            {currentRegion}
          </Text>
          <Text color="gray.500" fontSize="xl">
            지역의 공지사항
          </Text>
        </HStack>
      )}

      <Box mb="24">
        <Flex justify="space-between" align="center" mb="10">
          <Heading size="4xl">축제 정보</Heading>
          <Button
            as={Link}
            to="/posts?sort=popular"
            variant="ghost"
            colorPalette="gray"
            fontWeight="semibold"
            fontSize="lg"
          >
            더보기
            <Icon ml="1">
              <ChevronRight />
            </Icon>
          </Button>
        </Flex>
        {!currentRegion ? (
          <Card.Root textAlign="center" py="12">
            <Card.Body>
              <Icon fontSize="3xl" color="gray.400" mb="4" mx="auto">
                <MapPin />
              </Icon>
              <Text color="gray.600" mb="2">
                지역을 설정하고 공지사항을 확인하세요
              </Text>
              <Button as={Link} to="/signup" colorPalette="blue" variant="solid">
                회원가입하기
              </Button>
            </Card.Body>
          </Card.Root>
        ) : popularPosts.length === 0 ? (
          <Card.Root textAlign="center" py="12">
            <Card.Body>
              <Text color="gray.600">아직 공지사항이 없습니다</Text>
            </Card.Body>
          </Card.Root>
        ) : (
          <SimpleGrid columns={{ base: 1, md: 2, lg: 3 }} gap="6">
            {popularPosts.map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
          </SimpleGrid>
        )}
      </Box>

      <Box>
        <Flex justify="space-between" align="center" mb="10">
          <Heading size="4xl">공지사항 정보</Heading>
          <Button
            as={Link}
            to="/posts"
            variant="ghost"
            colorPalette="gray"
            fontWeight="semibold"
            fontSize="lg"
          >
            더보기
            <Icon ml="1">
              <ChevronRight />
            </Icon>
          </Button>
        </Flex>
        {!currentRegion ? (
          <Card.Root textAlign="center" py="12">
            <Card.Body>
              <Icon fontSize="3xl" color="gray.400" mb="4" mx="auto">
                <MapPin />
              </Icon>
              <Text color="gray.600" mb="2">
                지역을 설정하고 공지사항을 확인하세요
              </Text>
              <Button as={Link} to="/signup" colorPalette="blue" variant="solid">
                회원가입하기
              </Button>
            </Card.Body>
          </Card.Root>
        ) : recentPosts.length === 0 ? (
          <Card.Root textAlign="center" py="12">
            <Card.Body>
              <Text color="gray.600">아직 공지사항이 없습니다</Text>
            </Card.Body>
          </Card.Root>
        ) : (
          <SimpleGrid columns={{ base: 1, md: 2, lg: 3 }} gap="6">
            {recentPosts.map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
          </SimpleGrid>
        )}
      </Box>
    </Container>
  );
}
