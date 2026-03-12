import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { asyncStorage } from '@/shared/storage/asyncStorage';

interface FavoritesState {
  ids: string[];
}

interface FavoritesStore extends FavoritesState {
  addFavorite: (carId: string) => void;
  removeFavorite: (carId: string) => void;
  toggleFavorite: (carId: string) => void;
  isFavorite: (carId: string) => boolean;
}

export const useFavoritesStore = create<FavoritesStore>()(
  persist(
    (set, get) => ({
      ids: [],

      addFavorite: (carId) =>
        set((state) =>
          state.ids.includes(carId) ? state : { ids: [...state.ids, carId] },
        ),

      removeFavorite: (carId) =>
        set((state) => ({
          ids: state.ids.filter((id) => id !== carId),
        })),

      toggleFavorite: (carId) => {
        const { ids } = get();
        if (ids.includes(carId)) {
          set({ ids: ids.filter((id) => id !== carId) });
        } else {
          set({ ids: [...ids, carId] });
        }
      },

      isFavorite: (carId) => get().ids.includes(carId),
    }),
    {
      name: 'car-market-favorites',
      storage: createJSONStorage(() => asyncStorage),
      partialize: (state) => ({ ids: state.ids }),
    },
  ),
);
