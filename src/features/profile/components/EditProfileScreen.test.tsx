import { fireEvent, screen, waitFor } from '@testing-library/react-native';
import { http, HttpResponse } from 'msw';
import { EditProfileScreen } from './EditProfileScreen';
import { renderWithProviders } from '@test-utils/render';
import { resetAllStores } from '@test-utils/resetStores';
import { server } from '@test-utils/server';
import { API_URL } from '@test-utils/apiUrl';
import { useAuthStore } from '@/features/auth/stores/authStore';
import { buildUser } from '@test-utils/factories';
import { mockRouter } from '@test-utils/routerMock';

describe('EditProfileScreen', () => {
  beforeEach(async () => {
    await resetAllStores();
    useAuthStore.getState().setAuth(
      'token-123',
      buildUser({
        id: 'user-1',
        name: 'Maria Oliveira',
        email: 'maria@example.com',
        phone: '(11) 99999-1234',
      }),
    );
  });

  it('prefills the current user data', async () => {
    await renderWithProviders(<EditProfileScreen />);

    expect(screen.getByDisplayValue('Maria Oliveira')).toBeOnTheScreen();
    expect(screen.getByDisplayValue('maria@example.com')).toBeOnTheScreen();
    expect(screen.getByDisplayValue('(11) 99999-1234')).toBeOnTheScreen();
  });

  it('saves the profile and goes back', async () => {
    let payload: Record<string, unknown> | undefined;
    server.use(
      http.patch(`${API_URL}/users/:id`, async ({ request }) => {
        payload = (await request.json()) as Record<string, unknown>;
        return HttpResponse.json({
          statusCode: 200,
          data: { ...buildUser({ id: 'user-1' }), ...payload },
          timestamp: '',
        });
      }),
    );

    await renderWithProviders(<EditProfileScreen />);

    await fireEvent.changeText(
      screen.getByDisplayValue('Maria Oliveira'),
      'Maria Souza',
    );
    await fireEvent.press(screen.getByText('Salvar alterações'));

    await waitFor(() => expect(mockRouter.back).toHaveBeenCalledTimes(1));
    expect(payload).toMatchObject({ name: 'Maria Souza' });
    expect(useAuthStore.getState().user?.name).toBe('Maria Souza');
  });

  it('shows the API error when saving fails', async () => {
    server.use(
      http.patch(`${API_URL}/users/:id`, () =>
        HttpResponse.json({ message: ['E-mail já cadastrado'] }, { status: 409 }),
      ),
    );

    await renderWithProviders(<EditProfileScreen />);

    await fireEvent.press(screen.getByText('Salvar alterações'));

    expect(
      await screen.findByText('E-mail já cadastrado'),
    ).toBeOnTheScreen();
    expect(mockRouter.back).not.toHaveBeenCalled();
  });
});
