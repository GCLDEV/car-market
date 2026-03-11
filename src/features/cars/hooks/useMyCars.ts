import { useQuery } from '@tanstack/react-query';
import { carsService } from '../services/carsService';
import type { CarFilters } from '../types';

export function useMyCars(filters?: CarFilters) {
  return useQuery({
    queryKey: ['cars', 'my', filters],
    queryFn: async () => {
      const { data } = await carsService.myCars(filters);
      return data.data;
    },
  });
}
