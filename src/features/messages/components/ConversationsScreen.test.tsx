import { fireEvent, screen } from '@testing-library/react-native';
import { http, HttpResponse } from 'msw';
import { ConversationsScreen } from './ConversationsScreen';
import { renderWithProviders } from '@test-utils/render';
import { resetAllStores } from '@test-utils/resetStores';
import { server } from '@test-utils/server';
import { API_URL } from '@test-utils/apiUrl';
import { useAuthStore } from '@/features/auth/stores/authStore';
import { buildApiResponse, buildUser } from '@test-utils/factories';
import { mockRouter } from '@test-utils/routerMock';

describe('ConversationsScreen', () => {
  beforeEach(async () => {
    await resetAllStores();
  });

  it('asks for login when there is no user', async () => {
    await renderWithProviders(<ConversationsScreen />);

    expect(screen.getByText('Faça login para ver conversas.')).toBeOnTheScreen();
  });

  it('lists the conversations of the logged user', async () => {
    useAuthStore.getState().setAuth('token-123', buildUser({ id: 'user-1' }));

    await renderWithProviders(<ConversationsScreen />);

    expect(await screen.findByText('2 conversas')).toBeOnTheScreen();
    expect(screen.getByText('Você: Sim, pode agendar uma visita.')).toBeOnTheScreen();
    expect(screen.getByText('O carro ainda está disponível?')).toBeOnTheScreen();
  });

  it('opens the chat of the selected conversation', async () => {
    useAuthStore.getState().setAuth('token-123', buildUser({ id: 'user-1' }));
    await renderWithProviders(<ConversationsScreen />);
    await screen.findByText('2 conversas');

    await fireEvent.press(screen.getByText('O carro ainda está disponível?'));

    expect(mockRouter.push).toHaveBeenCalledWith(
      '/car/car-1/chat?otherUserId=user-2&otherUserName=Maria+Oliveira',
    );
  });

  it('shows the empty state', async () => {
    useAuthStore.getState().setAuth('token-123', buildUser({ id: 'user-1' }));
    server.use(
      http.get(`${API_URL}/messages/conversations/:userId`, () =>
        HttpResponse.json(buildApiResponse([])),
      ),
    );

    await renderWithProviders(<ConversationsScreen />);

    expect(await screen.findByText('Nenhuma conversa ainda')).toBeOnTheScreen();
  });
});
