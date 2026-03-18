import React from 'react';
import { ScrollView, View } from 'react-native';
import { Box } from '@/shared/components/ui/box';
import { Text } from '@/shared/components/ui/text';
import { SafeAreaView } from '@/shared/components/ui/safe-area-view';
import { Bell } from 'lucide-react-native';
import { NotificationsHeader } from './NotificationsHeader';
import { useColors } from '@/shared/theme';

export function NotificationsScreen() {
  const colors = useColors();

  return (
    <SafeAreaView className="flex-1 bg-background-0">
      <NotificationsHeader />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ flexGrow: 1, paddingHorizontal: 20, paddingTop: 24, paddingBottom: 40 }}
      >
        <Box className="flex-1 items-center justify-center">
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
      </ScrollView>
    </SafeAreaView>
  );
}
