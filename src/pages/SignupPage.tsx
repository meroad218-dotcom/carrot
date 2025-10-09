import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { UserPlus, ArrowRight, ArrowLeft, MapPin, Eye, EyeOff, User, Upload, X } from 'lucide-react';
import { regions } from '../data/regions';
import { getCurrentRegion } from '../utils/geolocation';
import { CustomSelect } from '../components/CustomSelect';
import { supabase } from '../lib/supabase';

export function SignupPage() {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    nickname: '',
    region: '',
    emailNotifications: false,
    profileImageUrl: '',
    profileDescription: '',
  });
  const [errors, setErrors] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    nickname: '',
    region: '',
  });
  const [loading, setLoading] = useState(false);
  const [nicknameChecked, setNicknameChecked] = useState(false);
  const [detectingLocation, setDetectingLocation] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>('');
  const { signUp } = useAuth();
  const navigate = useNavigate();

  const totalSteps = 3;
  const progress = (step / totalSteps) * 100;

  const validateEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const validatePassword = (pwd: string): boolean => {
    const hasNumber = /\d/.test(pwd);
    const hasLetter = /[a-zA-Z]/.test(pwd);
    const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(pwd);
    return pwd.length >= 8 && hasNumber && hasLetter && hasSpecial;
  };

  const validateNickname = (nickname: string): boolean => {
    const hasNoSpecial = /^[a-zA-Z0-9가-힣ㄱ-ㅎㅏ-ㅣ]+$/.test(nickname);
    return hasNoSpecial && nickname.length <= 8 && nickname.length > 0;
  };

  useEffect(() => {
    const newErrors = { ...errors };

    if (step === 1) {
      if (formData.email && !validateEmail(formData.email)) {
        newErrors.email = '올바른 이메일 형식이 아닙니다';
      } else {
        newErrors.email = '';
      }

      if (formData.password && !validatePassword(formData.password)) {
        newErrors.password = '비밀번호는 8자 이상, 숫자, 문자, 특수문자를 포함해야 합니다';
      } else {
        newErrors.password = '';
      }

      if (formData.confirmPassword && formData.password !== formData.confirmPassword) {
        newErrors.confirmPassword = '비밀번호가 일치하지 않습니다';
      } else {
        newErrors.confirmPassword = '';
      }
    } else if (step === 2) {
      if (formData.nickname) {
        const hasSpecial = !/^[a-zA-Z0-9가-힣ㄱ-ㅎㅏ-ㅣ]+$/.test(formData.nickname);
        const isTooLong = formData.nickname.length > 8;

        if (hasSpecial || isTooLong) {
          newErrors.nickname = '닉네임은 특수문자 제외, 최대 8자입니다';
        } else {
          newErrors.nickname = '';
        }
      } else {
        newErrors.nickname = '';
      }
    }

    setErrors(newErrors);
  }, [formData, step]);

  const isStep1Valid = () => {
    return (
      formData.email &&
      validateEmail(formData.email) &&
      formData.password &&
      validatePassword(formData.password) &&
      formData.confirmPassword &&
      formData.password === formData.confirmPassword &&
      formData.nickname &&
      validateNickname(formData.nickname) &&
      nicknameChecked
    );
  };

  const isStep3Valid = () => {
    return formData.region !== '';
  };

  const handleNext = async () => {
    if (step < totalSteps) {
      setStep(step + 1);
    } else {
      await handleSubmit();
    }
  };

  const handleCheckNickname = async () => {
    setNicknameChecked(true);
  };

  const handleSubmit = async () => {
    setLoading(true);
    setUploadingImage(true);

    try {
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: formData.email,
        password: formData.password,
      });

      if (authError) throw authError;
      if (!authData.user) throw new Error('No user returned from signup');

      let profileImageUrl = formData.profileImageUrl;
      if (selectedFile) {
        const uploadedUrl = await uploadProfileImage(authData.user.id);
        if (uploadedUrl) {
          profileImageUrl = uploadedUrl;
        }
      }

      const { error: signUpError } = await signUp(
        formData.email,
        formData.password,
        formData.nickname,
        formData.region,
        formData.emailNotifications,
        profileImageUrl || undefined,
        formData.profileDescription || undefined
      );

      if (signUpError) {
        const newErrors = { ...errors };
        newErrors.email = signUpError.message;
        setErrors(newErrors);
      } else {
        navigate('/');
      }
    } catch (error: any) {
      const newErrors = { ...errors };
      newErrors.email = error.message;
      setErrors(newErrors);
    } finally {
      setLoading(false);
      setUploadingImage(false);
    }
  };

  const [selectedCity, setSelectedCity] = useState('');

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        alert('이미지 파일만 업로드 가능합니다');
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        alert('파일 크기는 5MB 이하여야 합니다');
        return;
      }
      setSelectedFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveFile = () => {
    setSelectedFile(null);
    setPreviewUrl('');
    setFormData({ ...formData, profileImageUrl: '' });
  };

  const uploadProfileImage = async (userId: string): Promise<string | null> => {
    if (!selectedFile) return null;

    try {
      const fileExt = selectedFile.name.split('.').pop();
      const fileName = `${userId}-${Date.now()}.${fileExt}`;
      const filePath = `profiles/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('profile-images')
        .upload(filePath, selectedFile);

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('profile-images')
        .getPublicUrl(filePath);

      return publicUrl;
    } catch (error) {
      console.error('Error uploading image:', error);
      return null;
    }
  };

  const handleDetectLocation = async () => {
    setDetectingLocation(true);
    const region = await getCurrentRegion();
    setDetectingLocation(false);

    if (region) {
      const [city, ...districtParts] = region.split(' ');
      const district = districtParts.join(' ');
      setSelectedCity(city);
      setFormData({ ...formData, region });
    } else {
      const newErrors = { ...errors };
      newErrors.region = '위치를 감지할 수 없습니다. 수동으로 선택해주세요.';
      setErrors(newErrors);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-green-50 flex items-center justify-center px-4 py-8">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8">
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div className="inline-flex items-center justify-center w-12 h-12 bg-blue-600 rounded-xl">
              <UserPlus className="w-6 h-6 text-white" />
            </div>
            <span className="text-sm text-gray-600">
              {step} / {totalSteps}
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2 mb-6">
            <div
              className="bg-blue-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
          <h1 className="text-2xl font-bold text-gray-900">회원가입</h1>
        </div>

        <div className="space-y-6">
          {step === 1 && (
            <>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  이메일 *
                </label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition ${
                    errors.email ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="your@email.com"
                />
                <div className="h-5 mt-1">
                  {errors.email && (
                    <p className="text-sm text-red-600">{errors.email}</p>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  비밀번호 *
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    className={`w-full px-4 py-3 pr-12 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition ${
                      errors.password ? 'border-red-500' : 'border-gray-300'
                    }`}
                    placeholder="숫자, 문자, 특수문자 8자 이상"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700 transition"
                  >
                    {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                  </button>
                </div>
                <div className="h-5 mt-1">
                  {errors.password && (
                    <p className="text-sm text-red-600">{errors.password}</p>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  비밀번호 확인 *
                </label>
                <div className="relative">
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    value={formData.confirmPassword}
                    onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                    className={`w-full px-4 py-3 pr-12 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition ${
                      errors.confirmPassword ? 'border-red-500' : 'border-gray-300'
                    }`}
                    placeholder="비밀번호를 다시 입력하세요"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700 transition"
                  >
                    {showConfirmPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                  </button>
                </div>
                <div className="h-5 mt-1">
                  {errors.confirmPassword && (
                    <p className="text-sm text-red-600">{errors.confirmPassword}</p>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  닉네임 *
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={formData.nickname}
                    onChange={(e) => {
                      setFormData({ ...formData, nickname: e.target.value });
                      setNicknameChecked(false);
                    }}
                    maxLength={8}
                    className={`flex-1 px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition ${
                      errors.nickname ? 'border-red-500' : 'border-gray-300'
                    }`}
                    placeholder="특수문자 제외, 최대 8자"
                  />
                  <button
                    type="button"
                    onClick={handleCheckNickname}
                    disabled={!formData.nickname || !validateNickname(formData.nickname)}
                    className="px-4 py-3 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition whitespace-nowrap disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    중복확인
                  </button>
                </div>
                <div className="h-5 mt-1">
                  {errors.nickname && (
                    <p className="text-sm text-red-600">{errors.nickname}</p>
                  )}
                  {nicknameChecked && !errors.nickname && (
                    <p className="text-sm text-green-600">사용 가능한 닉네임입니다</p>
                  )}
                </div>
              </div>
            </>
          )}

          {step === 2 && (
            <>
              <div className="text-center mb-6">
                <div className="inline-flex items-center justify-center w-20 h-20 bg-blue-100 rounded-full mb-4">
                  <User className="w-10 h-10 text-blue-600" />
                </div>
                <h2 className="text-xl font-semibold text-gray-900 mb-2">프로필 설정</h2>
                <p className="text-sm text-gray-600">프로필을 꾸며보세요 (선택사항)</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  프로필 사진
                </label>
                {!previewUrl ? (
                  <label className="flex flex-col items-center justify-center w-full h-40 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:bg-gray-50 transition">
                    <div className="flex flex-col items-center justify-center pt-5 pb-6">
                      <Upload className="w-10 h-10 text-gray-400 mb-3" />
                      <p className="text-sm text-gray-600 mb-1">클릭하여 사진 선택</p>
                      <p className="text-xs text-gray-500">PNG, JPG (최대 5MB)</p>
                    </div>
                    <input
                      type="file"
                      className="hidden"
                      accept="image/*"
                      onChange={handleFileSelect}
                    />
                  </label>
                ) : (
                  <div className="relative w-full h-40 border-2 border-gray-300 rounded-lg overflow-hidden">
                    <img
                      src={previewUrl}
                      alt="프로필 미리보기"
                      className="w-full h-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={handleRemoveFile}
                      className="absolute top-2 right-2 p-1.5 bg-red-500 text-white rounded-full hover:bg-red-600 transition"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  프로필 소개
                </label>
                <textarea
                  value={formData.profileDescription}
                  onChange={(e) => setFormData({ ...formData, profileDescription: e.target.value })}
                  rows={4}
                  maxLength={200}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition resize-none"
                  placeholder="자신을 소개해주세요"
                />
                <p className="text-xs text-gray-500 mt-1 text-right">
                  {formData.profileDescription.length} / 200
                </p>
              </div>

              <div>
                <label className="flex items-start space-x-3 p-4 bg-gray-50 rounded-lg cursor-pointer hover:bg-gray-100 transition">
                  <input
                    type="checkbox"
                    checked={formData.emailNotifications}
                    onChange={(e) =>
                      setFormData({ ...formData, emailNotifications: e.target.checked })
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
            </>
          )}

          {step === 3 && (
            <>
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-sm font-medium text-gray-700">
                    관심 지역 *
                  </label>
                  <button
                    type="button"
                    onClick={handleDetectLocation}
                    disabled={detectingLocation}
                    className="flex items-center gap-1 text-sm text-blue-600 hover:text-blue-700 font-medium disabled:opacity-50"
                  >
                    <MapPin className="w-4 h-4" />
                    {detectingLocation ? '감지 중...' : '현재 위치'}
                  </button>
                </div>
                <CustomSelect
                  value={selectedCity}
                  onChange={(value) => {
                    setSelectedCity(value);
                    setFormData({ ...formData, region: '' });
                  }}
                  options={[
                    { value: '', label: '시/도 선택' },
                    ...Object.keys(regions).map((city) => ({
                      value: city,
                      label: city,
                    })),
                  ]}
                  placeholder="시/도 선택"
                  className="mb-3"
                />

                {selectedCity && (
                  <CustomSelect
                    value={formData.region}
                    onChange={(value) => setFormData({ ...formData, region: value })}
                    options={[
                      { value: '', label: '구/군 선택' },
                      ...regions[selectedCity as keyof typeof regions]?.map((district) => ({
                        value: `${selectedCity} ${district}`,
                        label: district,
                      })) || [],
                    ]}
                    placeholder="구/군 선택"
                    error={!!errors.region}
                  />
                )}
                <div className="h-5 mt-1">
                  {errors.region && (
                    <p className="text-sm text-red-600">{errors.region}</p>
                  )}
                  {!errors.region && !formData.region && selectedCity && (
                    <p className="text-sm text-gray-600">구/군을 선택해주세요</p>
                  )}
                </div>
              </div>
            </>
          )}

          <div className="space-y-3">
            {step === 2 && (
              <button
                type="button"
                onClick={handleNext}
                disabled={loading}
                className="w-full text-center text-sm text-gray-500 hover:text-gray-700 transition py-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                건너뛰기
              </button>
            )}
            <div className="flex gap-3">
              {step > 1 && (
                <button
                  type="button"
                  onClick={() => setStep(step - 1)}
                  className="flex-1 flex items-center justify-center gap-2 bg-gray-100 text-gray-700 py-3 rounded-lg font-medium hover:bg-gray-200 transition"
                >
                  <ArrowLeft className="w-5 h-5" />
                  이전
                </button>
              )}
              <button
                type="button"
                onClick={handleNext}
                disabled={
                  loading ||
                  (step === 1 && !isStep1Valid()) ||
                  (step === 3 && !isStep3Valid())
                }
                className="flex-1 flex items-center justify-center gap-2 bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (uploadingImage ? '업로드 중...' : '처리 중...') : step === totalSteps ? '가입완료' : '다음'}
                {step < totalSteps && <ArrowRight className="w-5 h-5" />}
              </button>
            </div>
          </div>

          <div className="text-center">
            <span className="text-gray-600">이미 계정이 있으신가요? </span>
            <Link to="/login" className="text-blue-600 font-medium hover:text-blue-700">
              로그인
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
