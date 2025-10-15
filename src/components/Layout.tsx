import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Box, Container, Flex, Button, IconButton, Icon, Menu, Input, HStack, VStack, Text, Separator } from '@chakra-ui/react';
import { useAuth } from '../contexts/AuthContext';
import { regions } from '../data/regions';
import { CustomSelect } from './CustomSelect';
import {
  FileText,
  Search,
  Bell,
  User,
  LogOut,
  Menu as MenuIcon,
  X,
  MapPin,
  Settings,
  Bookmark,
  Check,
  Calendar,
  Megaphone,
} from 'lucide-react';
import { DialogRoot, DialogTrigger, DialogContent, DialogHeader, DialogTitle, DialogBody, DialogFooter, DialogCloseTrigger } from '@chakra-ui/react';
import { DrawerRoot, DrawerTrigger, DrawerContent, DrawerHeader, DrawerTitle, DrawerBody, DrawerCloseTrigger } from '@chakra-ui/react';
import { MenuRoot, MenuTrigger, MenuContent, MenuItem } from '@chakra-ui/react';

export function Layout({ children }: { children: React.ReactNode }) {
  const { user, profile, signOut, updateProfile } = useAuth();
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const [showRegionSelector, setShowRegionSelector] = useState(false);
  const [selectedCity, setSelectedCity] = useState('');
  const [selectedRegion, setSelectedRegion] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();

  const handleSignOut = async () => {
    console.log('Signing out...');
    await signOut();
    console.log('Signed out, navigating to home...');
    navigate('/');
  };

  const handleRegionChange = async () => {
    if (!selectedRegion) return;

    if (user) {
      const { error } = await updateProfile({ region: selectedRegion });
      if (!error) {
        setShowRegionSelector(false);
        setSelectedCity('');
        setSelectedRegion('');
        window.location.reload();
      }
    } else {
      setShowRegionSelector(false);
      setSelectedCity('');
      setSelectedRegion('');
      navigate(`/?region=${encodeURIComponent(selectedRegion)}`);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery('');
    }
  };

  return (
    <Box minH="100vh" bg="gray.50">
      <Box
        as="nav"
        bg="white"
        borderBottomWidth="1px"
        borderColor="gray.200"
        position="sticky"
        top="0"
        zIndex="50"
      >
        <Container maxW="7xl" px="4">
          <Flex align="center" justify="space-between" h="16">
            <Flex align="center" gap="8">
              <Link to="/">
                <Flex align="center" gap="2">
                  <Box
                    w="8"
                    h="8"
                    bgGradient="linear(to-br, blue.600, green.600)"
                    rounded="lg"
                  />
                  <Text
                    fontWeight="bold"
                    fontSize="xl"
                    color="gray.900"
                    display={{ base: 'none', sm: 'inline' }}
                  >
                    날좋아하니?당근
                  </Text>
                </Flex>
              </Link>

              <HStack gap="6" display={{ base: 'none', md: 'flex' }}>
                <Link to="/announcements">
                  <Flex align="center" gap="2" color="gray.700" _hover={{ color: 'blue.600' }}>
                    <Icon fontSize="lg">
                      <Megaphone />
                    </Icon>
                    <Text>공지사항</Text>
                  </Flex>
                </Link>
                <Link to="/festivals">
                  <Flex align="center" gap="2" color="gray.700" _hover={{ color: 'blue.600' }}>
                    <Icon fontSize="lg">
                      <Calendar />
                    </Icon>
                    <Text>축제</Text>
                  </Flex>
                </Link>
                <Box as="form" onSubmit={handleSearch} position="relative">
                  <Icon
                    position="absolute"
                    left="3"
                    top="50%"
                    transform="translateY(-50%)"
                    fontSize="sm"
                    color="gray.400"
                  >
                    <Search />
                  </Icon>
                  <Input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="검색..."
                    w="64"
                    pl="10"
                    pr="4"
                    py="2"
                    size="sm"
                  />
                </Box>
              </HStack>
            </Flex>

            <Flex align="center" gap="4">
              <Button
                onClick={() => setShowRegionSelector(true)}
                display={{ base: 'none', sm: 'flex' }}
                variant="subtle"
                colorPalette="gray"
                size="sm"
              >
                <Icon fontSize="md" color="gray.600">
                  <MapPin />
                </Icon>
                <Text fontSize="sm" fontWeight="medium" color="gray.700">
                  {profile?.region || '지역 선택'}
                </Text>
              </Button>

              {user ? (
                <>
                  <IconButton
                    as={Link}
                    to="/notifications"
                    variant="ghost"
                    size="sm"
                    aria-label="Notifications"
                  >
                    <Icon fontSize="lg" color="gray.700">
                      <Bell />
                    </Icon>
                  </IconButton>

                  <Box display={{ base: 'none', md: 'block' }}>
                    <MenuRoot>
                      <MenuTrigger asChild>
                        <IconButton variant="ghost" size="sm" aria-label="Profile menu">
                          <Icon fontSize="lg" color="gray.700">
                            <User />
                          </Icon>
                        </IconButton>
                      </MenuTrigger>
                      <MenuContent>
                        <MenuItem value="profile" asChild>
                          <Link to="/profile">
                            <Flex align="center" gap="2">
                              <Icon fontSize="md">
                                <User />
                              </Icon>
                              <Text>마이페이지</Text>
                            </Flex>
                          </Link>
                        </MenuItem>
                        <MenuItem value="bookmarks" asChild>
                          <Link to="/bookmarks">
                            <Flex align="center" gap="2">
                              <Icon fontSize="md">
                                <Bookmark />
                              </Icon>
                              <Text>북마크</Text>
                            </Flex>
                          </Link>
                        </MenuItem>
                        <MenuItem value="keywords" asChild>
                          <Link to="/keywords">
                            <Flex align="center" gap="2">
                              <Icon fontSize="md">
                                <Settings />
                              </Icon>
                              <Text>알림 키워드</Text>
                            </Flex>
                          </Link>
                        </MenuItem>
                        <Separator />
                        <MenuItem value="logout" onClick={handleSignOut} color="red.600">
                          <Flex align="center" gap="2">
                            <Icon fontSize="md">
                              <LogOut />
                            </Icon>
                            <Text>로그아웃</Text>
                          </Flex>
                        </MenuItem>
                      </MenuContent>
                    </MenuRoot>
                  </Box>

                  <IconButton
                    onClick={() => setShowMobileMenu(true)}
                    display={{ base: 'flex', md: 'none' }}
                    variant="ghost"
                    size="sm"
                    aria-label="Menu"
                  >
                    <Icon fontSize="xl" color="gray.700">
                      <MenuIcon />
                    </Icon>
                  </IconButton>
                </>
              ) : (
                <>
                  <Button
                    as={Link}
                    to="/login"
                    colorPalette="blue"
                    size="sm"
                    display={{ base: 'none', md: 'inline-flex' }}
                  >
                    로그인
                  </Button>
                  <IconButton
                    onClick={() => setShowMobileMenu(true)}
                    display={{ base: 'flex', md: 'none' }}
                    variant="ghost"
                    size="sm"
                    aria-label="Menu"
                  >
                    <Icon fontSize="xl" color="gray.700">
                      <MenuIcon />
                    </Icon>
                  </IconButton>
                </>
              )}
            </Flex>
          </Flex>
        </Container>
      </Box>

      <DrawerRoot open={showMobileMenu} onOpenChange={(e) => setShowMobileMenu(e.open)} placement="end">
        <DrawerContent display={{ base: 'block', md: 'none' }}>
          <DrawerHeader borderBottomWidth="1px">
            <DrawerTitle>메뉴</DrawerTitle>
            <DrawerCloseTrigger />
          </DrawerHeader>
          <DrawerBody p="4">
            <VStack gap="2" align="stretch">
              <Button
                onClick={() => {
                  setShowMobileMenu(false);
                  setShowRegionSelector(true);
                }}
                variant="ghost"
                justifyContent="flex-start"
                p="3"
              >
                <Flex align="center" gap="3" w="full">
                  <Icon fontSize="lg">
                    <MapPin />
                  </Icon>
                  <Box textAlign="left">
                    <Text fontSize="xs" color="gray.500">
                      현재 지역
                    </Text>
                    <Text fontWeight="medium">{profile?.region || '지역 선택'}</Text>
                  </Box>
                </Flex>
              </Button>
              <Separator />
              <Button
                as={Link}
                to="/announcements"
                variant="ghost"
                justifyContent="flex-start"
                p="3"
                onClick={() => setShowMobileMenu(false)}
              >
                <Icon fontSize="lg">
                  <Megaphone />
                </Icon>
                공지사항
              </Button>
              <Button
                as={Link}
                to="/festivals"
                variant="ghost"
                justifyContent="flex-start"
                p="3"
                onClick={() => setShowMobileMenu(false)}
              >
                <Icon fontSize="lg">
                  <Calendar />
                </Icon>
                축제
              </Button>
              <Button
                as={Link}
                to="/search"
                variant="ghost"
                justifyContent="flex-start"
                p="3"
                onClick={() => setShowMobileMenu(false)}
              >
                <Icon fontSize="lg">
                  <Search />
                </Icon>
                검색
              </Button>
              {user ? (
                <>
                  <Button
                    as={Link}
                    to="/profile"
                    variant="ghost"
                    justifyContent="flex-start"
                    p="3"
                    onClick={() => setShowMobileMenu(false)}
                  >
                    <Icon fontSize="lg">
                      <User />
                    </Icon>
                    마이페이지
                  </Button>
                  <Button
                    as={Link}
                    to="/bookmarks"
                    variant="ghost"
                    justifyContent="flex-start"
                    p="3"
                    onClick={() => setShowMobileMenu(false)}
                  >
                    <Icon fontSize="lg">
                      <Bookmark />
                    </Icon>
                    북마크
                  </Button>
                  <Button
                    as={Link}
                    to="/keywords"
                    variant="ghost"
                    justifyContent="flex-start"
                    p="3"
                    onClick={() => setShowMobileMenu(false)}
                  >
                    <Icon fontSize="lg">
                      <Settings />
                    </Icon>
                    알림 키워드
                  </Button>
                  <Separator />
                  <Button
                    onClick={() => {
                      handleSignOut();
                      setShowMobileMenu(false);
                    }}
                    variant="ghost"
                    justifyContent="flex-start"
                    p="3"
                    colorPalette="red"
                  >
                    <Icon fontSize="lg">
                      <LogOut />
                    </Icon>
                    로그아웃
                  </Button>
                </>
              ) : (
                <>
                  <Separator />
                  <Button
                    as={Link}
                    to="/login"
                    colorPalette="blue"
                    p="3"
                    onClick={() => setShowMobileMenu(false)}
                  >
                    <Icon fontSize="lg">
                      <User />
                    </Icon>
                    로그인
                  </Button>
                </>
              )}
            </VStack>
          </DrawerBody>
        </DrawerContent>
      </DrawerRoot>

      <DialogRoot
        open={showRegionSelector}
        onOpenChange={(e) => {
          setShowRegionSelector(e.open);
          if (!e.open) {
            setSelectedCity('');
            setSelectedRegion('');
          }
        }}
      >
        <DialogContent maxW="md">
          <DialogHeader>
            <DialogTitle>지역 선택</DialogTitle>
            <DialogCloseTrigger />
          </DialogHeader>
          <DialogBody>
            <VStack gap="4" align="stretch">
              <Box>
                <Text fontSize="sm" fontWeight="medium" color="gray.700" mb="2">
                  시/도
                </Text>
                <select
                  value={selectedCity}
                  onChange={(e) => {
                    setSelectedCity(e.target.value);
                    setSelectedRegion('');
                  }}
                  style={{
                    width: '100%',
                    padding: '0.75rem 1rem',
                    border: '1px solid #e5e7eb',
                    borderRadius: '0.5rem',
                    fontSize: '1rem',
                  }}
                >
                  <option value="">시/도 선택</option>
                  {Object.keys(regions).map((city) => (
                    <option key={city} value={city}>
                      {city}
                    </option>
                  ))}
                </select>
              </Box>

              {selectedCity && (
                <Box>
                  <Text fontSize="sm" fontWeight="medium" color="gray.700" mb="2">
                    구/군
                  </Text>
                  <select
                    value={selectedRegion}
                    onChange={(e) => setSelectedRegion(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '0.75rem 1rem',
                      border: '1px solid #e5e7eb',
                      borderRadius: '0.5rem',
                      fontSize: '1rem',
                    }}
                  >
                    <option value="">구/군 선택</option>
                    {regions[selectedCity as keyof typeof regions]?.map((district) => (
                      <option key={district} value={`${selectedCity} ${district}`}>
                        {district}
                      </option>
                    ))}
                  </select>
                </Box>
              )}
            </VStack>
          </DialogBody>
          <DialogFooter>
            <Flex gap="3" w="full">
              <Button
                onClick={() => {
                  setShowRegionSelector(false);
                  setSelectedCity('');
                  setSelectedRegion('');
                }}
                variant="outline"
                flex="1"
              >
                취소
              </Button>
              <Button
                onClick={handleRegionChange}
                disabled={!selectedRegion}
                colorPalette="blue"
                flex="1"
              >
                <Icon fontSize="lg">
                  <Check />
                </Icon>
                변경하기
              </Button>
            </Flex>
          </DialogFooter>
        </DialogContent>
      </DialogRoot>

      <Box as="main">{children}</Box>
    </Box>
  );
}
