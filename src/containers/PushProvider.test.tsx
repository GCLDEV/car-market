import { Text } from 'react-native';
import { waitFor } from '@testing-library/react-native';
import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import { PushProvider } from './PushProvider';
import { renderWithProviders } from '@test-utils/render';
import { resetAllStores } from '@test-utils/resetStores';
import { useAuthStore } from '@/features/auth/stores/authStore';
import { buildUser } from '@test-utils/factories';
import { pushService } from '@/shared/services/pushService';
import { mockRouter } from '@test-utils/routerMock';

describe('PushProvider', () => {
  beforeEach(async () => {
    await resetAllStores();
    jest.clearAllMocks();
    (Device as { isDevice: boolean }).isDevice = true;
    jest
      .mocked(Notifications.getPermissionsAsync)
      .mockResolvedValue({ status: 'granted' } as never);
    jest
      .mocked(Notifications.requestPermissionsAsync)
      .mockResolvedValue({ status: 'granted' } as never);
  });

  it('does not register push while unauthenticated', async () => {
    await renderWithProviders(
      <PushProvider>
        <Text>child</Text>
      </PushProvider>,
    );

    await waitFor(() =>
      expect(Notifications.getPermissionsAsync).not.toHaveBeenCalled(),
    );
  });

  it('registers the push token for an authenticated user', async () => {
    const register = jest
      .spyOn(pushService, 'registerToken')
      .mockResolvedValue({} as never);
    useAuthStore.getState().setAuth('token-123', buildUser());

    await renderWithProviders(
      <PushProvider>
        <Text>child</Text>
      </PushProvider>,
    );

    await waitFor(() =>
      expect(register).toHaveBeenCalledWith('ExponentPushToken[test]'),
    );
    expect(Notifications.getExpoPushTokenAsync).toHaveBeenCalledWith({
      projectId: 'test-project-id',
    });
    register.mockRestore();
  });

  it('does not request a token when permission is denied', async () => {
    jest
      .mocked(Notifications.getPermissionsAsync)
      .mockResolvedValue({ status: 'denied' } as never);
    jest
      .mocked(Notifications.requestPermissionsAsync)
      .mockResolvedValue({ status: 'denied' } as never);
    useAuthStore.getState().setAuth('token-123', buildUser());

    await renderWithProviders(
      <PushProvider>
        <Text>child</Text>
      </PushProvider>,
    );

    await waitFor(() =>
      expect(Notifications.requestPermissionsAsync).toHaveBeenCalled(),
    );
    expect(Notifications.getExpoPushTokenAsync).not.toHaveBeenCalled();
  });

  it('navigates to the chat when a notification is tapped', async () => {
    await renderWithProviders(
      <PushProvider>
        <Text>child</Text>
      </PushProvider>,
    );

    const listener = jest.mocked(
      Notifications.addNotificationResponseReceivedListener,
    ).mock.calls[0][0];
    listener({
      notification: {
        request: {
          content: { data: { carId: 'car-1', senderId: 'user-2' } },
        },
      },
    } as never);

    expect(mockRouter.push).toHaveBeenCalledWith(
      '/car/car-1/chat?otherUserId=user-2',
    );
  });
});
