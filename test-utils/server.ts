import { setupServer } from 'msw/node';
import { http, HttpResponse } from 'msw';
import { API_URL } from '@test-utils/apiUrl';
import { authHandlers } from '@/features/auth/__tests__/handlers';
import { carsHandlers } from '@/features/cars/__tests__/handlers';
import { messagesHandlers } from '@/features/messages/__tests__/handlers';
import { notificationsHandlers } from '@/features/notifications/__tests__/handlers';

export const server = setupServer(
  ...authHandlers,
  ...carsHandlers,
  ...messagesHandlers,
  ...notificationsHandlers,
  http.post(`${API_URL}/push/register`, () =>
    HttpResponse.json({ statusCode: 201, data: { success: true } }),
  ),
  http.post(`${API_URL}/upload/image`, () =>
    HttpResponse.json({
      statusCode: 201,
      data: { url: 'https://cdn.example.com/uploaded.jpg', filename: 'uploaded.jpg' },
    }),
  ),
);
