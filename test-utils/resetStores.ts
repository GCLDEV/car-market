import AsyncStorage from '@react-native-async-storage/async-storage';
import { api } from '@/shared/services/api';
import { useAuthStore } from '@/features/auth/stores/authStore';
import { useFavoritesStore } from '@/features/favorites/stores/favoritesStore';
import { useOnboardingStore } from '@/features/onboarding/stores/onboardingStore';
import { useThemeStore } from '@/features/theme/stores/themeStore';

const AUTH_INITIAL = { token: null, user: null, isAuthenticated: false };
const FAVORITES_INITIAL = { ids: [] as string[] };
const ONBOARDING_INITIAL = { hasCompleted: false };
const THEME_INITIAL = { mode: 'dark' as const };

/**
 * Restores every Zustand store to its initial state and clears persisted data.
 * Call in `afterEach` for tests that render the app or mutate global state.
 */
export async function resetAllStores() {
  await AsyncStorage.clear();
  await Promise.all([
    useAuthStore.persist?.clearStorage(),
    useFavoritesStore.persist?.clearStorage(),
    useOnboardingStore.persist?.clearStorage(),
    useThemeStore.persist?.clearStorage(),
  ]);
  useAuthStore.setState(AUTH_INITIAL);
  useFavoritesStore.setState(FAVORITES_INITIAL);
  useOnboardingStore.setState(ONBOARDING_INITIAL);
  useThemeStore.setState(THEME_INITIAL);
  delete api.defaults.headers.common.Authorization;
}

export {
  AUTH_INITIAL,
  FAVORITES_INITIAL,
  ONBOARDING_INITIAL,
  THEME_INITIAL,
};
