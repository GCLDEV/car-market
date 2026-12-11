import React from 'react';
import { renderHook, waitFor } from '@testing-library/react-native';
import { QueryClientProvider } from '@tanstack/react-query';
import { createTestQueryClient } from '@test-utils/render';
import { useCars } from './useCars';
import { useCar } from './useCar';
import { useMyCars } from './useMyCars';

function wrapper({ children }: { children: React.ReactNode }) {
  return (
    <QueryClientProvider client={createTestQueryClient()}>
      {children}
    </QueryClientProvider>
  );
}

describe('car query hooks', () => {
  it('loads the car list', async () => {
    const { result } = await renderHook(() => useCars(), { wrapper });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data?.data).toHaveLength(2);
  });

  it('loads a single car', async () => {
    const { result } = await renderHook(() => useCar('car-1'), { wrapper });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data?.id).toBe('car-1');
  });

  it('does not fetch a car without an id', async () => {
    const { result } = await renderHook(() => useCar(undefined), { wrapper });

    expect(result.current.fetchStatus).toBe('idle');
    expect(result.current.data).toBeUndefined();
  });

  it('loads the current user cars', async () => {
    const { result } = await renderHook(() => useMyCars(), { wrapper });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data?.data).toHaveLength(2);
  });
});
