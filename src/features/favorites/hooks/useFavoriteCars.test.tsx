import React from 'react';
import { renderHook, waitFor } from '@testing-library/react-native';
import { QueryClientProvider } from '@tanstack/react-query';
import { createTestQueryClient } from '@test-utils/render';
import { resetAllStores } from '@test-utils/resetStores';
import { useFavoritesStore } from '../stores/favoritesStore';
import { useFavoriteCars } from './useFavoriteCars';

function wrapper({ children }: { children: React.ReactNode }) {
  return (
    <QueryClientProvider client={createTestQueryClient()}>
      {children}
    </QueryClientProvider>
  );
}

describe('useFavoriteCars', () => {
  beforeEach(async () => {
    await resetAllStores();
  });

  it('returns an empty list without favorites', async () => {
    const { result } = await renderHook(() => useFavoriteCars(), { wrapper });

    expect(result.current.cars).toEqual([]);
    expect(result.current.isLoading).toBe(false);
  });

  it('loads every favorite car', async () => {
    useFavoritesStore.getState().addFavorite('car-1');
    useFavoritesStore.getState().addFavorite('car-2');

    const { result } = await renderHook(() => useFavoriteCars(), { wrapper });

    await waitFor(() => expect(result.current.cars).toHaveLength(2));
    expect(result.current.cars.map((car) => car.id).sort()).toEqual([
      'car-1',
      'car-2',
    ]);
  });
});
