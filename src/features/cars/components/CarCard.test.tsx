import { fireEvent, screen } from '@testing-library/react-native';
import { CarCard } from './CarCard';
import { buildCar } from '@test-utils/factories';
import { renderWithProviders } from '@test-utils/render';
import { resetAllStores } from '@test-utils/resetStores';
import { useFavoritesStore } from '@/features/favorites/stores/favoritesStore';

describe('CarCard', () => {
  beforeEach(async () => {
    await resetAllStores();
  });

  it('renders the car summary', async () => {
    const car = buildCar({
      title: 'Honda Civic EXL 2.0',
      brand: 'Honda',
      model: 'Civic',
      year: 2021,
      mileage: 45000,
      price: 129900,
    });

    await renderWithProviders(<CarCard car={car} onPress={jest.fn()} />);

    expect(screen.getByText('Honda Civic EXL 2.0')).toBeOnTheScreen();
    expect(screen.getByText('Honda Civic • 2021')).toBeOnTheScreen();
    expect(screen.getByText('45.000 km')).toBeOnTheScreen();
    expect(screen.getByText(/129\.900,00/)).toBeOnTheScreen();
  });

  it('calls onPress with the car id', async () => {
    const onPress = jest.fn();
    const car = buildCar({ id: 'car-42' });

    await renderWithProviders(<CarCard car={car} onPress={onPress} />);
    await fireEvent.press(screen.getByLabelText(`Abrir anúncio ${car.title}`));

    expect(onPress).toHaveBeenCalledWith('car-42');
  });

  it('toggles the favorite state when the heart is pressed', async () => {
    const car = buildCar({ id: 'car-42' });

    await renderWithProviders(<CarCard car={car} onPress={jest.fn()} />);
    await fireEvent.press(screen.getByLabelText('Adicionar aos favoritos'));

    expect(useFavoritesStore.getState().isFavorite('car-42')).toBe(true);
    expect(screen.getByLabelText('Remover dos favoritos')).toBeOnTheScreen();
  });

  it('hides the favorite button when showFavoriteButton is false', async () => {
    const car = buildCar();

    await renderWithProviders(
      <CarCard car={car} onPress={jest.fn()} showFavoriteButton={false} />,
    );

    expect(screen.queryByLabelText('Adicionar aos favoritos')).toBeNull();
  });

  it('shows the status badge for non-active cars when enabled', async () => {
    const car = buildCar({ status: 'SOLD' });

    await renderWithProviders(
      <CarCard car={car} onPress={jest.fn()} showStatusBadge />,
    );

    expect(screen.getByText('Vendido')).toBeOnTheScreen();
  });
});
