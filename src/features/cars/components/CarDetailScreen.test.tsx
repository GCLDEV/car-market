import { fireEvent, screen } from '@testing-library/react-native';
import { http, HttpResponse } from 'msw';
import { CarDetailScreen } from './CarDetailScreen';
import { BuyScreen } from './BuyScreen';
import { renderWithProviders } from '@test-utils/render';
import { resetAllStores } from '@test-utils/resetStores';
import { server } from '@test-utils/server';
import { API_URL } from '@test-utils/apiUrl';
import { useAuthStore } from '@/features/auth/stores/authStore';
import { useFavoritesStore } from '@/features/favorites/stores/favoritesStore';
import { buildUser } from '@test-utils/factories';

const detailProps = {
  carId: 'car-1',
  onBack: jest.fn(),
  onBuy: jest.fn(),
  onChat: jest.fn(),
  onPlayVideo: jest.fn(),
  onEdit: jest.fn(),
};

describe('CarDetailScreen', () => {
  beforeEach(async () => {
    await resetAllStores();
  });

  it('shows the car details to a buyer', async () => {
    useAuthStore.getState().setAuth('token-123', buildUser({ id: 'user-2' }));

    await renderWithProviders(<CarDetailScreen {...detailProps} />);

    expect(await screen.findByText('Comprar agora')).toBeOnTheScreen();
    expect(screen.getAllByText('Honda Civic EXL 2.0').length).toBeGreaterThan(0);
    expect(screen.getByText('Contatar vendedor')).toBeOnTheScreen();
    expect(screen.queryByText('Editar anúncio')).toBeNull();
  });

  it('toggles the favorite state', async () => {
    useAuthStore.getState().setAuth('token-123', buildUser({ id: 'user-2' }));
    await renderWithProviders(<CarDetailScreen {...detailProps} />);
    await screen.findByText('Comprar agora');

    await fireEvent.press(screen.getByLabelText('Adicionar aos favoritos'));

    expect(useFavoritesStore.getState().isFavorite('car-1')).toBe(true);
  });

  it('calls the buy and chat actions', async () => {
    useAuthStore.getState().setAuth('token-123', buildUser({ id: 'user-2' }));
    await renderWithProviders(<CarDetailScreen {...detailProps} />);
    await screen.findByText('Comprar agora');

    await fireEvent.press(screen.getByText('Comprar agora'));
    await fireEvent.press(screen.getByText('Contatar vendedor'));

    expect(detailProps.onBuy).toHaveBeenCalledWith('car-1');
    expect(detailProps.onChat).toHaveBeenCalledWith('car-1');
  });

  it('shows the owner actions for the ad owner', async () => {
    useAuthStore.getState().setAuth('token-123', buildUser({ id: 'user-1' }));

    await renderWithProviders(<CarDetailScreen {...detailProps} />);

    expect(await screen.findByText('Editar anúncio')).toBeOnTheScreen();
    expect(screen.getByText('Pausar anúncio')).toBeOnTheScreen();
    expect(screen.getByText('Marcar como vendido')).toBeOnTheScreen();
    expect(screen.getByText('Excluir anúncio')).toBeOnTheScreen();
    expect(screen.queryByText('Comprar agora')).toBeNull();
  });

  it('opens the edit screen from the owner actions', async () => {
    useAuthStore.getState().setAuth('token-123', buildUser({ id: 'user-1' }));
    await renderWithProviders(<CarDetailScreen {...detailProps} />);

    await fireEvent.press(await screen.findByText('Editar anúncio'));

    expect(detailProps.onEdit).toHaveBeenCalledWith('car-1');
  });

  // Bug reportado: mesmo padrão do BuyScreen, `isLoading || !car` precede `isError`.
  it.failing('shows the error state when the car fails to load', async () => {
    server.use(
      http.get(`${API_URL}/cars/:id`, () =>
        HttpResponse.json({ message: 'boom' }, { status: 500 }),
      ),
    );

    await renderWithProviders(<CarDetailScreen {...detailProps} />);

    expect(
      await screen.findByText('Erro ao carregar anúncio. Verifique sua conexão.'),
    ).toBeOnTheScreen();
  });
});

describe('BuyScreen', () => {
  beforeEach(async () => {
    await resetAllStores();
  });

  // Bug reportado: o componente checa `!car` antes de `isError`, então
  // o estado de erro nunca aparece quando a requisição falha.
  it.failing('shows the error state when the car fails to load', async () => {
    server.use(
      http.get(`${API_URL}/cars/:id`, () =>
        HttpResponse.json({ message: 'boom' }, { status: 500 }),
      ),
    );

    await renderWithProviders(
      <BuyScreen carId="car-1" onBack={jest.fn()} />,
    );

    expect(await screen.findByText('Erro ao carregar. Verifique sua conexão.')).toBeOnTheScreen();
  });

  it('shows the car summary and seller', async () => {
    await renderWithProviders(
      <BuyScreen carId="car-1" onBack={jest.fn()} />,
    );

    expect(await screen.findByText('Honda Civic EXL 2.0')).toBeOnTheScreen();
    expect(screen.getByText('Finalizar compra')).toBeOnTheScreen();
    expect(screen.getByText('Carlos Souza')).toBeOnTheScreen();
  });
});
