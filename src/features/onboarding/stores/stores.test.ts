import { useOnboardingStore } from './onboardingStore';
import { useThemeStore } from '@/features/theme/stores/themeStore';
import { resetAllStores } from '@test-utils/resetStores';

describe('onboardingStore', () => {
  beforeEach(async () => {
    await resetAllStores();
  });

  it('starts incomplete', () => {
    expect(useOnboardingStore.getState().hasCompleted).toBe(false);
  });

  it('marks onboarding as complete', () => {
    useOnboardingStore.getState().completeOnboarding();

    expect(useOnboardingStore.getState().hasCompleted).toBe(true);
  });
});

describe('themeStore', () => {
  beforeEach(async () => {
    await resetAllStores();
  });

  it('defaults to dark mode', () => {
    expect(useThemeStore.getState().mode).toBe('dark');
  });

  it('changes the theme mode', () => {
    useThemeStore.getState().setMode('light');
    expect(useThemeStore.getState().mode).toBe('light');

    useThemeStore.getState().setMode('system');
    expect(useThemeStore.getState().mode).toBe('system');
  });
});
