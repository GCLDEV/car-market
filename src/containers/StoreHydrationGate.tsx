import React, { useEffect, useState } from 'react';
import { Box } from '@/shared/components/ui/box';
import { Spinner } from '@/shared/components/ui/spinner';
import { useAuthStore } from '@/features/auth/stores/authStore';
import { useOnboardingStore } from '@/features/onboarding/stores/onboardingStore';

interface StoreHydrationGateProps {
  children: React.ReactNode;
}

export function StoreHydrationGate({ children }: StoreHydrationGateProps) {
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    let authDone = false;
    let onboardingDone = false;

    const check = () => {
      if (authDone && onboardingDone) setHydrated(true);
    };

    const unsubAuth = 'persist' in useAuthStore
      ? (useAuthStore as { persist: { onFinishHydration: (cb: () => void) => () => void } }).persist.onFinishHydration(() => {
          authDone = true;
          check();
        })
      : () => {};

    const unsubOnboarding = 'persist' in useOnboardingStore
      ? (useOnboardingStore as { persist: { onFinishHydration: (cb: () => void) => () => void } }).persist.onFinishHydration(() => {
          onboardingDone = true;
          check();
        })
      : () => {};

    if ('persist' in useAuthStore && (useAuthStore as { persist: { hasHydrated: () => boolean } }).persist.hasHydrated()) authDone = true;
    if ('persist' in useOnboardingStore && (useOnboardingStore as { persist: { hasHydrated: () => boolean } }).persist.hasHydrated()) onboardingDone = true;
    check();

    return () => {
      unsubAuth?.();
      unsubOnboarding?.();
    };
  }, []);

  if (!hydrated) {
    return (
      <Box className="flex-1 bg-background-0 items-center justify-center">
        <Spinner size="large" color="#0DA6F2" />
      </Box>
    );
  }

  return <>{children}</>;
}
