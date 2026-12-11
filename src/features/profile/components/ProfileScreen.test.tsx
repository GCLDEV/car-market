import { fireEvent, screen } from '@testing-library/react-native';
import { ProfileScreen } from './ProfileScreen';
import { renderWithProviders } from '@test-utils/render';
import { resetAllStores } from '@test-utils/resetStores';
import { useAuthStore } from '@/features/auth/stores/authStore';
import { useThemeStore } from '@/features/theme/stores/themeStore';
import { buildUser } from '@test-utils/factories';
import { mockRouter } from '@test-utils/routerMock';

describe('ProfileScreen', () => {
  beforeEach(async () => {
    await resetAllStores();
    useAuthStore.getState().setAuth(
      'token-123',
      buildUser({
        name: 'Maria Oliveira',
        email: 'maria@example.com',
        phone: '(11) 99999-1234',
      }),
    );
  });

  it('shows the user data', async () => {
    await renderWithProviders(<ProfileScreen inTabLayout />);

    expect(screen.getByText('Maria Oliveira')).toBeOnTheScreen();
    expect(screen.getByText('maria@example.com')).toBeOnTheScreen();
    expect(screen.getByText('(11) 99999-1234')).toBeOnTheScreen();
  });

  it('changes the theme', async () => {
    await renderWithProviders(<ProfileScreen inTabLayout />);

    await fireEvent.press(screen.getByText('Claro'));
    expect(useThemeStore.getState().mode).toBe('light');

    await fireEvent.press(screen.getByText('Sistema'));
    expect(useThemeStore.getState().mode).toBe('system');
  });

  it('navigates to the edit screen', async () => {
    await renderWithProviders(<ProfileScreen inTabLayout />);

    await fireEvent.press(screen.getByText('Editar perfil'));

    expect(mockRouter.push).toHaveBeenCalledWith('/profile/edit');
  });

  it('logs out and redirects to login', async () => {
    await renderWithProviders(<ProfileScreen inTabLayout />);

    await fireEvent.press(screen.getByText('Sair da conta'));

    expect(useAuthStore.getState().isAuthenticated).toBe(false);
    expect(mockRouter.replace).toHaveBeenCalledWith('/(auth)/login');
  });
});
