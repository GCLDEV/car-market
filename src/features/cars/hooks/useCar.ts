import { useQuery } from '@tanstack/react-query';
import { carsService } from '../services/carsService';

export function useCar(id: string | undefined) {
  return useQuery({
    queryKey: ['car', id],
    queryFn: async () => {
      if (!id) throw new Error('Car ID required');
      const { data } = await carsService.getById(id);
      return data.data;
    },
    enabled: !!id,
  });
}
