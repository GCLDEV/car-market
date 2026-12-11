import { fireEvent, screen } from '@testing-library/react-native';
import { CarVideoScreen } from './CarVideoScreen';
import { renderWithProviders } from '@test-utils/render';
import { resetAllStores } from '@test-utils/resetStores';

const props = {
  carId: 'car-1',
  onBack: jest.fn(),
  onBuy: jest.fn(),
};

describe('CarVideoScreen', () => {
  beforeEach(async () => {
    await resetAllStores();
    jest.clearAllMocks();
  });

  it('renders the car video summary', async () => {
    await renderWithProviders(<CarVideoScreen {...props} />);

    expect(await screen.findByText('Comprar agora')).toBeOnTheScreen();
    expect(screen.getAllByText('Honda Civic EXL 2.0').length).toBeGreaterThan(0);
    expect(screen.getByText(/129\.900,00/)).toBeOnTheScreen();
  });

  it('calls onBuy with the car id', async () => {
    await renderWithProviders(<CarVideoScreen {...props} />);

    await fireEvent.press(await screen.findByText('Comprar agora'));

    expect(props.onBuy).toHaveBeenCalledWith('car-1');
  });
});
