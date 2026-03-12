import { Search, BarChart3, ShieldCheck } from 'lucide-react-native';
import { colors } from '@/shared/theme';
import type { OnboardingSlideData } from './types';

export const slides: OnboardingSlideData[] = [
  {
    id: 'search',
    icon: Search,
    title: 'Encontre seu\ncarro ideal',
    subtitle:
      'Milhares de veículos disponíveis para você. Filtre por marca, modelo, ano e preço.',
    accentColor: colors.onboarding.blue,
    glowColor: 'rgba(13, 166, 242, 0.15)',
  },
  {
    id: 'compare',
    icon: BarChart3,
    title: 'Compare preços\ne detalhes',
    subtitle:
      'Análise inteligente para você fazer a melhor escolha. Compare lado a lado.',
    accentColor: colors.onboarding.orange,
    glowColor: 'rgba(251, 157, 75, 0.15)',
  },
  {
    id: 'secure',
    icon: ShieldCheck,
    title: 'Negocie com\ntotal segurança',
    subtitle:
      'Vendedores verificados e transações protegidas. Compre e venda com confiança.',
    accentColor: colors.onboarding.green,
    glowColor: 'rgba(72, 203, 102, 0.15)',
  },
];
