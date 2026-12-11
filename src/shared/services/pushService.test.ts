import { http, HttpResponse } from 'msw';
import { server } from '@test-utils/server';
import { API_URL } from '@test-utils/apiUrl';
import { pushService } from './pushService';

describe('pushService', () => {
  it('registers the Expo push token', async () => {
    let payload: Record<string, unknown> | undefined;
    server.use(
      http.post(`${API_URL}/push/register`, async ({ request }) => {
        payload = (await request.json()) as Record<string, unknown>;
        return HttpResponse.json({ statusCode: 201, data: { success: true } });
      }),
    );

    await pushService.registerToken('ExponentPushToken[test]');

    expect(payload).toEqual({
      token: 'ExponentPushToken[test]',
      platform: 'expo',
    });
  });

  it('propagates API errors', async () => {
    server.use(
      http.post(`${API_URL}/push/register`, () =>
        HttpResponse.json({ message: 'boom' }, { status: 500 }),
      ),
    );

    await expect(pushService.registerToken('token')).rejects.toMatchObject({
      response: { status: 500 },
    });
  });
});
