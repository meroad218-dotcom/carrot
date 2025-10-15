import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Box, Flex, VStack, Heading, Text, Input, Button, Checkbox, Icon, Progress, IconButton } from '@chakra-ui/react';
import { useAuth } from '../contexts/AuthContext';
import { UserPlus, ArrowRight, ArrowLeft, MapPin, Eye, EyeOff, User, Camera, ChevronRight } from 'lucide-react';
import { regions } from '../data/regions';
import { getCurrentRegion } from '../utils/geolocation';
import { supabase } from '../lib/supabase';
import { Field } from '@chakra-ui/react';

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
      let profileImageUrl = formData.profileImageUrl;

      if (selectedFile) {
        const tempUserId = `temp_${Date.now()}`;
        const uploadedUrl = await uploadProfileImage(tempUserId);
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
      setSelectedCity(city);
      setFormData({ ...formData, region });
    } else {
      const newErrors = { ...errors };
      newErrors.region = '위치를 감지할 수 없습니다. 수동으로 선택해주세요.';
      setErrors(newErrors);
    }
  };

  return (
    <Flex
      minH="100vh"
      bgGradient="linear(to-br, blue.50, green.50)"
      align="center"
      justify="center"
      px="4"
      py="8"
    >
      <Box maxW="md" w="full" bg="white" rounded="2xl" shadow="xl" p="8">
        <Box mb="8">
          <Flex justify="space-between" align="center" mb="4">
            <Flex
              align="center"
              justify="center"
              w="12"
              h="12"
              bg="blue.600"
              rounded="xl"
            >
              <Icon fontSize="xl" color="white">
                <UserPlus />
              </Icon>
            </Flex>
            <Text fontSize="sm" color="gray.600">
              {step} / {totalSteps}
            </Text>
          </Flex>
          <Progress.Root value={progress} mb="6" colorPalette="blue">
            <Progress.Track>
              <Progress.Range />
            </Progress.Track>
          </Progress.Root>
          <Heading size="3xl" color="gray.900">
            회원가입
          </Heading>
        </Box>

        <VStack gap="6">
          {step === 1 && (
            <>
              <Field label="이메일" required invalid={!!errors.email} errorText={errors.email}>
                <Input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="your@email.com"
                  size="lg"
                />
              </Field>

              <Field label="비밀번호" required invalid={!!errors.password} errorText={errors.password}>
                <Flex position="relative" w="full">
                  <Input
                    type={showPassword ? 'text' : 'password'}
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    placeholder="숫자, 문자, 특수문자 8자 이상"
                    size="lg"
                    pr="12"
                  />
                  <IconButton
                    onClick={() => setShowPassword(!showPassword)}
                    position="absolute"
                    right="2"
                    top="50%"
                    transform="translateY(-50%)"
                    variant="ghost"
                    size="sm"
                    aria-label="Toggle password"
                  >
                    <Icon>
                      {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                    </Icon>
                  </IconButton>
                </Flex>
              </Field>

              <Field label="비밀번호 확인" required invalid={!!errors.confirmPassword} errorText={errors.confirmPassword}>
                <Flex position="relative" w="full">
                  <Input
                    type={showConfirmPassword ? 'text' : 'password'}
                    value={formData.confirmPassword}
                    onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                    placeholder="비밀번호를 다시 입력하세요"
                    size="lg"
                    pr="12"
                  />
                  <IconButton
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    position="absolute"
                    right="2"
                    top="50%"
                    transform="translateY(-50%)"
                    variant="ghost"
                    size="sm"
                    aria-label="Toggle confirm password"
                  >
                    <Icon>
                      {showConfirmPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                    </Icon>
                  </IconButton>
                </Flex>
              </Field>

              <Field label="닉네임" required invalid={!!errors.nickname} errorText={errors.nickname || (nicknameChecked && !errors.nickname ? '사용 가능한 닉네임입니다' : '')}>
                <Flex gap="2" w="full">
                  <Input
                    type="text"
                    value={formData.nickname}
                    onChange={(e) => {
                      setFormData({ ...formData, nickname: e.target.value });
                      setNicknameChecked(false);
                    }}
                    maxLength={8}
                    placeholder="특수문자 제외, 최대 8자"
                    size="lg"
                    flex="1"
                  />
                  <Button
                    onClick={handleCheckNickname}
                    disabled={!formData.nickname || !validateNickname(formData.nickname)}
                    variant="outline"
                    size="lg"
                    flexShrink="0"
                  >
                    중복확인
                  </Button>
                </Flex>
              </Field>
            </>
          )}

          {step === 2 && (
            <>
              <VStack mb="6" w="full">
                <Box as="label" position="relative" cursor="pointer" role="group">
                  <Box position="relative">
                    {!previewUrl ? (
                      <Flex
                        w="24"
                        h="24"
                        bg="blue.100"
                        rounded="full"
                        align="center"
                        justify="center"
                      >
                        <Icon fontSize="3xl" color="blue.600">
                          <User />
                        </Icon>
                      </Flex>
                    ) : (
                      <Box w="24" h="24" rounded="full" overflow="hidden">
                        <img
                          src={previewUrl}
                          alt="프로필 미리보기"
                          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                        />
                      </Box>
                    )}
                    <Flex
                      position="absolute"
                      bottom="0"
                      right="0"
                      w="8"
                      h="8"
                      bg="blue.600"
                      rounded="full"
                      align="center"
                      justify="center"
                      borderWidth="2px"
                      borderColor="white"
                      _groupHover={{ bg: 'blue.700' }}
                    >
                      <Icon fontSize="md" color="white">
                        <Camera />
                      </Icon>
                    </Flex>
                  </Box>
                  <input
                    type="file"
                    hidden
                    accept="image/*"
                    onChange={handleFileSelect}
                  />
                </Box>
                <Heading size="2xl" color="gray.900" mt="4">
                  프로필 설정
                </Heading>
                <Text fontSize="sm" color="gray.600">
                  프로필을 꾸며보세요 (선택사항)
                </Text>
              </VStack>

              <Field label="프로필 소개">
                <textarea
                  value={formData.profileDescription}
                  onChange={(e) => setFormData({ ...formData, profileDescription: e.target.value })}
                  rows={3}
                  maxLength={200}
                  placeholder="자신을 소개해주세요"
                  style={{
                    width: '100%',
                    padding: '0.75rem 1rem',
                    border: '1px solid #e5e7eb',
                    borderRadius: '0.5rem',
                    fontSize: '1rem',
                    resize: 'none',
                  }}
                />
                <Text fontSize="xs" color="gray.500" mt="1" textAlign="right">
                  {formData.profileDescription.length} / 200
                </Text>
              </Field>

              <Box w="full" p="4" bg="gray.50" rounded="lg">
                <Checkbox
                  checked={formData.emailNotifications}
                  onCheckedChange={(e) =>
                    setFormData({ ...formData, emailNotifications: e.checked as boolean })
                  }
                  colorPalette="blue"
                >
                  <VStack align="start" gap="1">
                    <Text fontWeight="medium" color="gray.900">
                      이메일 알림 허용
                    </Text>
                    <Text fontSize="sm" color="gray.600">
                      관심 키워드와 관련된 새로운 소식을 이메일로 받아보세요
                    </Text>
                  </VStack>
                </Checkbox>
              </Box>
            </>
          )}

          {step === 3 && (
            <Field label="관심 지역" required invalid={!!errors.region} errorText={errors.region}>
              <Flex justify="space-between" align="center" mb="2">
                <Button
                  onClick={handleDetectLocation}
                  disabled={detectingLocation}
                  variant="ghost"
                  colorPalette="blue"
                  size="sm"
                >
                  <Icon fontSize="md">
                    <MapPin />
                  </Icon>
                  {detectingLocation ? '감지 중...' : '현재 위치'}
                </Button>
              </Flex>
              <select
                value={selectedCity}
                onChange={(e) => {
                  setSelectedCity(e.target.value);
                  setFormData({ ...formData, region: '' });
                }}
                style={{
                  width: '100%',
                  padding: '0.75rem 1rem',
                  border: '1px solid #e5e7eb',
                  borderRadius: '0.5rem',
                  fontSize: '1rem',
                  marginBottom: '0.75rem',
                }}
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
              )}
            </Field>
          )}

          <VStack gap="3" w="full">
            {step === 2 && (
              <Flex justify="flex-end" w="full">
                <Button
                  onClick={handleNext}
                  disabled={loading}
                  variant="ghost"
                  colorPalette="gray"
                  size="sm"
                >
                  건너뛰기
                  <Icon ml="1">
                    <ChevronRight />
                  </Icon>
                </Button>
              </Flex>
            )}
            <Flex gap="3" w="full">
              {step > 1 && (
                <Button
                  onClick={() => setStep(step - 1)}
                  variant="outline"
                  flex="1"
                  size="lg"
                >
                  <Icon fontSize="lg">
                    <ArrowLeft />
                  </Icon>
                  이전
                </Button>
              )}
              <Button
                onClick={handleNext}
                disabled={
                  loading ||
                  (step === 1 && !isStep1Valid()) ||
                  (step === 3 && !isStep3Valid())
                }
                colorPalette="blue"
                flex="1"
                size="lg"
                loading={loading}
              >
                {loading ? (uploadingImage ? '업로드 중...' : '처리 중...') : step === totalSteps ? '가입완료' : '다음'}
                {step < totalSteps && <Icon ml="1" fontSize="lg"><ArrowRight /></Icon>}
              </Button>
            </Flex>
          </VStack>

          <Flex justify="center" gap="1">
            <Text color="gray.600">이미 계정이 있으신가요?</Text>
            <Link to="/login">
              <Text color="blue.600" fontWeight="medium" _hover={{ color: 'blue.700' }}>
                로그인
              </Text>
            </Link>
          </Flex>
        </VStack>
      </Box>
    </Flex>
  );
}
