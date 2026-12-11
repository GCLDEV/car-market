import { fireEvent, screen, waitFor } from '@testing-library/react-native';
import { http, HttpResponse } from 'msw';
import { ChatScreen } from './ChatScreen';
import { renderWithProviders } from '@test-utils/render';
import { resetAllStores } from '@test-utils/resetStores';
import { server } from '@test-utils/server';
import { API_URL } from '@test-utils/apiUrl';
import { buildApiResponse, buildMessage, buildUser } from '@test-utils/factories';
import { useAuthStore } from '@/features/auth/stores/authStore';
import { getSocket, disconnectSocket } from '@/shared/services/socketService';
import { socketMock } from '@test-utils/socketMock';

const chatProps = {
  carId: 'car-1',
  otherUserId: 'user-2',
  otherUserName: 'Maria Oliveira',
  onBack: jest.fn(),
};

describe('ChatScreen', () => {
  beforeEach(async () => {
    await resetAllStores();
  });

  afterEach(() => {
    disconnectSocket();
  });

  it('asks for login when there is no user', async () => {
    await renderWithProviders(<ChatScreen {...chatProps} />);

    expect(
      await screen.findByText('Faça login para enviar mensagens.'),
    ).toBeOnTheScreen();
  });

  it('renders the conversation messages', async () => {
    useAuthStore.getState().setAuth('token-123', buildUser({ id: 'user-1' }));

    await renderWithProviders(<ChatScreen {...chatProps} />);

    expect(
      await screen.findByText('O carro ainda está disponível?'),
    ).toBeOnTheScreen();
    expect(screen.getByText('Sim, pode agendar uma visita.')).toBeOnTheScreen();
    expect(screen.getByText('Maria Oliveira')).toBeOnTheScreen();
  });

  it('sends a message and clears the input', async () => {
    useAuthStore.getState().setAuth('token-123', buildUser({ id: 'user-1' }));
    let payload: Record<string, unknown> | undefined;
    server.use(
      http.post(`${API_URL}/messages`, async ({ request }) => {
        payload = (await request.json()) as Record<string, unknown>;
        return HttpResponse.json(
          buildApiResponse(buildMessage({ id: 'message-created', ...payload })),
          { status: 201 },
        );
      }),
    );

    await renderWithProviders(<ChatScreen {...chatProps} />);
    await screen.findByText('O carro ainda está disponível?');

    await fireEvent.changeText(
      screen.getByPlaceholderText('Digite sua mensagem...'),
      'Tenho interesse',
    );
    await fireEvent.press(screen.getByLabelText('Enviar mensagem'));

    await waitFor(() => {
      expect(screen.getByPlaceholderText('Digite sua mensagem...')).toHaveProp(
        'value',
        '',
      );
    });
    expect(payload).toMatchObject({
      content: 'Tenho interesse',
      senderId: 'user-1',
      receiverId: 'user-2',
      carId: 'car-1',
    });
  });

  it('does not send an empty message', async () => {
    useAuthStore.getState().setAuth('token-123', buildUser({ id: 'user-1' }));
    await renderWithProviders(<ChatScreen {...chatProps} />);
    await screen.findByText('O carro ainda está disponível?');

    await fireEvent.press(screen.getByLabelText('Enviar mensagem'));

    expect(screen.getByPlaceholderText('Digite sua mensagem...')).toHaveProp(
      'value',
      '',
    );
  });

  it('shows the typing indicator from the socket', async () => {
    useAuthStore.getState().setAuth('token-123', buildUser({ id: 'user-1' }));
    getSocket('token-123');

    await renderWithProviders(<ChatScreen {...chatProps} />);
    await screen.findByText('O carro ainda está disponível?');

    socketMock.emit('typing:start', {
      carId: 'car-1',
      senderId: 'user-2',
      senderName: 'Maria Oliveira',
    });

    expect(
      await screen.findByText('Maria Oliveira está digitando...'),
    ).toBeOnTheScreen();
  });
});
