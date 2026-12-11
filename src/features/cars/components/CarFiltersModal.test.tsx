import { fireEvent, screen } from '@testing-library/react-native';
import { CarFiltersModal } from './CarFiltersModal';
import { renderWithProviders } from '@test-utils/render';

const baseProps = {
  visible: true,
  onClose: jest.fn(),
  filters: { page: 1, limit: 20 },
  onApply: jest.fn(),
};

describe('CarFiltersModal', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('applies the selected filters', async () => {
    await renderWithProviders(<CarFiltersModal {...baseProps} />);

    await fireEvent.changeText(
      screen.getByPlaceholderText('Ex: Honda, Toyota'),
      'Honda',
    );
    await fireEvent.changeText(
      screen.getByPlaceholderText('Ex: Civic, Corolla'),
      'Civic',
    );
    await fireEvent.changeText(screen.getByPlaceholderText('Ex: 2018'), '2020');
    await fireEvent.changeText(screen.getByPlaceholderText('Ex: 2025'), '2024');
    await fireEvent.changeText(screen.getByPlaceholderText('Mín'), '5000000');
    await fireEvent.changeText(screen.getByPlaceholderText('Máx'), '15000000');
    await fireEvent.press(screen.getByText('Pausado'));
    await fireEvent.press(screen.getByText('Filtrar'));

    expect(baseProps.onApply).toHaveBeenCalledWith({
      brand: 'Honda',
      model: 'Civic',
      yearMin: 2020,
      yearMax: 2024,
      priceMin: 50000,
      priceMax: 150000,
      status: 'PAUSED',
      page: 1,
      limit: 20,
    });
    expect(baseProps.onClose).toHaveBeenCalledTimes(1);
  });

  it('clears all filters', async () => {
    await renderWithProviders(
      <CarFiltersModal
        {...baseProps}
        filters={{
          brand: 'Honda',
          model: 'Civic',
          yearMin: 2020,
          priceMin: 50000,
          status: 'PAUSED',
        }}
      />,
    );

    await fireEvent.press(screen.getByText('Limpar'));

    expect(baseProps.onApply).toHaveBeenCalledWith({
      brand: undefined,
      model: undefined,
      yearMin: undefined,
      yearMax: undefined,
      priceMin: undefined,
      priceMax: undefined,
      status: undefined,
      page: 1,
      limit: 20,
    });
  });

  it('populates the inputs from the current filters', async () => {
    await renderWithProviders(
      <CarFiltersModal
        {...baseProps}
        filters={{ brand: 'Toyota', yearMin: 2018, priceMin: 90000 }}
      />,
    );

    expect(screen.getByDisplayValue('Toyota')).toBeOnTheScreen();
    expect(screen.getByDisplayValue('2018')).toBeOnTheScreen();
    expect(screen.getByDisplayValue('R$ 90.000,00')).toBeOnTheScreen();
  });

  it('does not apply anything when closed with the X button', async () => {
    await renderWithProviders(<CarFiltersModal {...baseProps} />);

    await fireEvent.press(screen.getByTestId('close-filters'));

    expect(baseProps.onClose).toHaveBeenCalledTimes(1);
    expect(baseProps.onApply).not.toHaveBeenCalled();
  });
});
