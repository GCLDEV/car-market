import React from 'react';
import { View } from 'react-native';
import { Text } from '@/shared/components/ui/text';
import { Pressable } from '@/shared/components/ui/pressable';
import { Car, ChevronRight, Heart, MessageCircle, Bell } from 'lucide-react-native';
import { useColors } from '@/shared/theme';
import type { Notification } from '../types';

const ICON_SIZE = 22;
const ICON_BOX_SIZE = 48;

const TYPE_ICONS = {
  MESSAGE: MessageCircle,
  CAR_UPDATE: Car,
  FAVORITE: Heart,
  OTHER: Bell,
} as const;

function formatTimeAgo(isoDate: string): string {
  const date = new Date(isoDate);
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'Agora';
  if (mins < 60) return `${mins} min`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d`;
  return date.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' });
}

interface NotificationItemProps {
  notification: Notification;
  onPress?: (notification: Notification) => void;
}

export function NotificationItem({ notification, onPress }: NotificationItemProps) {
  const colors = useColors();
  const Icon = TYPE_ICONS[notification.type];
  const isUnread = !notification.readAt;

  return (
    <Pressable
      onPress={() => onPress?.(notification)}
      accessibilityRole="button"
      accessibilityLabel={`Abrir notificação ${notification.title}`}
      style={({ pressed }) => ({ opacity: pressed ? 0.95 : 1 })}
    >
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'stretch',
          minHeight: ICON_BOX_SIZE + 24,
          borderRadius: 20,
          overflow: 'hidden',
          backgroundColor: isUnread ? colors.accentMuted : colors.background.tertiary,
          borderWidth: 1,
          borderColor: isUnread ? colors.accent : colors.background.tertiary,
          borderLeftWidth: isUnread ? 4 : 1,
          borderLeftColor: isUnread ? colors.accent : colors.background.tertiary,
        }}
      >
        {/* Indicador de não lida */}
        {isUnread && (
          <View
            style={{
              position: 'absolute',
              top: 12,
              right: 44,
              width: 8,
              height: 8,
              borderRadius: 4,
              backgroundColor: colors.accent,
              zIndex: 1,
            }}
          />
        )}

        {/* Ícone */}
        <View
          style={{
            width: ICON_BOX_SIZE,
            height: ICON_BOX_SIZE,
            margin: 12,
            borderRadius: 14,
            backgroundColor: isUnread ? colors.accent : colors.accentMuted,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Icon
            size={ICON_SIZE}
            color={isUnread ? colors.white : colors.accent}
            strokeWidth={1.5}
          />
        </View>

        {/* Conteúdo */}
        <View
          style={{
            flex: 1,
            paddingVertical: 12,
            paddingRight: 12,
            justifyContent: 'space-between',
            minWidth: 0,
          }}
        >
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'flex-start',
              gap: 8,
            }}
          >
            <Text
              size="md"
              className={
                isUnread ? 'text-typography-950 font-bold' : 'text-typography-700 font-medium'
              }
              numberOfLines={1}
              style={{ flex: 1, minWidth: 0 }}
            >
              {notification.title}
            </Text>
            <Text size="xs" className={isUnread ? 'text-typography-600' : 'text-typography-500'}>
              {formatTimeAgo(notification.createdAt)}
            </Text>
          </View>
          <Text
            size="sm"
            className={isUnread ? 'text-typography-600' : 'text-typography-500'}
            numberOfLines={2}
          >
            {notification.message}
          </Text>
        </View>

        <View style={{ justifyContent: 'center', paddingRight: 12 }}>
          <ChevronRight size={22} color={colors.text.secondary} strokeWidth={2} />
        </View>
      </View>
    </Pressable>
  );
}
