import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { regions } from '../data/regions';
import {
  FileText,
  Search,
  Bell,
  User,
  LogOut,
  Menu,
  X,
  MapPin,
  Settings,
  Bookmark,
  Check,
  Calendar,
  Megaphone,
} from 'lucide-react';

export function Layout({ children }: { children: React.ReactNode }) {
  const { user, profile, signOut, updateProfile } = useAuth();
  const [showProfileMenu, setShowProfileMenu] = useState(false);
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
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-8">
              <Link to="/" className="flex items-center gap-2">
                <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-green-600 rounded-lg"></div>
                <span className="font-bold text-xl text-gray-900 hidden sm:inline">
                  날좋아하니?당근
                </span>
              </Link>

              <div className="hidden md:flex items-center gap-6">
                <Link
                  to="/announcements"
                  className="flex items-center gap-2 text-gray-700 hover:text-blue-600 transition"
                >
                  <Megaphone className="w-5 h-5" />
                  공지사항
                </Link>
                <Link
                  to="/festivals"
                  className="flex items-center gap-2 text-gray-700 hover:text-blue-600 transition"
                >
                  <Calendar className="w-5 h-5" />
                  축제
                </Link>
                <form onSubmit={handleSearch} className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="검색..."
                    className="w-64 pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                  />
                </form>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <button
                onClick={() => setShowRegionSelector(true)}
                className="hidden sm:flex items-center gap-2 px-3 py-2 bg-gray-100 rounded-lg hover:bg-gray-200 transition"
              >
                <MapPin className="w-4 h-4 text-gray-600" />
                <span className="text-sm font-medium text-gray-700">
                  {profile?.region || '지역 선택'}
                </span>
              </button>

              {user ? (
                <>
                  <Link to="/notifications" className="relative p-2 hover:bg-gray-100 rounded-lg">
                    <Bell className="w-5 h-5 text-gray-700" />
                  </Link>

                  <div className="hidden md:block relative">
                    <button
                      onClick={() => setShowProfileMenu(!showProfileMenu)}
                      className="flex items-center gap-2 p-2 hover:bg-gray-100 rounded-lg"
                    >
                      <User className="w-5 h-5 text-gray-700" />
                    </button>

                    {showProfileMenu && (
                      <>
                        <div
                          className="fixed inset-0 z-10"
                          onClick={() => setShowProfileMenu(false)}
                        />
                        <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-2 z-20">
                          <Link
                            to="/profile"
                            className="flex items-center gap-2 px-4 py-2 hover:bg-gray-50"
                            onClick={() => setShowProfileMenu(false)}
                          >
                            <User className="w-4 h-4" />
                            마이페이지
                          </Link>
                          <Link
                            to="/bookmarks"
                            className="flex items-center gap-2 px-4 py-2 hover:bg-gray-50"
                            onClick={() => setShowProfileMenu(false)}
                          >
                            <Bookmark className="w-4 h-4" />
                            북마크
                          </Link>
                          <Link
                            to="/keywords"
                            className="flex items-center gap-2 px-4 py-2 hover:bg-gray-50"
                            onClick={() => setShowProfileMenu(false)}
                          >
                            <Settings className="w-4 h-4" />
                            알림 키워드
                          </Link>
                          <hr className="my-2" />
                          <button
                            onClick={handleSignOut}
                            className="flex items-center gap-2 px-4 py-2 hover:bg-gray-50 w-full text-left text-red-600"
                          >
                            <LogOut className="w-4 h-4" />
                            로그아웃
                          </button>
                        </div>
                      </>
                    )}
                  </div>

                  <button
                    onClick={() => setShowMobileMenu(true)}
                    className="md:hidden p-2 hover:bg-gray-100 rounded-lg"
                  >
                    <Menu className="w-6 h-6 text-gray-700" />
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to="/login"
                    className="hidden md:inline-flex px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                  >
                    로그인
                  </Link>
                  <button
                    onClick={() => setShowMobileMenu(true)}
                    className="md:hidden p-2 hover:bg-gray-100 rounded-lg"
                  >
                    <Menu className="w-6 h-6 text-gray-700" />
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </nav>

      {showMobileMenu && (
        <>
          <div
            className="fixed inset-0 bg-black/50 z-40 md:hidden"
            onClick={() => setShowMobileMenu(false)}
          />
          <div className="fixed top-0 right-0 bottom-0 w-80 bg-white z-50 md:hidden shadow-xl">
            <div className="p-4 border-b border-gray-200 flex items-center justify-between">
              <span className="font-semibold text-lg">메뉴</span>
              <button onClick={() => setShowMobileMenu(false)} className="p-2 hover:bg-gray-100 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 space-y-2">
              <button
                onClick={() => {
                  setShowMobileMenu(false);
                  setShowRegionSelector(true);
                }}
                className="flex items-center gap-3 p-3 hover:bg-gray-50 rounded-lg w-full text-left"
              >
                <MapPin className="w-5 h-5" />
                <div>
                  <div className="text-xs text-gray-500">현재 지역</div>
                  <div className="font-medium">{profile?.region || '지역 선택'}</div>
                </div>
              </button>
              <hr className="my-2" />
              <Link
                to="/announcements"
                className="flex items-center gap-3 p-3 hover:bg-gray-50 rounded-lg"
                onClick={() => setShowMobileMenu(false)}
              >
                <Megaphone className="w-5 h-5" />
                공지사항
              </Link>
              <Link
                to="/festivals"
                className="flex items-center gap-3 p-3 hover:bg-gray-50 rounded-lg"
                onClick={() => setShowMobileMenu(false)}
              >
                <Calendar className="w-5 h-5" />
                축제
              </Link>
              <Link
                to="/search"
                className="flex items-center gap-3 p-3 hover:bg-gray-50 rounded-lg"
                onClick={() => setShowMobileMenu(false)}
              >
                <Search className="w-5 h-5" />
                검색
              </Link>
              {user ? (
                <>
                  <Link
                    to="/profile"
                    className="flex items-center gap-3 p-3 hover:bg-gray-50 rounded-lg"
                    onClick={() => setShowMobileMenu(false)}
                  >
                    <User className="w-5 h-5" />
                    마이페이지
                  </Link>
                  <Link
                    to="/bookmarks"
                    className="flex items-center gap-3 p-3 hover:bg-gray-50 rounded-lg"
                    onClick={() => setShowMobileMenu(false)}
                  >
                    <Bookmark className="w-5 h-5" />
                    북마크
                  </Link>
                  <Link
                    to="/keywords"
                    className="flex items-center gap-3 p-3 hover:bg-gray-50 rounded-lg"
                    onClick={() => setShowMobileMenu(false)}
                  >
                    <Settings className="w-5 h-5" />
                    알림 키워드
                  </Link>
                  <hr className="my-2" />
                  <button
                    onClick={() => {
                      handleSignOut();
                      setShowMobileMenu(false);
                    }}
                    className="flex items-center gap-3 p-3 hover:bg-gray-50 rounded-lg w-full text-left text-red-600"
                  >
                    <LogOut className="w-5 h-5" />
                    로그아웃
                  </button>
                </>
              ) : (
                <>
                  <hr className="my-2" />
                  <Link
                    to="/login"
                    className="flex items-center gap-3 p-3 bg-blue-600 text-white hover:bg-blue-700 rounded-lg"
                    onClick={() => setShowMobileMenu(false)}
                  >
                    <User className="w-5 h-5" />
                    로그인
                  </Link>
                </>
              )}
            </div>
          </div>
        </>
      )}

      {showRegionSelector && (
        <>
          <div
            className="fixed inset-0 bg-black/50 z-40"
            onClick={() => {
              setShowRegionSelector(false);
              setSelectedCity('');
              setSelectedRegion('');
            }}
          />
          <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-md bg-white rounded-2xl shadow-xl z-50 p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-900">지역 선택</h2>
              <button
                onClick={() => {
                  setShowRegionSelector(false);
                  setSelectedCity('');
                  setSelectedRegion('');
                }}
                className="p-2 hover:bg-gray-100 rounded-lg transition"
              >
                <X className="w-5 h-5 text-gray-600" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  시/도
                </label>
                <select
                  value={selectedCity}
                  onChange={(e) => {
                    setSelectedCity(e.target.value);
                    setSelectedRegion('');
                  }}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                >
                  <option value="">시/도 선택</option>
                  {Object.keys(regions).map((city) => (
                    <option key={city} value={city}>
                      {city}
                    </option>
                  ))}
                </select>
              </div>

              {selectedCity && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    구/군
                  </label>
                  <select
                    value={selectedRegion}
                    onChange={(e) => setSelectedRegion(e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                  >
                    <option value="">구/군 선택</option>
                    {regions[selectedCity as keyof typeof regions]?.map((district) => (
                      <option key={district} value={`${selectedCity} ${district}`}>
                        {district}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="pt-4 flex gap-3">
                <button
                  onClick={() => {
                    setShowRegionSelector(false);
                    setSelectedCity('');
                    setSelectedRegion('');
                  }}
                  className="flex-1 px-4 py-3 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition font-medium"
                >
                  취소
                </button>
                <button
                  onClick={handleRegionChange}
                  disabled={!selectedRegion}
                  className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Check className="w-5 h-5" />
                  변경하기
                </button>
              </div>
            </div>
          </div>
        </>
      )}

      <main>{children}</main>
    </div>
  );
}
