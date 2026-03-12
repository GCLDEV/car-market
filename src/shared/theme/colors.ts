/**
 * Paleta de cores centralizada do design system.
 * Alinhada com o config do Gluestack.
 * Use useColors() para cores reativas ao tema.
 */

export type ColorsPalette = {
  accent: string;
  accentMuted: string;
  text: {
    primary: string;
    secondary: string;
    muted: string;
    placeholder: string;
  };
  background: {
    primary: string;
    secondary: string;
    tertiary: string;
    card: string;
  };
  success: string;
  error: string;
  warning: string;
  info: string;
  onboarding: {
    blue: string;
    orange: string;
    green: string;
  };
  stepInactive: string;
  primary: string;
  white: string;
  black: string;
};

const colorsDark: ColorsPalette = {
  accent: '#0DA6F2',
  accentMuted: 'rgba(13, 166, 242, 0.2)',
  text: {
    primary: '#FFFFFF',
    secondary: '#A3A3A3',
    muted: '#8C8C8C',
    placeholder: '#525252',
  },
  background: {
    primary: '#121212',
    secondary: '#18181b',
    tertiary: '#27272a',
    card: '#121212',
  },
  success: '#22c55e',
  error: '#ef4444',
  warning: '#FB9D4B',
  info: '#0DA6F2',
  onboarding: {
    blue: '#0DA6F2',
    orange: '#FB9D4B',
    green: '#48CB66',
  },
  stepInactive: '#333333',
  primary: '#0DA6F2',
  white: '#FFFFFF',
  black: '#121212',
};

const colorsLight: ColorsPalette = {
  accent: '#0DA6F2',
  accentMuted: 'rgba(13, 166, 242, 0.15)',
  text: {
    primary: '#171717',
    secondary: '#525252',
    muted: '#737373',
    placeholder: '#a3a3a3',
  },
  background: {
    primary: '#FFFFFF',
    secondary: '#FAFAFA',
    tertiary: '#F5F5F5',
    card: '#FFFFFF',
  },
  success: '#22c55e',
  error: '#ef4444',
  warning: '#FB9D4B',
  info: '#0DA6F2',
  onboarding: {
    blue: '#0DA6F2',
    orange: '#FB9D4B',
    green: '#48CB66',
  },
  stepInactive: '#E5E5E5',
  primary: '#0DA6F2',
  white: '#FFFFFF',
  black: '#171717',
};

/** Cores estáticas para uso fora de componentes (ex: worklets, config) */
export const colors = colorsDark;

import { useColorScheme } from 'nativewind';

/** Hook para cores reativas ao tema atual */
export function useColors(): ColorsPalette {
  const { colorScheme } = useColorScheme();
  return colorScheme === 'light' ? colorsLight : colorsDark;
}
