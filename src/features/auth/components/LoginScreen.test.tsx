import { fireEvent, screen, waitFor } from '@testing-library/react-native';
import { LoginScreen } from './LoginScreen';
import { renderWithProviders } from '@test-utils/render';
import { resetAllStores } from '@test-utils/resetStores';
import { useAuthStore } from '../stores/authStore';

describe('LoginScreen', () => {
  beforeEach(async () => {
    await resetAllStores();
  });

  it('renders the login form', async () => {
    await renderWithProviders(
      <LoginScreen onSuccess={jest.fn()} onGoToRegister={jest.fn()} />,
    );

    expect(screen.getByText('Entre na sua conta')).toBeOnTheScreen();
    expect(screen.getByPlaceholderText('seu@email.com')).toBeOnTheScreen();
    expect(screen.getByPlaceholderText('Sua senha')).toBeOnTheScreen();
    expect(screen.getByText('Entrar')).toBeOnTheScreen();
  });

  it('shows validation errors for empty fields', async () => {
    await renderWithProviders(
      <LoginScreen onSuccess={jest.fn()} onGoToRegister={jest.fn()} />,
    );

    await fireEvent.press(screen.getByText('Entrar'));

    expect(await screen.findByText('E-mail é obrigatório')).toBeOnTheScreen();
    expect(screen.getByText('Senha é obrigatória')).toBeOnTheScreen();
  });

  it('rejects a malformed email', async () => {
    await renderWithProviders(
      <LoginScreen onSuccess={jest.fn()} onGoToRegister={jest.fn()} />,
    );

    await fireEvent.changeText(
      screen.getByPlaceholderText('seu@email.com'),
      'not-an-email',
    );
    await fireEvent.changeText(
      screen.getByPlaceholderText('Sua senha'),
      'Senha@123',
    );
    await fireEvent.press(screen.getByText('Entrar'));

    expect(await screen.findByText('E-mail inválido')).toBeOnTheScreen();
  });

  it('authenticates and calls onSuccess with valid credentials', async () => {
    const onSuccess = jest.fn();
    await renderWithProviders(
      <LoginScreen onSuccess={onSuccess} onGoToRegister={jest.fn()} />,
    );

    await fireEvent.changeText(
      screen.getByPlaceholderText('seu@email.com'),
      'MARIA@example.com',
    );
    await fireEvent.changeText(
      screen.getByPlaceholderText('Sua senha'),
      'Senha@123',
    );
    await fireEvent.press(screen.getByText('Entrar'));

    await waitFor(() => expect(onSuccess).toHaveBeenCalledTimes(1));
    expect(useAuthStore.getState().user?.email).toBe('maria@example.com');
  });

  it('shows the API error when credentials are invalid', async () => {
    const onSuccess = jest.fn();
    await renderWithProviders(
      <LoginScreen onSuccess={onSuccess} onGoToRegister={jest.fn()} />,
    );

    await fireEvent.changeText(
      screen.getByPlaceholderText('seu@email.com'),
      'maria@example.com',
    );
    await fireEvent.changeText(
      screen.getByPlaceholderText('Sua senha'),
      'wrong-password',
    );
    await fireEvent.press(screen.getByText('Entrar'));

    expect(await screen.findByText('Credenciais inválidas')).toBeOnTheScreen();
    expect(onSuccess).not.toHaveBeenCalled();
  });

  it('navigates to registration', async () => {
    const onGoToRegister = jest.fn();
    await renderWithProviders(
      <LoginScreen onSuccess={jest.fn()} onGoToRegister={onGoToRegister} />,
    );

    await fireEvent.press(screen.getByText('Criar conta'));

    expect(onGoToRegister).toHaveBeenCalledTimes(1);
  });
});
