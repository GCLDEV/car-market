import { http, HttpResponse } from 'msw';
import { API_URL } from '@test-utils/apiUrl';
import {
  buildApiResponse,
  buildUser,
} from '@test-utils/factories';

export const authUser = buildUser({
  id: 'user-1',
  name: 'Maria Oliveira',
  email: 'maria@example.com',
});

export const authHandlers = [
  http.post(`${API_URL}/auth/login`, async ({ request }) => {
    const body = (await request.json()) as { email: string; password: string };
    if (body.password !== 'Senha@123') {
      return HttpResponse.json(
        {
          statusCode: 401,
          message: 'Credenciais inválidas',
          timestamp: '2026-02-01T15:30:00.000Z',
          path: '/auth/login',
          method: 'POST',
        },
        { status: 401 },
      );
    }
    return HttpResponse.json(
      buildApiResponse({
        user: { ...authUser, email: body.email },
        accessToken: 'test-access-token',
      }),
    );
  }),

  http.post(`${API_URL}/auth/register`, async ({ request }) => {
    const body = (await request.json()) as { name: string; email: string };
    return HttpResponse.json(
      buildApiResponse({
        user: { ...authUser, name: body.name, email: body.email },
        accessToken: 'test-access-token',
      }),
      { status: 201 },
    );
  }),

  http.get(`${API_URL}/auth/me`, () => HttpResponse.json(buildApiResponse(authUser))),

  http.patch(`${API_URL}/users/:id`, async ({ request, params }) => {
    const body = (await request.json()) as Record<string, unknown>;
    return HttpResponse.json(
      buildApiResponse({ ...authUser, id: String(params.id), ...body }),
    );
  }),
];
