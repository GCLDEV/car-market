import { fireEvent, screen, waitFor } from '@testing-library/react-native';
import { http, HttpResponse } from 'msw';
import { FavoritesScreen } from './FavoritesScreen';
import { renderWithProviders } from '@test-utils/render';
import { resetAllStores } from '@test-utils/resetStores';
import { server } from '@test-utils/server';
import { API_URL } from '@test-utils/apiUrl';
import { useFavoritesStore } from '../stores/favoritesStore';

describe('FavoritesScreen', () => {
  beforeEach(async () => {
    await resetAllStores();
  });

  it('shows the empty state', async () => {
    await renderWithProviders(<FavoritesScreen />);

    expect(screen.getByText('Sua lista está vazia')).toBeOnTheScreen();
    expect(screen.getByText('Explorar anúncios')).toBeOnTheScreen();
  });

  it('lists the favorite cars and updates the header count', async () => {
    useFavoritesStore.getState().addFavorite('car-1');

    await renderWithProviders(<FavoritesScreen />);

    expect(await screen.findByText('Honda Civic EXL 2.0')).toBeOnTheScreen();
    expect(screen.getByText('1 anúncio salvo')).toBeOnTheScreen();
  });

  it('removes a car from favorites', async () => {
    useFavoritesStore.getState().addFavorite('car-1');
    await renderWithProviders(<FavoritesScreen />);
    await screen.findByText('Honda Civic EXL 2.0');

    await fireEvent.press(screen.getByLabelText('Remover dos favoritos'));

    expect(useFavoritesStore.getState().ids).toEqual([]);
    await waitFor(() =>
      expect(screen.getByText('Sua lista está vazia')).toBeOnTheScreen(),
    );
  });

  it('shows the error state when the cars cannot be loaded', async () => {
    useFavoritesStore.getState().addFavorite('car-1');
    server.use(
      http.get(`${API_URL}/cars/:id`, () =>
        HttpResponse.json({ message: 'boom' }, { status: 500 }),
      ),
    );

    await renderWithProviders(<FavoritesScreen />);

    expect(await screen.findByText('Erro ao carregar')).toBeOnTheScreen();
    expect(screen.getByText('Tentar novamente')).toBeOnTheScreen();
  });
});
