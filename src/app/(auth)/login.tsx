import { useRouter } from 'expo-router';
import { useCallback } from 'react';
import { LoginScreen } from '@/features/auth/components/LoginScreen';

export default function Login() {
  const router = useRouter();

  const handleSuccess = useCallback(() => {
    router.replace('/(drawer)/(tabs)');
  }, [router]);

  const handleGoToRegister = useCallback(() => {
    router.push('/(auth)/register');
  }, [router]);

  return (
    <LoginScreen onSuccess={handleSuccess} onGoToRegister={handleGoToRegister} />
  );
}
