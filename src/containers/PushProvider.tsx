import React, { useEffect, useRef } from 'react';
import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import Constants from 'expo-constants';
import { isRunningInExpoGo } from 'expo';
import { useRouter } from 'expo-router';
import { useAuthStore } from '@/features/auth/stores/authStore';
import { pushService } from '@/shared/services/pushService';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

export function PushProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const token = useAuthStore((s) => s.token);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const registered = useRef(false);

  useEffect(() => {
    if (!isAuthenticated || !token) {
      registered.current = false;
      return;
    }

    let isMounted = true;

    async function registerForPush() {
      if (!Device.isDevice) return;
      // push remoto não existe no Expo Go para Android desde SDK 53
      if (Platform.OS === 'android' && isRunningInExpoGo()) return;

      const { status: existing } = await Notifications.getPermissionsAsync();
      let final = existing;

      if (existing !== 'granted') {
        const { status } = await Notifications.requestPermissionsAsync();
        final = status;
      }

      if (final !== 'granted') return;

      const projectId =
        Constants.expoConfig?.extra?.eas?.projectId ??
        process.env.EXPO_PUBLIC_EAS_PROJECT_ID;
      if (!projectId) {
        if (__DEV__) console.warn('[Push] Project ID não encontrado');
        return;
      }

      const pushToken = await Notifications.getExpoPushTokenAsync({
        projectId,
      });

      if (isMounted && pushToken?.data && !registered.current) {
        try {
          await pushService.registerToken(pushToken.data);
          registered.current = true;
          if (__DEV__) console.log('[Push] Token registrado');
        } catch (err) {
          if (__DEV__) console.warn('[Push] Erro ao registrar token:', err);
        }
      }
    }

    registerForPush();

    return () => {
      isMounted = false;
    };
  }, [isAuthenticated, token]);

  useEffect(() => {
    const sub = Notifications.addNotificationResponseReceivedListener(
      (response) => {
        const data = response.notification.request.content.data as {
          carId?: string;
          senderId?: string;
        };
        if (data?.carId) {
          router.push(
            `/car/${data.carId}/chat${data.senderId ? `?otherUserId=${data.senderId}` : ''}` as never,
          );
        }
      },
    );

    return () => sub.remove();
  }, [router]);

  return <>{children}</>;
}
