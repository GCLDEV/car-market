import { fireEvent, screen } from '@testing-library/react-native';
import { CreateCarForm, type CreateCarFormValues } from './CreateCarForm';
import { renderWithProviders } from '@test-utils/render';

const validForm: CreateCarFormValues = {
  imageUrls: ['https://cdn.example.com/car.jpg'],
  title: 'Honda Civic 2021',
  condition: 'used',
  year: '2021',
  brand: 'Honda',
  model: 'Civic',
  features: ['Airbag'],
  location: 'São Paulo',
  price: 'R$ 129.900,00',
  mileage: '45000',
  color: 'Prata',
  description: 'Único dono',
};

const baseProps = {
  form: validForm,
  onChange: jest.fn(),
  onSubmit: jest.fn(),
  isSubmitting: false,
  isValid: true,
};

describe('CreateCarForm', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders the preview and the section titles', async () => {
    await renderWithProviders(<CreateCarForm {...baseProps} />);

    expect(screen.getByDisplayValue('Honda Civic 2021')).toBeOnTheScreen();
    expect(screen.getByText('Condição')).toBeOnTheScreen();
    expect(screen.getByText('Características')).toBeOnTheScreen();
    expect(screen.getByText(/1 foto/)).toBeOnTheScreen();
  });

  it('calls onSubmit when the CTA is pressed', async () => {
    await renderWithProviders(<CreateCarForm {...baseProps} />);

    await fireEvent.press(screen.getByText('Publicar anúncio'));

    expect(baseProps.onSubmit).toHaveBeenCalledTimes(1);
  });

  it('disables submission while submitting', async () => {
    await renderWithProviders(
      <CreateCarForm {...baseProps} isSubmitting isValid={false} />,
    );

    await fireEvent.press(screen.getByText('Publicando...'));

    expect(baseProps.onSubmit).not.toHaveBeenCalled();
  });

  it('updates the condition when a segment is pressed', async () => {
    await renderWithProviders(<CreateCarForm {...baseProps} />);

    await fireEvent.press(screen.getByText('Novo'));

    expect(baseProps.onChange).toHaveBeenCalledWith({ condition: 'new' });
  });

  it('toggles a feature chip', async () => {
    await renderWithProviders(<CreateCarForm {...baseProps} />);

    await fireEvent.press(screen.getByText('ABS'));

    expect(baseProps.onChange).toHaveBeenCalledWith({
      features: ['Airbag', 'ABS'],
    });
  });

  it('filters the available features', async () => {
    await renderWithProviders(<CreateCarForm {...baseProps} />);

    await fireEvent.changeText(
      screen.getByPlaceholderText('Filtrar características...'),
      'airbag',
    );

    expect(screen.getByText('Airbag')).toBeOnTheScreen();
    expect(screen.queryByText('ABS')).toBeNull();
  });
});
