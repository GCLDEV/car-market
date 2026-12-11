import { http, HttpResponse } from 'msw';
import { API_URL } from '@test-utils/apiUrl';
import {
  buildApiResponse,
  buildMessage,
  buildPaginated,
} from '@test-utils/factories';

export const messages = [
  buildMessage({
    id: 'message-1',
    content: 'O carro ainda está disponível?',
    senderId: 'user-2',
    receiverId: 'user-1',
    carId: 'car-1',
    sender: { id: 'user-2', name: 'Maria Oliveira' },
    receiver: { id: 'user-1', name: 'Carlos Souza' },
  }),
  buildMessage({
    id: 'message-2',
    content: 'Sim, pode agendar uma visita.',
    senderId: 'user-1',
    receiverId: 'user-2',
    carId: 'car-1',
    createdAt: '2026-02-01T15:32:00.000Z',
    sender: { id: 'user-1', name: 'Carlos Souza' },
    receiver: { id: 'user-2', name: 'Maria Oliveira' },
  }),
];

export const messagesHandlers = [
  http.get(`${API_URL}/messages/conversations/:userId`, () =>
    HttpResponse.json(buildApiResponse(messages)),
  ),

  http.get(`${API_URL}/messages/conversation/:userId/:otherUserId`, () =>
    HttpResponse.json(buildApiResponse(buildPaginated(messages))),
  ),

  http.post(`${API_URL}/messages`, async ({ request }) => {
    const body = (await request.json()) as Record<string, unknown>;
    return HttpResponse.json(
      buildApiResponse(buildMessage({ ...body, id: 'message-created' })),
      { status: 201 },
    );
  }),
];
