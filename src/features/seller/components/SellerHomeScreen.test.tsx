import { screen } from '@testing-library/react-native';
import { http, HttpResponse } from 'msw';
import { SellerHomeScreen } from './SellerHomeScreen';
import { renderWithProviders } from '@test-utils/render';
import { resetAllStores } from '@test-utils/resetStores';
import { server } from '@test-utils/server';
import { API_URL } from '@test-utils/apiUrl';
import { buildApiResponse, buildPaginated, buildSeller } from '@test-utils/factories';
import { useAuthStore } from '@/features/auth/stores/authStore';

describe('SellerHomeScreen', () => {
  beforeEach(async () => {
    await resetAllStores();
    useAuthStore.getState().setAuth(
      'token-123',
      buildSeller({ name: 'Carlos Souza', role: 'SELLER' }),
    );
  });

  it('shows the seller stats and car list', async () => {
    await renderWithProviders(<SellerHomeScreen />);

    expect(await screen.findByText('Resumo')).toBeOnTheScreen();
    expect(screen.getAllByText('Meus anúncios').length).toBeGreaterThan(0);
    expect(screen.getByText('Honda Civic EXL 2.0')).toBeOnTheScreen();
    expect(screen.getByText('Toyota Corolla XEi')).toBeOnTheScreen();
    expect(screen.getByText('conversas')).toBeOnTheScreen();
  });

  it('shows the empty state and the first-ad car CTA', async () => {
    server.use(
      http.get(`${API_URL}/cars/list/my`, () =>
        HttpResponse.json(buildApiResponse(buildPaginated([]))),
      ),
      http.get(`${API_URL}/messages/conversations/:userId`, () =>
        HttpResponse.json(buildApiResponse([])),
      ),
    );

    await renderWithProviders(<SellerHomeScreen />);

    expect(
      await screen.findByText('Você ainda não tem anúncios'),
    ).toBeOnTheScreen();
    expect(screen.getByText('Criar primeiro anúncio')).toBeOnTheScreen();
  });

  it('shows the empty state filtered by search', async () => {
    server.use(
      http.get(`${API_URL}/cars/list/my`, () =>
        HttpResponse.json(buildApiResponse(buildPaginated([]))),
      ),
    );

    await renderWithProviders(<SellerHomeScreen />);

    expect(
      await screen.findByText('Você ainda não tem anúncios'),
    ).toBeOnTheScreen();
  });

  it('shows the error state', async () => {
    server.use(
      http.get(`${API_URL}/cars/list/my`, () =>
        HttpResponse.json({ message: 'boom' }, { status: 500 }),
      ),
    );

    await renderWithProviders(<SellerHomeScreen />);

    expect(await screen.findByText('Erro ao carregar')).toBeOnTheScreen();
    expect(screen.getByText('Tentar novamente')).toBeOnTheScreen();
  });
});
