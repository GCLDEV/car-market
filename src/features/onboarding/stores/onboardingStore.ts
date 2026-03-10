import { create } from 'zustand';

interface OnboardingStore {
  hasCompleted: boolean;
  completeOnboarding: () => void;
}

export const useOnboardingStore = create<OnboardingStore>((set) => ({
  hasCompleted: false,
  completeOnboarding: () => set({ hasCompleted: true }),
}));
