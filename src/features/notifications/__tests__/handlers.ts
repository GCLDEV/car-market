import { http, HttpResponse } from 'msw';
import { API_URL } from '@test-utils/apiUrl';
import { buildApiResponse, buildNotification, buildPaginated } from '@test-utils/factories';

export const notifications = [
  buildNotification({ id: 'notification-1' }),
  buildNotification({
    id: 'notification-2',
    title: 'Anúncio atualizado',
    type: 'CAR_UPDATE',
    readAt: '2026-02-01T16:00:00.000Z',
  }),
];

export const notificationsHandlers = [
  http.get(`${API_URL}/notifications`, () =>
    HttpResponse.json(buildApiResponse(buildPaginated(notifications))),
  ),

  http.patch(`${API_URL}/notifications/read-all`, () =>
    HttpResponse.json(buildApiResponse({ success: true })),
  ),

  http.patch(`${API_URL}/notifications/:id/read`, ({ params }) =>
    HttpResponse.json(
      buildApiResponse({
        ...buildNotification(),
        id: String(params.id),
        readAt: '2026-02-01T16:00:00.000Z',
      }),
    ),
  ),
];
