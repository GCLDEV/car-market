import { http, HttpResponse } from 'msw';
import { server } from '@test-utils/server';
import { API_URL } from '@test-utils/apiUrl';
import { buildApiResponse, buildNotification, buildPaginated } from '@test-utils/factories';
import { notificationsService } from './notificationsService';

describe('notificationsService', () => {
  it('lists notifications with default pagination', async () => {
    let received: URLSearchParams | undefined;
    server.use(
      http.get(`${API_URL}/notifications`, ({ request }) => {
        received = new URL(request.url).searchParams;
        return HttpResponse.json(buildApiResponse(buildPaginated([])));
      }),
    );

    await notificationsService.list();

    expect(received?.get('page')).toBe('1');
    expect(received?.get('limit')).toBe('20');
  });

  it('marks a notification as read', async () => {
    const response = await notificationsService.markAsRead('notification-1');

    expect(response.data.data.id).toBe('notification-1');
    expect(response.data.data.readAt).not.toBeNull();
  });

  it('marks every notification as read', async () => {
    const response = await notificationsService.markAllAsRead();

    expect(response.data.data).toEqual({ success: true });
  });

  it('propagates API failures', async () => {
    server.use(
      http.patch(`${API_URL}/notifications/read-all`, () =>
        HttpResponse.json({ message: 'boom' }, { status: 500 }),
      ),
    );

    await expect(notificationsService.markAllAsRead()).rejects.toMatchObject({
      response: { status: 500 },
    });
  });

  it('builds notification payloads with the expected shape', () => {
    const notification = buildNotification();

    expect(notification).toMatchObject({
      id: expect.any(String),
      title: expect.any(String),
      type: 'MESSAGE',
    });
  });
});
