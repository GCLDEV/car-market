import { Text } from 'react-native';
import { act, screen, waitFor } from '@testing-library/react-native';
import { StoreHydrationGate } from './StoreHydrationGate';
import { renderWithProviders } from '@test-utils/render';
import { resetAllStores } from '@test-utils/resetStores';
import { useAuthStore } from '@/features/auth/stores/authStore';
import { useOnboardingStore } from '@/features/onboarding/stores/onboardingStore';
import { useThemeStore } from '@/features/theme/stores/themeStore';

describe('StoreHydrationGate', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('renders the children after the stores are hydrated', async () => {
    await resetAllStores();

    await renderWithProviders(
      <StoreHydrationGate>
        <Text>app-ready</Text>
      </StoreHydrationGate>,
    );

    expect(await screen.findByText('app-ready')).toBeOnTheScreen();
  });

  it('shows a spinner until all stores finish hydrating', async () => {
    await resetAllStores();
    const authCallbacks: Array<(state: never) => void> = [];
    const onboardingCallbacks: Array<(state: never) => void> = [];
    const themeCallbacks: Array<(state: never) => void> = [];

    jest.spyOn(useAuthStore.persist, 'hasHydrated').mockReturnValue(false);
    jest.spyOn(useOnboardingStore.persist, 'hasHydrated').mockReturnValue(false);
    jest.spyOn(useThemeStore.persist, 'hasHydrated').mockReturnValue(false);
    jest.spyOn(useAuthStore.persist, 'onFinishHydration').mockImplementation((cb) => {
      authCallbacks.push(cb);
      return () => {};
    });
    jest
      .spyOn(useOnboardingStore.persist, 'onFinishHydration')
      .mockImplementation((cb) => {
        onboardingCallbacks.push(cb);
        return () => {};
      });
    jest.spyOn(useThemeStore.persist, 'onFinishHydration').mockImplementation((cb) => {
      themeCallbacks.push(cb);
      return () => {};
    });

    await renderWithProviders(
      <StoreHydrationGate>
        <Text>app-ready</Text>
      </StoreHydrationGate>,
    );

    expect(screen.queryByText('app-ready')).toBeNull();
    expect(screen.getByLabelText('loading')).toBeOnTheScreen();

    await act(async () => {
      authCallbacks.forEach((cb) => cb(undefined as never));
    });
    expect(screen.queryByText('app-ready')).toBeNull();

    await act(async () => {
      onboardingCallbacks.forEach((cb) => cb(undefined as never));
      themeCallbacks.forEach((cb) => cb(undefined as never));
    });

    await waitFor(() => expect(screen.getByText('app-ready')).toBeOnTheScreen());
  });
});
