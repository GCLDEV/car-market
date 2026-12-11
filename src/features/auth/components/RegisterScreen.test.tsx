import { fireEvent, screen, waitFor } from '@testing-library/react-native';
import { RegisterScreen } from './RegisterScreen';
import { renderWithProviders } from '@test-utils/render';
import { resetAllStores } from '@test-utils/resetStores';
import { useAuthStore } from '../stores/authStore';

async function fillFirstStep() {
  await fireEvent.changeText(screen.getByPlaceholderText('João Silva'), 'Maria Oliveira');
  await fireEvent.changeText(
    screen.getByPlaceholderText('seu@email.com'),
    'maria@example.com',
  );
  await fireEvent.press(screen.getByText('Continuar'));
}

async function fillPasswordStep() {
  await fireEvent.changeText(
    screen.getByPlaceholderText('Mínimo 8 caracteres'),
    'Senha@123',
  );
  await fireEvent.changeText(
    screen.getByPlaceholderText('Repita a senha'),
    'Senha@123',
  );
  await fireEvent.press(screen.getByText('Continuar'));
}

describe('RegisterScreen', () => {
  beforeEach(async () => {
    await resetAllStores();
  });

  it('starts on the identity step', async () => {
    await renderWithProviders(
      <RegisterScreen onSuccess={jest.fn()} onGoToLogin={jest.fn()} />,
    );

    expect(screen.getByText('Quem é você?')).toBeOnTheScreen();
    expect(screen.getByPlaceholderText('João Silva')).toBeOnTheScreen();
  });

  it('does not advance with an invalid email', async () => {
    await renderWithProviders(
      <RegisterScreen onSuccess={jest.fn()} onGoToLogin={jest.fn()} />,
    );

    await fireEvent.changeText(screen.getByPlaceholderText('João Silva'), 'Maria');
    await fireEvent.changeText(
      screen.getByPlaceholderText('seu@email.com'),
      'invalid',
    );
    await fireEvent.press(screen.getByText('Continuar'));

    expect(await screen.findByText('E-mail inválido')).toBeOnTheScreen();
    expect(screen.getByText('Quem é você?')).toBeOnTheScreen();
  });

  it('advances through the steps and registers the user', async () => {
    const onSuccess = jest.fn();
    await renderWithProviders(
      <RegisterScreen onSuccess={onSuccess} onGoToLogin={jest.fn()} />,
    );

    await fillFirstStep();
    expect(await screen.findByText('Crie sua senha')).toBeOnTheScreen();

    await fillPasswordStep();
    expect(await screen.findByText('Quase lá!')).toBeOnTheScreen();

    await fireEvent.press(screen.getByText('Criar conta'));

    await waitFor(() => expect(onSuccess).toHaveBeenCalledTimes(1));
    expect(useAuthStore.getState().user?.name).toBe('Maria Oliveira');
  });

  it('goes back to the previous step', async () => {
    await renderWithProviders(
      <RegisterScreen onSuccess={jest.fn()} onGoToLogin={jest.fn()} />,
    );

    await fillFirstStep();
    expect(await screen.findByText('Crie sua senha')).toBeOnTheScreen();

    await fireEvent.press(screen.getByTestId('register-back'));

    expect(await screen.findByText('Quem é você?')).toBeOnTheScreen();
  });

  it('navigates to login', async () => {
    const onGoToLogin = jest.fn();
    await renderWithProviders(
      <RegisterScreen onSuccess={jest.fn()} onGoToLogin={onGoToLogin} />,
    );

    await fireEvent.press(screen.getByText('Entrar'));

    expect(onGoToLogin).toHaveBeenCalledTimes(1);
  });
});
