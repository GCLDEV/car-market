import type { User } from '@/features/auth/types';
import type { Car } from '@/features/cars/types';
import type { Message } from '@/features/messages/types';
import type { Notification } from '@/features/notifications/types';

let sequence = 0;
const nextId = (prefix: string) => `${prefix}-${++sequence}`;

export function resetFactorySequence() {
  sequence = 0;
}

export function buildUser(overrides: Partial<User> = {}): User {
  return {
    id: nextId('user'),
    name: 'Maria Oliveira',
    email: 'maria.oliveira@example.com',
    phone: '(11) 99999-1234',
    avatarUrl: null,
    role: 'BUYER',
    ...overrides,
  };
}

export function buildSeller(overrides: Partial<User> = {}): User {
  return buildUser({
    name: 'Carlos Souza',
    email: 'carlos@example.com',
    role: 'SELLER',
    ...overrides,
  });
}

export function buildCar(overrides: Partial<Car> = {}): Car {
  return {
    id: nextId('car'),
    title: 'Honda Civic EXL 2.0',
    brand: 'Honda',
    model: 'Civic',
    year: 2021,
    price: 129900,
    mileage: 45000,
    color: 'Prata',
    description: 'Único dono, revisões em dia.',
    imageUrl: 'https://example.com/civic.jpg',
    videoUrl: null,
    status: 'ACTIVE',
    userId: 'user-1',
    createdAt: '2026-01-10T12:00:00.000Z',
    updatedAt: '2026-01-10T12:00:00.000Z',
    user: { id: 'user-1', name: 'Carlos Souza', email: 'carlos@example.com', phone: null },
    ...overrides,
  };
}

export function buildMessage(overrides: Partial<Message> = {}): Message {
  return {
    id: nextId('message'),
    content: 'O carro ainda está disponível?',
    senderId: 'user-1',
    receiverId: 'user-2',
    carId: 'car-1',
    readAt: null,
    createdAt: '2026-02-01T15:30:00.000Z',
    sender: { id: 'user-1', name: 'Carlos Souza' },
    receiver: { id: 'user-2', name: 'Maria Oliveira' },
    car: { id: 'car-1', title: 'Honda Civic EXL 2.0' },
    ...overrides,
  };
}

export function buildNotification(overrides: Partial<Notification> = {}): Notification {
  return {
    id: nextId('notification'),
    title: 'Nova mensagem',
    message: 'Você recebeu uma mensagem sobre Honda Civic EXL 2.0',
    type: 'MESSAGE',
    readAt: null,
    createdAt: '2026-02-01T15:30:00.000Z',
    data: { carId: 'car-1', senderId: 'user-1' },
    ...overrides,
  };
}

export function buildPaginated<T>(
  data: T[],
  overrides: Partial<{
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> = {},
) {
  return {
    data,
    meta: {
      total: overrides.total ?? data.length,
      page: overrides.page ?? 1,
      limit: overrides.limit ?? 20,
      totalPages: overrides.totalPages ?? 1,
    },
  };
}

export function buildApiResponse<T>(data: T) {
  return {
    statusCode: 200,
    data,
    timestamp: '2026-02-01T15:30:00.000Z',
  };
}
