import { Redirect } from 'expo-router';
import { Text } from '@/shared/components/ui/text';
import { Heading } from '@/shared/components/ui/heading';
import { VStack } from '@/shared/components/ui/vstack';
import { Box } from '@/shared/components/ui/box';
import { useOnboardingStore } from '@/features/onboarding/stores/onboardingStore';
import { useAuthStore } from '@/features/auth/stores/authStore';

export default function Home() {
  const hasCompletedOnboarding = useOnboardingStore((s) => s.hasCompleted);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  if (!hasCompletedOnboarding) {
    return <Redirect href="/onboarding" />;
  }

  if (!isAuthenticated) {
    return <Redirect href="/(auth)/login" />;
  }

  return (
    <Box className="flex-1 bg-background-0 items-center justify-center">
      <VStack space="md" className="items-center">
        <Heading size="2xl" className="text-typography-950">
          Car Market
        </Heading>
        <Text className="text-typography-400">
          Bem-vindo ao app!
        </Text>
      </VStack>
    </Box>
  );
}
