import { http, HttpResponse } from 'msw';
import { server } from '@test-utils/server';
import { API_URL } from '@test-utils/apiUrl';
import { buildApiResponse, buildCar, buildPaginated } from '@test-utils/factories';
import { carsService } from './carsService';
import type { CarFilters } from '../types';

describe('carsService', () => {
  it('lists cars with default pagination and active status', async () => {
    let received: URLSearchParams | undefined;
    server.use(
      http.get(`${API_URL}/cars`, ({ request }) => {
        received = new URL(request.url).searchParams;
        return HttpResponse.json(buildApiResponse(buildPaginated([])));
      }),
    );

    await carsService.list();

    expect(received?.get('page')).toBe('1');
    expect(received?.get('limit')).toBe('20');
    expect(received?.get('status')).toBe('ACTIVE');
  });

  it('forwards optional filters and skips empty values', async () => {
    let received: URLSearchParams | undefined;
    server.use(
      http.get(`${API_URL}/cars`, ({ request }) => {
        received = new URL(request.url).searchParams;
        return HttpResponse.json(buildApiResponse(buildPaginated([])));
      }),
    );

    const filters: CarFilters = {
      page: 2,
      limit: 10,
      search: 'civic',
      brand: 'Honda',
      yearMin: 2020,
      priceMax: 150000,
      status: 'ACTIVE',
      model: '',
    };
    await carsService.list(filters);

    expect(received?.get('page')).toBe('2');
    expect(received?.get('limit')).toBe('10');
    expect(received?.get('search')).toBe('civic');
    expect(received?.get('brand')).toBe('Honda');
    expect(received?.get('yearMin')).toBe('2020');
    expect(received?.get('priceMax')).toBe('150000');
    expect(received?.get('model')).toBeNull();
  });

  it('fetches a car by id', async () => {
    const car = buildCar({
      id: 'car-1',
      videoUrl: 'https://example.com/videos/civic.mp4',
    });

    const response = await carsService.getById('car-1');

    expect(response.data.data).toEqual(car);
  });

  it('creates a car', async () => {
    const payload = {
      title: 'Honda Civic',
      brand: 'Honda',
      model: 'Civic',
      year: 2021,
      price: 100000,
      mileage: 10000,
      color: 'Prata',
    };

    const response = await carsService.create(payload);

    expect(response.data.data).toMatchObject(payload);
  });

  it('lists the current user cars', async () => {
    let received: URLSearchParams | undefined;
    server.use(
      http.get(`${API_URL}/cars/list/my`, ({ request }) => {
        received = new URL(request.url).searchParams;
        return HttpResponse.json(buildApiResponse(buildPaginated([])));
      }),
    );

    await carsService.myCars({ status: 'SOLD', search: 'civic' });

    expect(received?.get('status')).toBe('SOLD');
    expect(received?.get('search')).toBe('civic');
  });

  it('updates and deletes a car', async () => {
    await expect(carsService.update('car-1', { status: 'PAUSED' })).resolves.toMatchObject({
      data: { data: { status: 'PAUSED' } },
    });

    await expect(carsService.delete('car-1')).resolves.toMatchObject({
      status: 200,
    });
  });
});
