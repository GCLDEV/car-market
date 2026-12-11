import React from 'react';
import { Text } from 'react-native';
import { renderRouter, screen } from 'expo-router/testing-library';
import { QueryClientProvider } from '@tanstack/react-query';

jest.unmock('expo-router');

import Index from '@/app/index';
import ProfilePage from '@/app/profile';
import NotificationsPage from '@/app/(drawer)/notifications';
import SearchTab from '@/app/(drawer)/(tabs)/search';
import { useAuthStore } from '@/features/auth/stores/authStore';
import { useOnboardingStore } from '@/features/onboarding/stores/onboardingStore';
import { buildSeller, buildUser } from '@test-utils/factories';
import { resetAllStores } from '@test-utils/resetStores';
import { createTestQueryClient } from '@test-utils/render';
import { GluestackUIProvider } from '@/shared/components/ui/gluestack-ui-provider';

const OnboardingStub = () => <Text>Onboarding</Text>;
const LoginStub = () => <Text>Login</Text>;
const TabsStub = () => <Text>Tabs</Text>;
const ProfileStub = () => <Text>Profile</Text>;

function Wrapper({ children }: { children: React.ReactNode }) {
  return (
    <QueryClientProvider client={createTestQueryClient()}>
      <GluestackUIProvider mode="dark">{children}</GluestackUIProvider>
    </QueryClientProvider>
  );
}

const routes = {
  index: Index,
  onboarding: OnboardingStub,
  profile: ProfilePage,
  '(auth)/login': LoginStub,
  '(drawer)/(tabs)/index': TabsStub,
  '(drawer)/(tabs)/profile': ProfileStub,
  '(drawer)/(tabs)/search': SearchTab,
  '(drawer)/notifications': NotificationsPage,
};

describe('app routes', () => {
  beforeEach(async () => {
    await resetAllStores();
  });

  it('redirects to onboarding on first launch', async () => {
    await renderRouter(routes, { initialUrl: '/', wrapper: Wrapper });

    expect(await screen.findByText('Onboarding')).toBeOnTheScreen();
  });

  it('redirects to login when onboarding is complete but the user is logged out', async () => {
    useOnboardingStore.getState().completeOnboarding();

    await renderRouter(routes, { initialUrl: '/', wrapper: Wrapper });

    expect(await screen.findByText('Login')).toBeOnTheScreen();
  });

  it('redirects to the tabs when the user is authenticated', async () => {
    useOnboardingStore.getState().completeOnboarding();
    useAuthStore.getState().setAuth('token-123', buildUser());

    await renderRouter(routes, { initialUrl: '/', wrapper: Wrapper });

    expect(await screen.findByText('Tabs')).toBeOnTheScreen();
  });

  it('protects the profile route', async () => {
    await renderRouter(routes, { initialUrl: '/profile', wrapper: Wrapper });

    expect(await screen.findByText('Login')).toBeOnTheScreen();
  });

  it('shows the profile when authenticated', async () => {
    useAuthStore.getState().setAuth('token-123', buildSeller());

    await renderRouter(routes, { initialUrl: '/profile', wrapper: Wrapper });

    expect(await screen.findByText('Sair da conta')).toBeOnTheScreen();
  });

  it('protects notifications behind onboarding', async () => {
    await renderRouter(routes, { initialUrl: '/notifications', wrapper: Wrapper });

    expect(await screen.findByText('Onboarding')).toBeOnTheScreen();
  });

  it('shows notifications when authenticated and onboarded', async () => {
    useOnboardingStore.getState().completeOnboarding();
    useAuthStore.getState().setAuth('token-123', buildUser());

    await renderRouter(routes, { initialUrl: '/notifications', wrapper: Wrapper });

    expect(await screen.findByText('Nova mensagem')).toBeOnTheScreen();
  });

  it('redirects the search tab to the home tab', async () => {
    useOnboardingStore.getState().completeOnboarding();
    useAuthStore.getState().setAuth('token-123', buildUser());

    await renderRouter(routes, { initialUrl: '/search', wrapper: Wrapper });

    expect(await screen.findByText('Tabs')).toBeOnTheScreen();
  });
});
