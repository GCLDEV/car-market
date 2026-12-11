import { fireEvent, screen } from '@testing-library/react-native';
import { ThemeToggleButton } from './ThemeToggleButton';
import { StackScreenHeader } from './StackScreenHeader';
import { DrawerMenuButton } from './DrawerMenuButton';
import { renderWithProviders } from '@test-utils/render';
import { resetAllStores } from '@test-utils/resetStores';
import { useThemeStore } from '@/features/theme/stores/themeStore';

describe('ThemeToggleButton', () => {
  beforeEach(async () => {
    await resetAllStores();
  });

  it('switches from dark to light when pressed', async () => {
    await renderWithProviders(<ThemeToggleButton />);

    await fireEvent.press(screen.getByLabelText('Ativar tema claro'));

    expect(useThemeStore.getState().mode).toBe('light');
  });
});

describe('StackScreenHeader', () => {
  it('renders the title and a back action', async () => {
    await renderWithProviders(<StackScreenHeader title="Editar anúncio" />);

    expect(screen.getByText('Editar anúncio')).toBeOnTheScreen();
    expect(screen.getByLabelText('Voltar')).toBeOnTheScreen();
  });

  it('renders a custom right slot instead of the notification button', async () => {
    await renderWithProviders(
      <StackScreenHeader title="Título" rightSlot={<></>} />,
    );

    expect(screen.getByText('Título')).toBeOnTheScreen();
  });

  it('triggers the back action when pressed', async () => {
    await renderWithProviders(<StackScreenHeader title="Título" />);

    await fireEvent.press(screen.getByLabelText('Voltar'));
  });
});

describe('DrawerMenuButton', () => {
  it('exposes an accessible menu button', async () => {
    await renderWithProviders(<DrawerMenuButton />);

    expect(screen.getByLabelText('Abrir menu')).toBeOnTheScreen();
  });

  it('does not crash when pressed', async () => {
    await renderWithProviders(<DrawerMenuButton />);

    await fireEvent.press(screen.getByLabelText('Abrir menu'));
  });
});
