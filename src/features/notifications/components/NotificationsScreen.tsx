import React from 'react';
import { FlatList, RefreshControl } from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { Box } from '@/shared/components/ui/box';
import { Text } from '@/shared/components/ui/text';
import { SafeAreaView } from '@/shared/components/ui/safe-area-view';
import { Spinner } from '@/shared/components/ui/spinner';
import { Bell } from 'lucide-react-native';
import { NotificationsHeader } from './NotificationsHeader';
import { NotificationItem } from './NotificationItem';
import { useNotifications, useMarkNotificationAsRead, useMarkAllNotificationsAsRead } from '../hooks/useNotifications';
import { useColors } from '@/shared/theme';
import type { Notification } from '../types';

const LIST_PADDING = { paddingHorizontal: 20, paddingTop: 24, paddingBottom: 40 };
const ITEM_GAP = 12;

function EmptyState() {
  const colors = useColors();
  return (
    <Box className="flex-1 items-center justify-center" style={{ minHeight: 300 }}>
      <Box
        className="w-24 h-24 rounded-3xl items-center justify-center mb-6"
        style={{
          backgroundColor: colors.accentMuted,
          borderWidth: 1,
          borderColor: colors.background.tertiary,
        }}
      >
        <Bell size={48} color={colors.accent} strokeWidth={1.5} />
      </Box>
      <Text size="xl" className="text-typography-950 font-bold text-center">
        Nenhuma notificação
      </Text>
      <Text size="sm" className="text-typography-500 text-center mt-3 px-4">
        Quando você receber notificações sobre novos anúncios, mensagens ou atualizações, elas aparecerão aqui.
      </Text>
    </Box>
  );
}

export function NotificationsScreen() {
  const router = useRouter();
  const { data, isLoading, refetch, isRefetching } = useNotifications({
    page: 1,
    limit: 20,
  });
  const markAsRead = useMarkNotificationAsRead();
  const markAllAsRead = useMarkAllNotificationsAsRead();
  const notifications: Notification[] = data?.data ?? [];
  const unreadCount = notifications.filter((n) => !n.readAt).length;

  const onRefresh = React.useCallback(() => {
    refetch();
  }, [refetch]);

  useFocusEffect(
    React.useCallback(() => {
      refetch();
    }, [refetch]),
  );

  const onNotificationPress = React.useCallback(
    (notification: Notification) => {
      if (!notification.readAt) {
        markAsRead.mutate(notification.id);
      }

      const data = notification.data as { carId?: string; senderId?: string } | undefined;
      const carId = data?.carId;
      const senderId = data?.senderId;

      switch (notification.type) {
        case 'MESSAGE':
          if (carId && senderId) {
            const params = new URLSearchParams({
              otherUserId: senderId,
              otherUserName: 'Usuário',
            });
            router.push(`/car/${carId}/chat?${params.toString()}`);
          } else if (carId) {
            router.push(`/car/${carId}`);
          }
          break;
        case 'FAVORITE':
        case 'CAR_UPDATE':
          if (carId) {
            router.push(`/car/${carId}`);
          }
          break;
        case 'OTHER':
        default:
          break;
      }
    },
    [router, markAsRead],
  );

  if (isLoading) {
    return (
      <SafeAreaView className="flex-1 bg-background-0">
        <NotificationsHeader unreadCount={0} />
        <Box className="flex-1 items-center justify-center">
          <Spinner size="large" />
        </Box>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-background-0">
      <NotificationsHeader
        unreadCount={unreadCount}
        onMarkAllAsRead={() => markAllAsRead.mutate()}
        isMarkingAll={markAllAsRead.isPending}
      />
      <FlatList
        data={notifications}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <Box style={{ marginBottom: ITEM_GAP }}>
            <NotificationItem notification={item} onPress={onNotificationPress} />
          </Box>
        )}
        ListEmptyComponent={EmptyState}
        contentContainerStyle={[LIST_PADDING, { flexGrow: notifications.length ? 0 : 1 }]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={isRefetching} onRefresh={onRefresh} />
        }
      />
    </SafeAreaView>
  );
}
