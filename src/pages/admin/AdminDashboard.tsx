import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FileText, Globe, BarChart, LogOut } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

export function AdminDashboard() {
  const { signOut } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await signOut();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-gray-900 text-white p-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <h1 className="text-2xl font-bold">관리자 대시보드</h1>
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 px-4 py-2 bg-gray-800 hover:bg-gray-700 rounded-lg transition"
          >
            <LogOut className="w-5 h-5" />
            로그아웃
          </button>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          <Link
            to="/admin/posts"
            className="bg-white p-6 rounded-xl border border-gray-200 hover:shadow-lg transition"
          >
            <FileText className="w-12 h-12 text-blue-600 mb-4" />
            <h2 className="text-xl font-bold text-gray-900 mb-2">게시글 관리</h2>
            <p className="text-gray-600">게시글을 추가, 수정, 삭제할 수 있습니다</p>
          </Link>

          <Link
            to="/admin/crawl-sites"
            className="bg-white p-6 rounded-xl border border-gray-200 hover:shadow-lg transition"
          >
            <Globe className="w-12 h-12 text-green-600 mb-4" />
            <h2 className="text-xl font-bold text-gray-900 mb-2">크롤링 관리</h2>
            <p className="text-gray-600">크롤링 대상 사이트를 관리합니다</p>
          </Link>

          <div className="bg-white p-6 rounded-xl border border-gray-200">
            <BarChart className="w-12 h-12 text-gray-400 mb-4" />
            <h2 className="text-xl font-bold text-gray-900 mb-2">통계</h2>
            <p className="text-gray-600">서비스 이용 통계를 확인합니다</p>
          </div>
        </div>
      </div>
    </div>
  );
}
