export interface Car {
  id: string;
  title: string;
  brand: string;
  model: string;
  year: number;
  price: string | number;
  mileage: number;
  color: string;
  description: string | null;
  imageUrl: string | null;
  videoUrl: string | null;
  status: 'ACTIVE' | 'PAUSED' | 'SOLD' | 'INACTIVE';
  userId: string;
  createdAt: string;
  updatedAt: string;
  user?: {
    id: string;
    name: string;
    email?: string;
    phone?: string | null;
  };
}

export interface CarsListResponse {
  data: Car[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface CarFilters {
  search?: string;
  brand?: string;
  model?: string;
  yearMin?: number;
  yearMax?: number;
  priceMin?: number;
  priceMax?: number;
  status?: 'ACTIVE' | 'PAUSED' | 'SOLD' | 'INACTIVE';
  page?: number;
  limit?: number;
}
