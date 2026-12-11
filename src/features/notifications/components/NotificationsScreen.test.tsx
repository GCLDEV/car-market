import { fireEvent, screen } from '@testing-library/react-native';
import { http, HttpResponse } from 'msw';
import { NotificationsScreen } from './NotificationsScreen';
import { renderWithProviders } from '@test-utils/render';
import { resetAllStores } from '@test-utils/resetStores';
import { server } from '@test-utils/server';
import { API_URL } from '@test-utils/apiUrl';
import { buildApiResponse, buildPaginated } from '@test-utils/factories';
import { mockRouter } from '@test-utils/routerMock';

describe('NotificationsScreen', () => {
  beforeEach(async () => {
    await resetAllStores();
  });

  it('renders the notifications and the unread count action', async () => {
    await renderWithProviders(<NotificationsScreen />);

    expect(await screen.findByText('Nova mensagem')).toBeOnTheScreen();
    expect(screen.getByText('Anúncio atualizado')).toBeOnTheScreen();
    expect(screen.getByText('Marcar todas como lidas')).toBeOnTheScreen();
  });

  it('shows the empty state', async () => {
    server.use(
      http.get(`${API_URL}/notifications`, () =>
        HttpResponse.json(buildApiResponse(buildPaginated([]))),
      ),
    );

    await renderWithProviders(<NotificationsScreen />);

    expect(await screen.findByText('Nenhuma notificação')).toBeOnTheScreen();
  });

  it('marks a notification as read and opens the related chat', async () => {
    let markedId: string | undefined;
    server.use(
      http.patch(`${API_URL}/notifications/:id/read`, ({ params }) => {
        markedId = String(params.id);
        return HttpResponse.json(buildApiResponse({ success: true }));
      }),
    );

    await renderWithProviders(<NotificationsScreen />);
    await screen.findByText('Nova mensagem');

    await fireEvent.press(
      screen.getByLabelText('Abrir notificação Nova mensagem'),
    );

    expect(markedId).toBe('notification-1');
    expect(mockRouter.push).toHaveBeenCalledWith(
      '/car/car-1/chat?otherUserId=user-1&otherUserName=Usu%C3%A1rio',
    );
  });

  it('marks all notifications as read', async () => {
    let called = false;
    server.use(
      http.patch(`${API_URL}/notifications/read-all`, () => {
        called = true;
        return HttpResponse.json(buildApiResponse({ success: true }));
      }),
    );

    await renderWithProviders(<NotificationsScreen />);
    await screen.findByText('Nova mensagem');

    await fireEvent.press(screen.getByText('Marcar todas como lidas'));

    expect(called).toBe(true);
  });
});
