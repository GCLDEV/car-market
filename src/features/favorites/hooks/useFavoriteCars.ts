import { useQueries } from '@tanstack/react-query';
import { carsService } from '@/features/cars/services/carsService';
import { useFavoritesStore } from '../stores/favoritesStore';

export function useFavoriteCars() {
  const ids = useFavoritesStore((s) => s.ids);

  const queries = useQueries({
    queries: ids.map((id) => ({
      queryKey: ['car', id],
      queryFn: async () => {
        const { data } = await carsService.getById(id);
        return data.data;
      },
    })),
  });

  const cars = queries
    .map((q) => q.data)
    .filter((c): c is NonNullable<typeof c> => c != null);

  return {
    cars,
    isLoading: queries.some((q) => q.isLoading),
    isError: queries.some((q) => q.isError),
    refetch: () => Promise.all(queries.map((q) => q.refetch())),
    isRefetching: queries.some((q) => q.isRefetching),
  };
}
