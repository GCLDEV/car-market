import { fireEvent, screen } from '@testing-library/react-native';
import { CreateCarScreen } from './CreateCarScreen';
import { renderWithProviders } from '@test-utils/render';
import { resetAllStores } from '@test-utils/resetStores';
import { useAuthStore } from '@/features/auth/stores/authStore';
import { buildUser } from '@test-utils/factories';

describe('CreateCarScreen', () => {
  beforeEach(async () => {
    await resetAllStores();
    useAuthStore.getState().setAuth('token-123', buildUser({ id: 'user-1', role: 'SELLER' }));
  });

  it('renders all required sections', async () => {
    await renderWithProviders(
      <CreateCarScreen onSuccess={jest.fn()} onBack={jest.fn()} />,
    );

    expect(screen.getByText('Fotos do veículo')).toBeOnTheScreen();
    expect(screen.getByText('Informações básicas')).toBeOnTheScreen();
    expect(screen.getByText('Dados do veículo')).toBeOnTheScreen();
    expect(screen.getByText('Localização e preço')).toBeOnTheScreen();
    expect(screen.getByText('Publicar anúncio')).toBeOnTheScreen();
  });

  it('does not publish with missing required fields', async () => {
    await renderWithProviders(
      <CreateCarScreen onSuccess={jest.fn()} onBack={jest.fn()} />,
    );

    await fireEvent.press(screen.getByText('Publicar anúncio'));

    expect(screen.queryByText('Publicando...')).toBeNull();
  });
});
