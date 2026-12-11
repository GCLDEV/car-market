import { fireEvent, screen } from '@testing-library/react-native';
import { http, HttpResponse } from 'msw';
import { useVideoPlayer } from 'expo-video';
import { CarVideoScreen } from './CarVideoScreen';
import { renderWithProviders } from '@test-utils/render';
import { resetAllStores } from '@test-utils/resetStores';
import { server } from '@test-utils/server';
import { API_URL } from '@test-utils/apiUrl';
import { buildApiResponse, buildCar } from '@test-utils/factories';

const props = {
  carId: 'car-1',
  onBack: jest.fn(),
  onBuy: jest.fn(),
};

function mockCar(overrides: Parameters<typeof buildCar>[0]) {
  server.use(
    http.get(`${API_URL}/cars/:id`, () =>
      HttpResponse.json(buildApiResponse(buildCar({ id: 'car-1', ...overrides }))),
    ),
  );
}

describe('CarVideoScreen', () => {
  beforeEach(async () => {
    await resetAllStores();
    jest.clearAllMocks();
  });

  it('plays the car video when videoUrl is present', async () => {
    await renderWithProviders(<CarVideoScreen {...props} />);

    expect(await screen.findByTestId('car-video-player')).toBeOnTheScreen();
    expect(useVideoPlayer).toHaveBeenCalledWith(
      'https://example.com/videos/civic.mp4',
      expect.any(Function),
    );
    expect(screen.getByText('Comprar agora')).toBeOnTheScreen();
    expect(screen.getAllByText('Honda Civic EXL 2.0').length).toBeGreaterThan(0);
    expect(screen.getByText(/129\.900,00/)).toBeOnTheScreen();
  });

  it('falls back to the poster when videoUrl is null', async () => {
    mockCar({ videoUrl: null });

    await renderWithProviders(<CarVideoScreen {...props} />);

    expect(await screen.findByTestId('car-video-poster')).toBeOnTheScreen();
    expect(screen.queryByTestId('car-video-player')).toBeNull();
    expect(useVideoPlayer).not.toHaveBeenCalled();
  });

  it('falls back to the placeholder when there is no video or image', async () => {
    mockCar({ videoUrl: null, imageUrl: null });

    await renderWithProviders(<CarVideoScreen {...props} />);

    expect(await screen.findByText('Comprar agora')).toBeOnTheScreen();
    expect(screen.queryByTestId('car-video-player')).toBeNull();
    expect(screen.queryByTestId('car-video-poster')).toBeNull();
  });

  it('calls onBuy with the car id', async () => {
    await renderWithProviders(<CarVideoScreen {...props} />);

    await fireEvent.press(await screen.findByText('Comprar agora'));

    expect(props.onBuy).toHaveBeenCalledWith('car-1');
  });
});
