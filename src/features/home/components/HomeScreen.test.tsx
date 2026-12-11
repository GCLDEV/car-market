import { fireEvent, screen } from '@testing-library/react-native';
import { http, HttpResponse } from 'msw';
import { HomeScreen } from './HomeScreen';
import { renderWithProviders } from '@test-utils/render';
import { resetAllStores } from '@test-utils/resetStores';
import { server } from '@test-utils/server';
import { API_URL } from '@test-utils/apiUrl';
import { buildApiResponse, buildPaginated, buildUser } from '@test-utils/factories';
import { useAuthStore } from '@/features/auth/stores/authStore';

describe('HomeScreen', () => {
  beforeEach(async () => {
    await resetAllStores();
    useAuthStore.getState().setAuth(
      'token-123',
      buildUser({ name: 'Maria Oliveira', role: 'BUYER' }),
    );
  });

  it('greets the user and lists recommended cars', async () => {
    await renderWithProviders(<HomeScreen />);

    expect(await screen.findByText('Recomendados')).toBeOnTheScreen();
    expect(screen.getByText('Olá, Maria')).toBeOnTheScreen();
    expect(screen.getByText('Honda Civic EXL 2.0')).toBeOnTheScreen();
    expect(screen.getByText('Toyota Corolla XEi')).toBeOnTheScreen();
  });

  it('shows the empty state when there are no cars', async () => {
    server.use(
      http.get(`${API_URL}/cars`, () =>
        HttpResponse.json(buildApiResponse(buildPaginated([]))),
      ),
    );

    await renderWithProviders(<HomeScreen />);

    expect(await screen.findByText('Nenhum carro encontrado')).toBeOnTheScreen();
    expect(screen.getByText('Tente ajustar a busca ou os filtros')).toBeOnTheScreen();
  });

  it('shows the error state and recovers on retry', async () => {
    server.use(
      http.get(`${API_URL}/cars`, () =>
        HttpResponse.json({ message: 'boom' }, { status: 500 }),
      ),
    );

    await renderWithProviders(<HomeScreen />);
    expect(await screen.findByText('Erro ao carregar')).toBeOnTheScreen();

    server.use(
      http.get(`${API_URL}/cars`, () =>
        HttpResponse.json(buildApiResponse(buildPaginated([]))),
      ),
    );
    await fireEvent.press(screen.getByText('Tentar novamente'));

    expect(await screen.findByText('Nenhum carro encontrado')).toBeOnTheScreen();
  });

  it('opens the filters modal', async () => {
    await renderWithProviders(<HomeScreen />);
    await screen.findByText('Recomendados');

    await fireEvent.press(screen.getByLabelText('Abrir filtros'));

    expect(await screen.findByText('Filtros avançados')).toBeOnTheScreen();
  });
});
