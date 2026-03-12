import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { asyncStorage } from '@/shared/storage/asyncStorage';

export type ThemeMode = 'light' | 'dark' | 'system';

interface ThemeState {
  mode: ThemeMode;
}

interface ThemeStore extends ThemeState {
  setMode: (mode: ThemeMode) => void;
}

export const useThemeStore = create<ThemeStore>()(
  persist(
    (set) => ({
      mode: 'dark',

      setMode: (mode) => set({ mode }),
    }),
    {
      name: 'car-market-theme',
      storage: createJSONStorage(() => asyncStorage),
      partialize: (state) => ({ mode: state.mode }),
    },
  ),
);
