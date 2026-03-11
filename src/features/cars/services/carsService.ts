import { api } from '@/shared/services/api';
import type { ApiResponse } from '@/shared/types/api';
import type { Car, CarsListResponse, CarFilters } from '../types';

export const carsService = {
  list: (filters?: CarFilters) => {
    const params: Record<string, string | number> = {
      page: filters?.page ?? 1,
      limit: filters?.limit ?? 20,
      status: filters?.status ?? 'ACTIVE',
    };
    const optional: (keyof CarFilters)[] = [
      'search',
      'brand',
      'model',
      'yearMin',
      'yearMax',
      'priceMin',
      'priceMax',
    ];
    for (const key of optional) {
      const v = filters?.[key];
      if (v !== undefined && v !== null && v !== '') params[key] = v as string | number;
    }
    return api.get<ApiResponse<CarsListResponse>>('/cars', { params });
  },

  getById: (id: string) =>
    api.get<ApiResponse<Car>>(`/cars/${id}`),

  create: (data: {
    title: string;
    brand: string;
    model: string;
    year: number;
    price: number;
    mileage: number;
    color: string;
    description?: string;
    imageUrl?: string;
    userId: string;
  }) => api.post<ApiResponse<Car>>('/cars', data),

  myCars: (filters?: CarFilters) => {
    const params: Record<string, string | number> = {
      page: filters?.page ?? 1,
      limit: filters?.limit ?? 20,
    };
    if (filters?.status !== undefined) params.status = filters.status;
    const optional: (keyof CarFilters)[] = [
      'search',
      'brand',
      'model',
      'yearMin',
      'yearMax',
      'priceMin',
      'priceMax',
      'status',
    ];
    for (const key of optional) {
      const v = filters?.[key];
      if (v !== undefined && v !== null && v !== '') params[key] = v as string | number;
    }
    return api.get<ApiResponse<CarsListResponse>>('/cars/list/my', { params });
  },

  update: (id: string, data: Partial<Car> & { status?: string }) =>
    api.patch<ApiResponse<Car>>(`/cars/${id}`, data),

  delete: (id: string) => api.delete(`/cars/${id}`),
};
