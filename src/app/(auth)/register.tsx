import { useRouter } from 'expo-router';
import { useCallback } from 'react';
import { RegisterScreen } from '@/features/auth/components/RegisterScreen';

export default function Register() {
  const router = useRouter();

  const handleSuccess = useCallback(() => {
    router.replace('/(drawer)/(tabs)');
  }, [router]);

  const handleGoToLogin = useCallback(() => {
    router.back();
  }, [router]);

  return (
    <RegisterScreen onSuccess={handleSuccess} onGoToLogin={handleGoToLogin} />
  );
}
