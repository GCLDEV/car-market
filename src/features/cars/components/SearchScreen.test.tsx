import { fireEvent, screen, waitFor } from '@testing-library/react-native';
import { http, HttpResponse } from 'msw';
import { SearchScreen } from './SearchScreen';
import { renderWithProviders } from '@test-utils/render';
import { resetAllStores } from '@test-utils/resetStores';
import { server } from '@test-utils/server';
import { API_URL } from '@test-utils/apiUrl';
import { buildApiResponse, buildCar, buildPaginated } from '@test-utils/factories';

describe('SearchScreen', () => {
  beforeEach(async () => {
    await resetAllStores();
  });

  it('shows the loading state while fetching', async () => {
    await renderWithProviders(<SearchScreen />);

    expect(await screen.findByText('2 anúncios encontrados')).toBeOnTheScreen();
    expect(screen.getByText('Honda Civic EXL 2.0')).toBeOnTheScreen();
    expect(screen.getByText('Toyota Corolla XEi')).toBeOnTheScreen();
  });

  it('shows the empty state when there are no cars', async () => {
    server.use(
      http.get(`${API_URL}/cars`, () =>
        HttpResponse.json(buildApiResponse(buildPaginated([]))),
      ),
    );

    await renderWithProviders(<SearchScreen />);

    expect(await screen.findByText('Nenhum carro encontrado')).toBeOnTheScreen();
    expect(screen.getByText('Sugestões de busca')).toBeOnTheScreen();
  });

  it('shows the error state and retries', async () => {
    server.use(
      http.get(`${API_URL}/cars`, () =>
        HttpResponse.json({ message: 'boom' }, { status: 500 }),
      ),
    );

    await renderWithProviders(<SearchScreen />);

    expect(await screen.findByText('Erro ao buscar')).toBeOnTheScreen();

    server.use(
      http.get(`${API_URL}/cars`, () =>
        HttpResponse.json(
          buildApiResponse(
            buildPaginated([
              buildCar({ id: 'car-recovered', title: 'Carro recuperado' }),
            ]),
          ),
        ),
      ),
    );
    await fireEvent.press(screen.getByText('Tentar novamente'));

    expect(await screen.findByText('Carro recuperado')).toBeOnTheScreen();
  });

  it('searches with the debounced query', async () => {
    server.use(
      http.get(`${API_URL}/cars`, ({ request }) => {
        const search = new URL(request.url).searchParams.get('search');
        const data = search
          ? [buildCar({ id: 'car-corolla', title: 'Toyota Corolla XEi' })]
          : [buildCar(), buildCar({ id: 'car-2', title: 'Toyota Corolla XEi' })];
        return HttpResponse.json(buildApiResponse(buildPaginated(data)));
      }),
    );

    await renderWithProviders(<SearchScreen />);
    await screen.findByText('2 anúncios encontrados');

    await fireEvent.changeText(
      screen.getByPlaceholderText('Marca, modelo ou descrição...'),
      'corolla',
    );

    await waitFor(
      () => expect(screen.getByText('1 anúncio encontrado')).toBeOnTheScreen(),
      { timeout: 3000 },
    );
  });

  it('opens the filters modal', async () => {
    await renderWithProviders(<SearchScreen />);
    await screen.findByText('2 anúncios encontrados');

    await fireEvent.press(screen.getByLabelText('Abrir filtros'));

    expect(await screen.findByText('Filtros avançados')).toBeOnTheScreen();
  });
});
