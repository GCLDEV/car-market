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
import { ArrowLeft, MessageCircle, User } from 'lucide-react-native';
import { DrawerMenuButton } from '@/shared/components/DrawerMenuButton';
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
}: {
  message: Message;
  currentUserId: string;
  onPress: () => void;
}) {
  const colors = useColors();
  const otherUser =
    message.senderId === currentUserId ? message.receiver : message.sender;
  const otherName = otherUser?.name ?? 'Usuário';
  const carTitle = message.car?.title ?? 'Anúncio';
  const isFromMe = message.senderId === currentUserId;

  return (
    <Pressable onPress={onPress}>
      <HStack
        className="p-4 border-b border-outline-100 items-center"
        space="md"
      >
        <Box
          className="w-12 h-12 rounded-full items-center justify-center"
          style={{ backgroundColor: colors.accent }}
        >
          <User size={24} color={colors.white} strokeWidth={2} />
        </Box>
        <Box className="flex-1">
          <Text size="md" className="text-typography-950 font-semibold">
            {otherName}
          </Text>
          <Text size="xs" className="text-typography-500" numberOfLines={1}>
            {carTitle}
          </Text>
          <Text
            size="sm"
            className={`mt-1 ${isFromMe ? 'text-typography-500' : 'text-typography-400'}`}
            numberOfLines={2}
          >
            {isFromMe ? 'Você: ' : ''}{message.content}
          </Text>
        </Box>
      </HStack>
    </Pressable>
  );
}

export function ConversationsScreen({
  onBack,
  showBackButton = true,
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
    ({ item }: { item: Message }) => {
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
        />
      );
    },
    [user?.id, handleConversationPress],
  );

  const keyExtractor = useCallback((item: Message) => item.id, []);

  if (!user) {
    return (
      <SafeAreaView className="flex-1 bg-background-0">
        <Box className="flex-1 items-center justify-center">
          <Text size="md" className="text-typography-400">
            Faça login para ver conversas.
          </Text>
        </Box>
      </SafeAreaView>
    );
  }

  if (isLoading) {
    return (
      <SafeAreaView className="flex-1 bg-background-0">
        <Box className="flex-1 items-center justify-center">
          <Spinner size="large" color={colors.accent} />
        </Box>
      </SafeAreaView>
    );
  }

  const list = Array.isArray(messages) ? messages : [];

  return (
    <SafeAreaView className="flex-1 bg-background-0">
      <Animated.View
        entering={FadeInDown.duration(400).springify().damping(18)}
      >
        <HStack className="items-center px-4 py-4 border-b border-outline-100">
          {showBackButton && onBack ? (
            <Pressable onPress={onBack} className="p-2 mr-2">
              <ArrowLeft size={24} color={colors.text.secondary} strokeWidth={2} />
            </Pressable>
          ) : (
            <DrawerMenuButton />
          )}
          <Text size="md" className="text-typography-950 font-semibold flex-1">
            Conversas
          </Text>
        </HStack>
      </Animated.View>

      {list.length === 0 ? (
        <Animated.View
          entering={FadeInUp.duration(400).springify()}
          className="flex-1 items-center justify-center py-20"
        >
          <MessageCircle size={48} color={colors.text.placeholder} strokeWidth={1.5} />
          <Text size="md" className="text-typography-500 text-center mt-4">
            Nenhuma conversa ainda
          </Text>
        </Animated.View>
      ) : (
        <FlatList
          data={list}
          renderItem={renderItem}
          keyExtractor={keyExtractor}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 132 }}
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
