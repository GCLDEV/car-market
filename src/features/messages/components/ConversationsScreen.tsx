import React, { useCallback } from 'react';
import { FlatList, RefreshControl } from 'react-native';
import { useRouter } from 'expo-router';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import { Box } from '@/shared/components/ui/box';
import { Text } from '@/shared/components/ui/text';
import { HStack } from '@/shared/components/ui/hstack';
import { Pressable } from '@/shared/components/ui/pressable';
import { SafeAreaView } from '@/shared/components/ui/safe-area-view';
import { Spinner } from '@/shared/components/ui/spinner';
import { ChevronRight, MessageCircle } from 'lucide-react-native';
import { ConversationsHeader } from './ConversationsHeader';
import { useAuthStore } from '@/features/auth/stores/authStore';
import { useConversations } from '../hooks/useConversations';
import { useColors } from '@/shared/theme';
import type { Message } from '../types';

interface ConversationsScreenProps {
  onBack?: () => void;
  showBackButton?: boolean;
}

function ConversationItem({
  message,
  currentUserId,
  onPress,
  index,
}: {
  message: Message;
  currentUserId: string;
  onPress: () => void;
  index: number;
}) {
  const colors = useColors();
  const otherUser =
    message.senderId === currentUserId ? message.receiver : message.sender;
  const otherName = otherUser?.name ?? 'Usuário';
  const carTitle = message.car?.title ?? 'Anúncio';
  const isFromMe = message.senderId === currentUserId;
  const initials = otherName
    .split(' ')
    .map((n) => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  const timeAgo = (() => {
    const date = new Date(message.createdAt);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 60) return mins <= 1 ? 'Agora' : `${mins} min`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours}h`;
    const days = Math.floor(hours / 24);
    return `${days}d`;
  })();

  return (
    <Animated.View
      entering={FadeInUp.duration(400).delay(index * 50).springify().damping(18)}
    >
      <Pressable
        onPress={onPress}
        className="flex-row rounded-2xl overflow-hidden mb-4 mx-4"
        style={{
          backgroundColor: colors.background.secondary,
          borderWidth: 1,
          borderColor: colors.background.tertiary,
          shadowColor: colors.black,
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.06,
          shadowRadius: 8,
          elevation: 4,
        }}
      >
        <Box
          className="w-14 h-14 rounded-full items-center justify-center mx-4 my-3"
          style={{ backgroundColor: colors.accentMuted }}
        >
          <Text size="lg" className="font-bold" style={{ color: colors.accent }}>
            {initials}
          </Text>
        </Box>
        <Box className="flex-1 py-3 justify-between min-w-0">
          <HStack className="justify-between items-center">
            <Text size="md" className="text-typography-950 font-bold" numberOfLines={1}>
              {otherName}
            </Text>
            <Text size="xs" className="text-typography-500">
              {timeAgo}
            </Text>
          </HStack>
          <Text size="xs" className="text-typography-500" numberOfLines={1}>
            {carTitle}
          </Text>
          <Text
            size="sm"
            className={`mt-0.5 ${isFromMe ? 'text-typography-500' : 'text-typography-400'}`}
            numberOfLines={2}
          >
            {isFromMe ? 'Você: ' : ''}{message.content}
          </Text>
        </Box>
        <Box className="justify-center pr-4">
          <ChevronRight size={22} color={colors.text.secondary} strokeWidth={2} />
        </Box>
      </Pressable>
    </Animated.View>
  );
}

export function ConversationsScreen({
  onBack,
  showBackButton = false,
}: ConversationsScreenProps) {
  const router = useRouter();
  const colors = useColors();
  const user = useAuthStore((s) => s.user);
  const { data: messages, isLoading, isError, refetch, isRefetching } = useConversations(user?.id);

  const handleConversationPress = useCallback(
    (carId: string, otherUserId: string, otherUserName: string) => {
      const params = new URLSearchParams({
        otherUserId,
        otherUserName: otherUserName || 'Comprador',
      });
      router.push(`/car/${carId}/chat?${params.toString()}`);
    },
    [router],
  );

  const renderItem = useCallback(
    ({ item, index }: { item: Message; index: number }) => {
      const otherUserId =
        item.senderId === user?.id ? item.receiverId : item.senderId;
      const otherUser =
        item.senderId === user?.id ? item.receiver : item.sender;
      const otherUserName = otherUser?.name ?? 'Comprador';
      return (
        <ConversationItem
          message={item}
          currentUserId={user?.id ?? ''}
          onPress={() =>
            handleConversationPress(item.carId, otherUserId, otherUserName)
          }
          index={index}
        />
      );
    },
    [user?.id, handleConversationPress],
  );

  const keyExtractor = useCallback((item: Message) => item.id, []);

  if (!user) {
    return (
      <SafeAreaView className="flex-1 bg-background-0">
        <ConversationsHeader count={0} showBackButton={showBackButton} onBack={onBack} />
        <Box className="flex-1 items-center justify-center px-8">
          <Text size="md" className="text-typography-500 text-center">
            Faça login para ver conversas.
          </Text>
        </Box>
      </SafeAreaView>
    );
  }

  if (isLoading) {
    return (
      <SafeAreaView className="flex-1 bg-background-0">
        <ConversationsHeader count={0} showBackButton={showBackButton} onBack={onBack} />
        <Box className="flex-1 items-center justify-center">
          <Spinner size="large" color={colors.accent} />
          <Text size="sm" className="text-typography-500 mt-4">
            Carregando conversas...
          </Text>
        </Box>
      </SafeAreaView>
    );
  }

  const list = Array.isArray(messages) ? messages : [];

  return (
    <SafeAreaView className="flex-1 bg-background-0">
      <Animated.View entering={FadeInDown.duration(400).springify().damping(18)}>
        <ConversationsHeader
          count={list.length}
          showBackButton={showBackButton}
          onBack={onBack}
        />
      </Animated.View>

      {list.length === 0 ? (
        <Animated.View
          entering={FadeInUp.duration(400).springify().damping(18)}
          className="flex-1 items-center justify-center px-10"
        >
          <Box
            className="w-28 h-28 rounded-3xl items-center justify-center mb-6"
            style={{ backgroundColor: colors.accentMuted }}
          >
            <MessageCircle size={56} color={colors.accent} strokeWidth={1.5} />
          </Box>
          <Text size="xl" className="text-typography-950 font-bold text-center">
            Nenhuma conversa ainda
          </Text>
          <Text size="sm" className="text-typography-500 text-center mt-3">
            Quando você enviar ou receber mensagens sobre anúncios, elas aparecerão aqui
          </Text>
        </Animated.View>
      ) : (
        <FlatList
          data={list}
          renderItem={renderItem}
          keyExtractor={keyExtractor}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingTop: 16, paddingBottom: 132 }}
          refreshControl={
            <RefreshControl
              refreshing={isRefetching && !isLoading}
              onRefresh={refetch}
              tintColor={colors.accent}
            />
          }
        />
      )}
    </SafeAreaView>
  );
}
