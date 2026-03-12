import { Redirect } from 'expo-router';
import { useOnboardingStore } from '@/features/onboarding/stores/onboardingStore';
import { useAuthStore } from '@/features/auth/stores/authStore';
import { SearchScreen } from '@/features/cars/components/SearchScreen';

export default function SearchTab() {
  const hasCompletedOnboarding = useOnboardingStore((s) => s.hasCompleted);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  if (!hasCompletedOnboarding) return <Redirect href="/onboarding" />;
  if (!isAuthenticated) return <Redirect href="/(auth)/login" />;

  return <SearchScreen showBackButton={false} />;
}
