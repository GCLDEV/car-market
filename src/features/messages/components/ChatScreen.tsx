import React, { useCallback, useState } from 'react';
import {
  FlatList,
  KeyboardAvoidingView,
  Platform,
  RefreshControl,
  TextInput,
} from 'react-native';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import { Box } from '@/shared/components/ui/box';
import { Text } from '@/shared/components/ui/text';
import { HStack } from '@/shared/components/ui/hstack';
import { Pressable } from '@/shared/components/ui/pressable';
import { SafeAreaView } from '@/shared/components/ui/safe-area-view';
import { Spinner } from '@/shared/components/ui/spinner';
import { ArrowLeft, Send } from 'lucide-react-native';
import { useAuthStore } from '@/features/auth/stores/authStore';
import { useCar } from '@/features/cars/hooks/useCar';
import { useMessages } from '../hooks/useMessages';
import { useSendMessage } from '../hooks/useSendMessage';
import { useColors } from '@/shared/theme';
import type { Message } from '../types';

interface ChatScreenProps {
  carId: string | undefined;
  otherUserId?: string; // quando vendedor abre: ID do comprador
  otherUserName?: string; // nome do comprador (quando vendedor abre)
  onBack: () => void;
}

function MessageBubble({
  message,
  isOwn,
}: {
  message: Message;
  isOwn: boolean;
}) {
  const colors = useColors();

  return (
    <HStack
      className={`mb-3 ${isOwn ? 'justify-end' : 'justify-start'}`}
    >
      <Box
        className="max-w-[80%] px-4 py-3 rounded-2xl"
        style={{
          backgroundColor: isOwn ? colors.accent : colors.background.tertiary,
          borderBottomRightRadius: isOwn ? 4 : 16,
          borderBottomLeftRadius: isOwn ? 16 : 4,
        }}
      >
        <Text
          size="sm"
          className={isOwn ? 'text-white' : 'text-typography-100'}
        >
          {message.content}
        </Text>
        <Text
          size="xs"
          className={`mt-1 ${isOwn ? 'text-white/80' : 'text-typography-500'}`}
        >
          {new Date(message.createdAt).toLocaleTimeString('pt-BR', {
            hour: '2-digit',
            minute: '2-digit',
          })}
        </Text>
      </Box>
    </HStack>
  );
}

export function ChatScreen({
  carId,
  otherUserId,
  otherUserName,
  onBack,
}: ChatScreenProps) {
  const colors = useColors();
  const user = useAuthStore((s) => s.user);
  const [inputText, setInputText] = useState('');

  const { data: car, isLoading: carLoading, isError: carError } = useCar(carId);
  const currentUserId = user?.id;
  const otherId = otherUserId ?? car?.user?.id;

  const { data: messagesData, isLoading: messagesLoading, refetch: refetchMessages, isRefetching } = useMessages(
    currentUserId,
    otherId,
    carId
  );
  const sendMessage = useSendMessage();

  const messages = messagesData?.data ?? [];
  const carTitle = car?.title ?? 'Anúncio';
  const displayName =
    otherUserId && car?.user?.id !== otherUserId
      ? (otherUserName ?? 'Comprador')
      : car?.user?.name ?? 'Vendedor';

  const handleSend = useCallback(() => {
    const text = inputText.trim();
    if (!text || !currentUserId || !otherId || !carId) return;

    sendMessage.mutate(
      {
        content: text,
        senderId: currentUserId,
        receiverId: otherId,
        carId,
      },
      {
        onSuccess: () => setInputText(''),
      }
    );
  }, [inputText, currentUserId, otherId, carId, sendMessage]);

  const renderItem = useCallback(
    ({ item }: { item: Message }) => (
      <MessageBubble message={item} isOwn={item.senderId === currentUserId} />
    ),
    [currentUserId]
  );

  const keyExtractor = useCallback((item: Message) => item.id, []);

  if (carLoading || !car) {
    return (
      <SafeAreaView className="flex-1 bg-background-0">
        <Box className="flex-1 items-center justify-center">
          <Spinner size="large" color={colors.accent} />
          <Text size="sm" className="text-typography-400 mt-4">
            Carregando...
          </Text>
        </Box>
      </SafeAreaView>
    );
  }

  if (carError || !user) {
    return (
      <SafeAreaView className="flex-1 bg-background-0">
        <Box className="flex-1 items-center justify-center px-8">
          <Text size="md" className="text-error-500 text-center">
            {!user ? 'Faça login para enviar mensagens.' : 'Erro ao carregar.'}
          </Text>
        </Box>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-background-0">
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
      >
        {/* Header */}
        <Animated.View entering={FadeInDown.duration(400).springify().damping(18)}>
          <HStack className="items-center px-4 py-4 border-b border-outline-100">
            <Pressable onPress={onBack} className="p-2 mr-2">
              <ArrowLeft size={24} color={colors.text.secondary} strokeWidth={2} />
            </Pressable>
            <Box className="flex-1">
              <Text size="md" className="text-typography-950 font-semibold">
                {displayName}
              </Text>
              <Text size="xs" className="text-typography-500" numberOfLines={1}>
                {carTitle}
              </Text>
            </Box>
          </HStack>
        </Animated.View>

        {/* Messages */}
        {messagesLoading ? (
          <Box className="flex-1 items-center justify-center">
            <Spinner size="large" color={colors.accent} />
          </Box>
        ) : messages.length === 0 ? (
          <Box className="flex-1 justify-center px-8">
            <Text size="sm" className="text-typography-500 text-center">
              Nenhuma mensagem ainda. Envie uma para iniciar a conversa!
            </Text>
          </Box>
        ) : (
          <FlatList
            data={messages}
            renderItem={renderItem}
            keyExtractor={keyExtractor}
            inverted
            contentContainerStyle={{
              padding: 16,
              paddingBottom: 8,
            }}
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl
                refreshing={isRefetching && !messagesLoading}
                onRefresh={refetchMessages}
                tintColor={colors.accent}
              />
            }
          />
        )}

        {/* Input */}
        <Animated.View entering={FadeInUp.duration(400).springify().damping(18)}>
          <HStack
            className="items-end px-4 py-3 border-t border-outline-100 bg-background-0"
            space="sm"
          >
            <TextInput
              value={inputText}
              onChangeText={setInputText}
              placeholder="Digite sua mensagem..."
              placeholderTextColor={colors.text.placeholder}
              multiline
              maxLength={2000}
              className="flex-1 bg-background-50 rounded-xl px-4 py-3 text-typography-950 min-h-[44px] max-h-[120px]"
              style={{ fontSize: 16 }}
              onSubmitEditing={handleSend}
              returnKeyType="send"
              blurOnSubmit={false}
            />
            <Pressable
              onPress={handleSend}
              disabled={!inputText.trim() || sendMessage.isPending}
              className="w-12 h-12 rounded-full items-center justify-center"
              style={{
                backgroundColor: inputText.trim() ? colors.accent : colors.background.tertiary,
              }}
            >
              <Send size={20} color={colors.white} strokeWidth={2} />
            </Pressable>
          </HStack>
        </Animated.View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
