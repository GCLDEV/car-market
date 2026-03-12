import { Redirect } from 'expo-router';
import { useOnboardingStore } from '@/features/onboarding/stores/onboardingStore';
import { useAuthStore } from '@/features/auth/stores/authStore';
import { HomeScreen } from '@/features/home/components/HomeScreen';
import { SellerHomeScreen } from '@/features/seller/components/SellerHomeScreen';

export default function HomeTab() {
  const hasCompletedOnboarding = useOnboardingStore((s) => s.hasCompleted);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const user = useAuthStore((s) => s.user);

  if (!hasCompletedOnboarding) {
    return <Redirect href="/onboarding" />;
  }

  if (!isAuthenticated) {
    return <Redirect href="/(auth)/login" />;
  }

  const isSeller = user?.role === 'SELLER' || user?.role === 'ADMIN';

  return isSeller ? <SellerHomeScreen /> : <HomeScreen />;
}
