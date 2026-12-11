import AsyncStorage from '@react-native-async-storage/async-storage';
import { waitFor } from '@testing-library/react-native';
import { useFavoritesStore } from './favoritesStore';
import { resetAllStores } from '@test-utils/resetStores';

describe('favoritesStore', () => {
  beforeEach(async () => {
    await resetAllStores();
  });

  it('starts with an empty list', () => {
    expect(useFavoritesStore.getState().ids).toEqual([]);
  });

  it('adds a favorite', () => {
    useFavoritesStore.getState().addFavorite('car-1');

    expect(useFavoritesStore.getState().ids).toEqual(['car-1']);
    expect(useFavoritesStore.getState().isFavorite('car-1')).toBe(true);
  });

  it('does not duplicate a favorite', () => {
    useFavoritesStore.getState().addFavorite('car-1');
    useFavoritesStore.getState().addFavorite('car-1');

    expect(useFavoritesStore.getState().ids).toEqual(['car-1']);
  });

  it('removes a favorite', () => {
    useFavoritesStore.getState().addFavorite('car-1');
    useFavoritesStore.getState().addFavorite('car-2');

    useFavoritesStore.getState().removeFavorite('car-1');

    expect(useFavoritesStore.getState().ids).toEqual(['car-2']);
  });

  it('toggles a favorite on and off', () => {
    useFavoritesStore.getState().toggleFavorite('car-1');
    expect(useFavoritesStore.getState().isFavorite('car-1')).toBe(true);

    useFavoritesStore.getState().toggleFavorite('car-1');
    expect(useFavoritesStore.getState().isFavorite('car-1')).toBe(false);
  });

  it('persists the ids in AsyncStorage', async () => {
    useFavoritesStore.getState().addFavorite('car-1');

    await waitFor(() => {
      expect(AsyncStorage.setItem).toHaveBeenCalledWith(
        'car-market-favorites',
        expect.stringContaining('car-1'),
      );
    });
  });
});
