import { useRouter } from 'expo-router';
import { useCallback } from 'react';
import { OnboardingScreen } from '@/features/onboarding/components/OnboardingScreen';
import { useOnboardingStore } from '@/features/onboarding/stores/onboardingStore';

export default function Onboarding() {
  const router = useRouter();
  const completeOnboarding = useOnboardingStore((s) => s.completeOnboarding);

  const handleComplete = useCallback(() => {
    completeOnboarding();
    router.replace('/');
  }, [completeOnboarding, router]);

  return <OnboardingScreen onComplete={handleComplete} />;
}
