import { Search, BarChart3, ShieldCheck } from 'lucide-react-native';
import type { OnboardingSlideData } from './types';

export const slides: OnboardingSlideData[] = [
  {
    id: 'search',
    icon: Search,
    title: 'Encontre seu\ncarro ideal',
    subtitle:
      'Milhares de veículos disponíveis para você. Filtre por marca, modelo, ano e preço.',
    accentColor: '#0DA6F2',
    glowColor: 'rgba(13, 166, 242, 0.15)',
  },
  {
    id: 'compare',
    icon: BarChart3,
    title: 'Compare preços\ne detalhes',
    subtitle:
      'Análise inteligente para você fazer a melhor escolha. Compare lado a lado.',
    accentColor: '#FB9D4B',
    glowColor: 'rgba(251, 157, 75, 0.15)',
  },
  {
    id: 'secure',
    icon: ShieldCheck,
    title: 'Negocie com\ntotal segurança',
    subtitle:
      'Vendedores verificados e transações protegidas. Compre e venda com confiança.',
    accentColor: '#48CB66',
    glowColor: 'rgba(72, 203, 102, 0.15)',
  },
];
