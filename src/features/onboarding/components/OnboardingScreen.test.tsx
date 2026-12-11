import { fireEvent, screen } from '@testing-library/react-native';
import { OnboardingScreen } from './OnboardingScreen';
import { renderWithProviders } from '@test-utils/render';
import { slides } from '../data';

describe('OnboardingScreen', () => {
  it('renders the first slide', async () => {
    await renderWithProviders(<OnboardingScreen onComplete={jest.fn()} />);

    expect(screen.getByText(/Encontre seu/)).toBeOnTheScreen();
    expect(
      screen.getByText(/Milhares de veículos disponíveis/),
    ).toBeOnTheScreen();
    expect(screen.getByText('Pular')).toBeOnTheScreen();
  });

  it('completes onboarding when skipping', async () => {
    const onComplete = jest.fn();
    await renderWithProviders(<OnboardingScreen onComplete={onComplete} />);

    await fireEvent.press(screen.getByText('Pular'));

    expect(onComplete).toHaveBeenCalledTimes(1);
  });

  it('has consistent slide data', () => {
    expect(slides).toHaveLength(3);
    expect(new Set(slides.map((slide) => slide.id)).size).toBe(3);
    for (const slide of slides) {
      expect(slide.title.length).toBeGreaterThan(0);
      expect(slide.subtitle.length).toBeGreaterThan(0);
      expect(slide.accentColor).toMatch(/^#/);
    }
  });
});
