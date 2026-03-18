import { Redirect } from 'expo-router';
import { useOnboardingStore } from '@/features/onboarding/stores/onboardingStore';
import { useAuthStore } from '@/features/auth/stores/authStore';
import { NotificationsScreen } from '@/features/notifications/components/NotificationsScreen';

export default function NotificationsPage() {
  const hasCompletedOnboarding = useOnboardingStore((s) => s.hasCompleted);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  if (!hasCompletedOnboarding) return <Redirect href="/onboarding" />;
  if (!isAuthenticated) return <Redirect href="/(auth)/login" />;

  return <NotificationsScreen />;
}
