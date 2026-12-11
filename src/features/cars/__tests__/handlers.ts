import { http, HttpResponse } from 'msw';
import { API_URL } from '@test-utils/apiUrl';
import { buildApiResponse, buildCar, buildPaginated } from '@test-utils/factories';

export const cars = [
  buildCar({
    id: 'car-1',
    title: 'Honda Civic EXL 2.0',
    brand: 'Honda',
    model: 'Civic',
    year: 2021,
    price: 129900,
    mileage: 45000,
    userId: 'user-1',
    videoUrl: 'https://example.com/videos/civic.mp4',
  }),
  buildCar({
    id: 'car-2',
    title: 'Toyota Corolla XEi',
    brand: 'Toyota',
    model: 'Corolla',
    year: 2022,
    price: 159900,
    mileage: 22000,
    userId: 'user-2',
  }),
];

export const carsHandlers = [
  http.get(`${API_URL}/cars/list/my`, () =>
    HttpResponse.json(buildApiResponse(buildPaginated(cars))),
  ),

  http.get(`${API_URL}/cars/:id`, ({ params }) => {
    const car = cars.find((item) => item.id === params.id);
    if (!car) {
      return HttpResponse.json(
        { statusCode: 404, message: 'Carro não encontrado' },
        { status: 404 },
      );
    }
    return HttpResponse.json(buildApiResponse(car));
  }),

  http.get(`${API_URL}/cars`, () => HttpResponse.json(buildApiResponse(buildPaginated(cars)))),

  http.post(`${API_URL}/cars`, async ({ request }) => {
    const body = (await request.json()) as Record<string, unknown>;
    return HttpResponse.json(buildApiResponse({ ...buildCar(), ...body, id: 'car-created' }), {
      status: 201,
    });
  }),

  http.patch(`${API_URL}/cars/:id`, async ({ request, params }) => {
    const body = (await request.json()) as Record<string, unknown>;
    return HttpResponse.json(buildApiResponse({ ...buildCar(), ...body, id: String(params.id) }));
  }),

  http.delete(`${API_URL}/cars/:id`, () => HttpResponse.json(buildApiResponse({ success: true }))),
];
