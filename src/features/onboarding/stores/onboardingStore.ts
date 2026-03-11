import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { asyncStorage } from '@/shared/storage/asyncStorage';

interface OnboardingStore {
  hasCompleted: boolean;
  completeOnboarding: () => void;
}

export const useOnboardingStore = create<OnboardingStore>()(
  persist(
    (set) => ({
      hasCompleted: false,
      completeOnboarding: () => set({ hasCompleted: true }),
    }),
    {
      name: 'car-market-onboarding',
      storage: createJSONStorage(() => asyncStorage),
      partialize: (state) => ({ hasCompleted: state.hasCompleted }),
    },
  ),
);
