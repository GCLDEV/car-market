import { fireEvent, screen, waitFor } from '@testing-library/react-native';
import { http, HttpResponse } from 'msw';
import { EditCarScreen } from './EditCarScreen';
import { renderWithProviders } from '@test-utils/render';
import { resetAllStores } from '@test-utils/resetStores';
import { server } from '@test-utils/server';
import { API_URL } from '@test-utils/apiUrl';
import { buildApiResponse, buildCar } from '@test-utils/factories';

const car = buildCar({
  id: 'car-1',
  title: 'Honda Civic EXL 2.0',
  brand: 'Honda',
  model: 'Civic',
  year: 2021,
  price: 129900,
  mileage: 45000,
  color: 'Prata',
  description: 'Único dono',
});

const baseProps = {
  car,
  onSuccess: jest.fn(),
  onBack: jest.fn(),
};

describe('EditCarScreen', () => {
  beforeEach(async () => {
    await resetAllStores();
    jest.clearAllMocks();
  });

  it('prefills the car data', async () => {
    await renderWithProviders(<EditCarScreen {...baseProps} />);

    expect(screen.getByDisplayValue('Honda Civic EXL 2.0')).toBeOnTheScreen();
    expect(screen.getByDisplayValue('Honda')).toBeOnTheScreen();
    expect(screen.getByDisplayValue('Civic')).toBeOnTheScreen();
    expect(screen.getByDisplayValue('2021')).toBeOnTheScreen();
    expect(screen.getByDisplayValue('129900')).toBeOnTheScreen();
    expect(screen.getByDisplayValue('45000')).toBeOnTheScreen();
  });

  it('saves the changes', async () => {
    let payload: Record<string, unknown> | undefined;
    server.use(
      http.patch(`${API_URL}/cars/:id`, async ({ request }) => {
        payload = (await request.json()) as Record<string, unknown>;
        return HttpResponse.json(
          buildApiResponse({ ...car, ...payload }),
        );
      }),
    );

    await renderWithProviders(<EditCarScreen {...baseProps} />);

    await fireEvent.changeText(
      screen.getByDisplayValue('Honda Civic EXL 2.0'),
      'Honda Civic Touring',
    );
    await fireEvent.changeText(screen.getByDisplayValue('45000'), '46000');
    await fireEvent.press(screen.getByText('Salvar alterações'));

    await waitFor(() => expect(baseProps.onSuccess).toHaveBeenCalledTimes(1));
    expect(payload).toMatchObject({
      title: 'Honda Civic Touring',
      mileage: 46000,
      price: 129900,
    });
  });

  it('does not submit without the required fields', async () => {
    await renderWithProviders(<EditCarScreen {...baseProps} />);

    await fireEvent.changeText(
      screen.getByDisplayValue('Honda Civic EXL 2.0'),
      '',
    );
    await fireEvent.press(screen.getByText('Salvar alterações'));

    expect(baseProps.onSuccess).not.toHaveBeenCalled();
  });

  it('shows the API error when saving fails', async () => {
    server.use(
      http.patch(`${API_URL}/cars/:id`, () =>
        HttpResponse.json({ message: 'Falha ao salvar' }, { status: 500 }),
      ),
    );

    await renderWithProviders(<EditCarScreen {...baseProps} />);

    await fireEvent.press(screen.getByText('Salvar alterações'));

    expect(await screen.findByText('Falha ao salvar')).toBeOnTheScreen();
    expect(baseProps.onSuccess).not.toHaveBeenCalled();
  });
});
