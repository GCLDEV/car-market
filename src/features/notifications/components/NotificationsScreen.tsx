import React from 'react';
import { FlatList, RefreshControl } from 'react-native';
import { Box } from '@/shared/components/ui/box';
import { Text } from '@/shared/components/ui/text';
import { SafeAreaView } from '@/shared/components/ui/safe-area-view';
import { Bell } from 'lucide-react-native';
import { NotificationsHeader } from './NotificationsHeader';
import { NotificationItem } from './NotificationItem';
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
  const [refreshing, setRefreshing] = React.useState(false);

  // TODO: buscar da API (ex: useQuery notificationsService.list())
  const notifications: Notification[] = [];

  const onRefresh = React.useCallback(() => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 800);
  }, []);

  const onNotificationPress = React.useCallback((_notification: Notification) => {
    // TODO: navegar para conversa/carro conforme notification.type e data
  }, []);

  return (
    <SafeAreaView className="flex-1 bg-background-0">
      <NotificationsHeader />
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
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      />
    </SafeAreaView>
  );
}
