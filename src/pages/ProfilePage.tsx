import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { User, Save, Trash2 } from 'lucide-react';
import { regions } from '../data/regions';

export function ProfilePage() {
  const { user, profile, updateProfile, deleteAccount, signOut } = useAuth();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    nickname: profile?.nickname || '',
    region: profile?.region || '',
    profile_description: profile?.profile_description || '',
    email_notifications_enabled: profile?.email_notifications_enabled || false,
  });
  const [selectedCity, setSelectedCity] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!formData.nickname.trim()) {
      setError('닉네임을 입력해주세요');
      return;
    }

    if (formData.nickname.length > 8) {
      setError('닉네임은 최대 8자입니다');
      return;
    }

    if (!/^[a-zA-Z0-9가-힣]+$/.test(formData.nickname)) {
      setError('닉네임은 특수문자를 포함할 수 없습니다');
      return;
    }

    if (!formData.region) {
      setError('지역을 선택해주세요');
      return;
    }

    setLoading(true);
    const { error: updateError } = await updateProfile(formData);
    setLoading(false);

    if (updateError) {
      setError('프로필 업데이트에 실패했습니다');
    } else {
      setSuccess('프로필이 성공적으로 업데이트되었습니다');
      setTimeout(() => setSuccess(''), 3000);
    }
  };

  const handleDeleteAccount = async () => {
    setLoading(true);
    const { error: deleteError } = await deleteAccount();
    setLoading(false);

    if (deleteError) {
      setError('계정 삭제에 실패했습니다');
    } else {
      navigate('/login');
    }
  };

  React.useEffect(() => {
    if (profile?.region) {
      const parts = profile.region.split(' ');
      if (parts.length > 1) {
        setSelectedCity(parts[0]);
      }
    }
  }, [profile]);

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <User className="w-8 h-8 text-blue-600" />
          <h1 className="text-3xl font-bold text-gray-900">마이페이지</h1>
        </div>
        <p className="text-gray-600">프로필 정보를 수정하세요</p>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-6 mb-6">
        <h2 className="font-semibold text-lg mb-4">계정 정보</h2>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">이메일</label>
            <input
              type="email"
              value={user?.email || ''}
              disabled
              className="w-full px-4 py-3 border border-gray-300 rounded-lg bg-gray-50 text-gray-500"
            />
          </div>
        </div>
      </div>

      <form onSubmit={handleUpdateProfile} className="bg-white rounded-xl border border-gray-200 p-6 mb-6">
        <h2 className="font-semibold text-lg mb-4">프로필 설정</h2>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              닉네임 *
            </label>
            <input
              type="text"
              value={formData.nickname}
              onChange={(e) => setFormData({ ...formData, nickname: e.target.value })}
              maxLength={8}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="특수문자 제외, 최대 8자"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              프로필 설명
            </label>
            <textarea
              value={formData.profile_description}
              onChange={(e) => setFormData({ ...formData, profile_description: e.target.value })}
              rows={3}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
              placeholder="자기소개를 입력하세요"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              관심 지역 *
            </label>
            <select
              value={selectedCity}
              onChange={(e) => {
                setSelectedCity(e.target.value);
                setFormData({ ...formData, region: '' });
              }}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent mb-3"
            >
              <option value="">시/도 선택</option>
              {Object.keys(regions).map((city) => (
                <option key={city} value={city}>
                  {city}
                </option>
              ))}
            </select>

            {selectedCity && (
              <select
                value={formData.region}
                onChange={(e) => setFormData({ ...formData, region: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">구/군 선택</option>
                {regions[selectedCity as keyof typeof regions]?.map((district) => (
                  <option key={district} value={`${selectedCity} ${district}`}>
                    {district}
                  </option>
                ))}
              </select>
            )}
          </div>

          <div>
            <label className="flex items-start space-x-3 p-4 bg-gray-50 rounded-lg cursor-pointer hover:bg-gray-100 transition">
              <input
                type="checkbox"
                checked={formData.email_notifications_enabled}
                onChange={(e) =>
                  setFormData({ ...formData, email_notifications_enabled: e.target.checked })
                }
                className="w-5 h-5 text-blue-600 border-gray-300 rounded focus:ring-blue-500 mt-0.5"
              />
              <div>
                <span className="block font-medium text-gray-900 mb-1">이메일 알림 허용</span>
                <span className="text-sm text-gray-600">
                  관심 키워드와 관련된 새로운 소식을 이메일로 받아보세요
                </span>
              </div>
            </label>
          </div>
        </div>

        {error && (
          <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-600">
            {error}
          </div>
        )}

        {success && (
          <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-lg text-sm text-green-600">
            {success}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="mt-6 w-full flex items-center justify-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Save className="w-5 h-5" />
          {loading ? '저장 중...' : '프로필 저장'}
        </button>
      </form>

      <div className="bg-white rounded-xl border border-red-200 p-6">
        <h2 className="font-semibold text-lg mb-2 text-red-600">위험 구역</h2>
        <p className="text-sm text-gray-600 mb-4">
          계정을 삭제하면 모든 데이터가 영구적으로 삭제되며 복구할 수 없습니다
        </p>
        {!showDeleteConfirm ? (
          <button
            onClick={() => setShowDeleteConfirm(true)}
            className="text-sm text-red-600 hover:text-red-700 underline"
          >
            회원탈퇴
          </button>
        ) : (
          <div className="space-y-3">
            <p className="text-sm font-medium text-gray-900">
              정말로 계정을 삭제하시겠습니까?
            </p>
            <div className="flex gap-3">
              <button
                onClick={handleDeleteAccount}
                disabled={loading}
                className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition disabled:opacity-50"
              >
                <Trash2 className="w-4 h-4" />
                예, 삭제합니다
              </button>
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition"
              >
                취소
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
