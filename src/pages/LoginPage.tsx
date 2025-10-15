import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Box, Container, Flex, VStack, Heading, Text, Input, Button, Checkbox, Icon } from '@chakra-ui/react';
import { useAuth } from '../contexts/AuthContext';
import { LogIn } from 'lucide-react';
import { Field } from '@chakra-ui/react';

export function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberEmail, setRememberEmail] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { signIn } = useAuth();
  const navigate = useNavigate();

  const validatePassword = (pwd: string): boolean => {
    const hasNumber = /\d/.test(pwd);
    const hasLetter = /[a-zA-Z]/.test(pwd);
    const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(pwd);
    return pwd.length >= 8 && hasNumber && hasLetter && hasSpecial;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!email || !password) {
      setError('모든 필드를 입력해주세요');
      return;
    }

    if (!validatePassword(password)) {
      setError('비밀번호는 8자 이상, 숫자, 문자, 특수문자를 포함해야 합니다');
      return;
    }

    setLoading(true);
    const { error: signInError, profile } = await signIn(email, password);
    setLoading(false);

    if (signInError) {
      setError('로그인에 실패했습니다. 이메일과 비밀번호를 확인해주세요');
    } else {
      if (rememberEmail) {
        localStorage.setItem('rememberedEmail', email);
      } else {
        localStorage.removeItem('rememberedEmail');
      }

      if (profile?.is_admin === true) {
        navigate('/admin');
      } else {
        navigate('/');
      }
    }
  };

  React.useEffect(() => {
    const saved = localStorage.getItem('rememberedEmail');
    if (saved) {
      setEmail(saved);
      setRememberEmail(true);
    }
  }, []);

  return (
    <Flex
      minH="100vh"
      bgGradient="linear(to-br, blue.50, green.50)"
      align="center"
      justify="center"
      px="4"
    >
      <Box maxW="md" w="full" bg="white" rounded="2xl" shadow="xl" p="8">
        <VStack mb="8">
          <Flex
            align="center"
            justify="center"
            w="16"
            h="16"
            bg="blue.600"
            rounded="2xl"
            mb="4"
          >
            <Icon fontSize="2xl" color="white">
              <LogIn />
            </Icon>
          </Flex>
          <Heading size="4xl" color="gray.900" mb="2">
            날좋아하니?당근
          </Heading>
          <Text color="gray.600">지역 소식을 한눈에</Text>
        </VStack>

        <Box as="form" onSubmit={handleSubmit}>
          <VStack gap="6">
            <Field label="이메일" required>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="your@email.com"
                size="lg"
              />
            </Field>

            <Field label="비밀번호" required>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="숫자, 문자, 특수문자 8자 이상"
                size="lg"
              />
            </Field>

            <Flex w="full" justify="space-between" align="center">
              <Checkbox
                checked={rememberEmail}
                onCheckedChange={(e) => setRememberEmail(e.checked as boolean)}
                colorPalette="blue"
              >
                <Text fontSize="sm" color="gray.600">
                  이메일 저장
                </Text>
              </Checkbox>
              <Link to="/reset-password">
                <Text fontSize="sm" color="blue.600" _hover={{ color: 'blue.700' }}>
                  비밀번호 찾기
                </Text>
              </Link>
            </Flex>

            {error && (
              <Box
                w="full"
                p="3"
                bg="red.50"
                borderWidth="1px"
                borderColor="red.200"
                rounded="lg"
              >
                <Text fontSize="sm" color="red.600">
                  {error}
                </Text>
              </Box>
            )}

            <Button
              type="submit"
              disabled={loading}
              w="full"
              colorPalette="blue"
              size="lg"
              loading={loading}
            >
              {loading ? '로그인 중...' : '로그인'}
            </Button>

            <Flex justify="center" gap="1">
              <Text color="gray.600">계정이 없으신가요?</Text>
              <Link to="/signup">
                <Text color="blue.600" fontWeight="medium" _hover={{ color: 'blue.700' }}>
                  회원가입
                </Text>
              </Link>
            </Flex>
          </VStack>
        </Box>
      </Box>
    </Flex>
  );
}
