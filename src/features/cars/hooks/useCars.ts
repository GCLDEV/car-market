import { useQuery } from '@tanstack/react-query';
import { carsService } from '../services/carsService';
import type { CarFilters } from '../types';

export function useCars(filters?: CarFilters) {
  return useQuery({
    queryKey: ['cars', filters],
    queryFn: async () => {
      const { data } = await carsService.list(filters);
      return data.data;
    },
  });
}
