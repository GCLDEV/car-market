import { fireEvent, screen } from '@testing-library/react-native';
import type { DrawerContentComponentProps } from 'expo-router/drawer';
import { AppSidebar } from './AppSidebar';
import { renderWithProviders } from '@test-utils/render';
import { resetAllStores } from '@test-utils/resetStores';
import { useAuthStore } from '@/features/auth/stores/authStore';
import { buildUser } from '@test-utils/factories';
import { mockRouter } from '@test-utils/routerMock';

jest.mock('expo-router/drawer', () => {
  const React = require('react');
  const { Pressable, Text, View } = require('react-native');
  return {
    DrawerContentScrollView: ({ children }: { children?: unknown }) =>
      React.createElement(View, null, children),
    DrawerItem: ({ label, onPress }: { label: string; onPress?: () => void }) =>
      React.createElement(Pressable, { onPress }, React.createElement(Text, null, label)),
  };
});

function drawerProps() {
  return {
    navigation: {
      closeDrawer: jest.fn(),
      navigate: jest.fn(),
    },
    state: { routes: [], index: 0, key: 'drawer', routeNames: [], type: 'drawer', stale: false },
    descriptors: {},
    progress: { value: 0 },
  } as unknown as DrawerContentComponentProps;
}

describe('AppSidebar', () => {
  beforeEach(async () => {
    await resetAllStores();
    useAuthStore
      .getState()
      .setAuth('token-123', buildUser({ name: 'Maria Oliveira', email: 'maria@example.com' }));
    jest.clearAllMocks();
  });

  it('shows the user and navigation items', async () => {
    await renderWithProviders(<AppSidebar {...drawerProps()} />);

    expect(screen.getByText('Maria')).toBeOnTheScreen();
    expect(screen.getByText('Início')).toBeOnTheScreen();
    expect(screen.getByText('Favoritos')).toBeOnTheScreen();
    expect(screen.getByText('Conversas')).toBeOnTheScreen();
    expect(screen.getByText('Notificações')).toBeOnTheScreen();
    expect(screen.getByText('Perfil')).toBeOnTheScreen();
  });

  it('navigates to favorites and closes the drawer', async () => {
    const props = drawerProps();
    await renderWithProviders(<AppSidebar {...props} />);

    await fireEvent.press(screen.getByText('Favoritos'));

    expect(props.navigation.closeDrawer).toHaveBeenCalledTimes(1);
    expect(mockRouter.push).toHaveBeenCalledWith('/(drawer)/(tabs)/favorites');
  });

  it('logs out and redirects to login', async () => {
    await renderWithProviders(<AppSidebar {...drawerProps()} />);

    await fireEvent.press(screen.getByText('Sair da conta'));

    expect(useAuthStore.getState().isAuthenticated).toBe(false);
    expect(mockRouter.replace).toHaveBeenCalledWith('/(auth)/login');
  });
});
