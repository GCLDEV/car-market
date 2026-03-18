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
import { MessageCircle, Send } from 'lucide-react-native';
import { ChatHeader } from './ChatHeader';
import { useAuthStore } from '@/features/auth/stores/authStore';
import { useCar } from '@/features/cars/hooks/useCar';
import { useMessages } from '../hooks/useMessages';
import { useSendMessage } from '../hooks/useSendMessage';
import { useColors } from '@/shared/theme';
import type { Message } from '../types';

interface ChatScreenProps {
  carId: string | undefined;
  otherUserId?: string;
  otherUserName?: string;
  onBack: () => void;
}

function MessageBubble({ message, isOwn }: { message: Message; isOwn: boolean }) {
  const colors = useColors();

  return (
    <HStack className={`mb-3 ${isOwn ? 'justify-end' : 'justify-start'}`}>
      <Box
        className="max-w-[80%] px-4 py-3 rounded-2xl"
        style={{
          backgroundColor: isOwn ? colors.accent : colors.background.secondary,
          borderBottomRightRadius: isOwn ? 8 : 20,
          borderBottomLeftRadius: isOwn ? 20 : 8,
          borderWidth: 1,
          borderColor: isOwn ? 'transparent' : colors.background.tertiary,
          shadowColor: colors.black,
          shadowOffset: { width: 0, height: 1 },
          shadowOpacity: isOwn ? 0.15 : 0.05,
          shadowRadius: isOwn ? 4 : 2,
          elevation: isOwn ? 4 : 1,
        }}
      >
        <Text size="sm" className={isOwn ? 'text-white' : 'text-typography-100'}>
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

  const {
    data: messagesData,
    isLoading: messagesLoading,
    refetch: refetchMessages,
    isRefetching,
  } = useMessages(currentUserId, otherId, carId);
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
      { onSuccess: () => setInputText('') }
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
        <ChatHeader title="Carregando..." onBack={onBack} />
        <Box className="flex-1 items-center justify-center">
          <Spinner size="large" color={colors.accent} />
          <Text size="sm" className="text-typography-400 mt-4">
            Carregando conversa...
          </Text>
        </Box>
      </SafeAreaView>
    );
  }

  if (carError || !user) {
    return (
      <SafeAreaView className="flex-1 bg-background-0">
        <ChatHeader title="Conversa" onBack={onBack} />
        <Box className="flex-1 items-center justify-center px-8">
          <Box
            className="w-16 h-16 rounded-2xl items-center justify-center mb-4"
            style={{ backgroundColor: 'rgba(239, 68, 68, 0.12)' }}
          >
            <MessageCircle size={32} color={colors.error} strokeWidth={1.5} />
          </Box>
          <Text size="md" className="text-error-500 text-center">
            {!user ? 'Faça login para enviar mensagens.' : 'Erro ao carregar.'}
          </Text>
        </Box>
      </SafeAreaView>
    );
  }

  const anim = {
    header: FadeInDown.duration(400).springify().damping(18),
    input: FadeInUp.duration(400).springify().damping(18),
  };

  return (
    <SafeAreaView className="flex-1 bg-background-0">
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
      >
        <Animated.View entering={anim.header}>
          <ChatHeader
            title={displayName}
            subtitle={carTitle}
            onBack={onBack}
          />
        </Animated.View>

        {messagesLoading ? (
          <Box className="flex-1 items-center justify-center">
            <Spinner size="large" color={colors.accent} />
            <Text size="sm" className="text-typography-400 mt-4">
              Carregando mensagens...
            </Text>
          </Box>
        ) : messages.length === 0 ? (
          <Box className="flex-1 justify-center px-8">
            <Box
              className="items-center justify-center mb-6"
              style={{
                width: 80,
                height: 80,
                borderRadius: 24,
                backgroundColor: colors.accentMuted,
              }}
            >
              <MessageCircle size={40} color={colors.accent} strokeWidth={1.5} />
            </Box>
            <Text size="lg" className="text-typography-950 font-bold text-center">
              Nenhuma mensagem ainda
            </Text>
            <Text size="sm" className="text-typography-500 text-center mt-2">
              Envie uma mensagem para iniciar a conversa sobre o anúncio!
            </Text>
          </Box>
        ) : (
          <FlatList
            data={messages}
            renderItem={renderItem}
            keyExtractor={keyExtractor}
            inverted
            contentContainerStyle={{ padding: 16, paddingBottom: 8 }}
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

        <Animated.View entering={anim.input}>
          <Box
            className="px-4 py-3"
            style={{
              borderTopWidth: 1,
              borderTopColor: colors.background.tertiary,
              backgroundColor: colors.background.primary,
            }}
          >
            <HStack space="sm" className="items-end">
              <TextInput
                value={inputText}
                onChangeText={setInputText}
                placeholder="Digite sua mensagem..."
                placeholderTextColor={colors.text.placeholder}
                multiline
                maxLength={2000}
                className="flex-1 rounded-2xl px-4 py-3 text-typography-950 min-h-[48px] max-h-[120px]"
                style={{
                  fontSize: 16,
                  backgroundColor: colors.background.secondary,
                  borderWidth: 1,
                  borderColor: colors.background.tertiary,
                }}
                onSubmitEditing={handleSend}
                returnKeyType="send"
                blurOnSubmit={false}
              />
              <Pressable
                onPress={handleSend}
                disabled={!inputText.trim() || sendMessage.isPending}
                className="w-12 h-12 rounded-2xl items-center justify-center"
                style={{
                  backgroundColor: inputText.trim()
                    ? colors.accent
                    : colors.background.tertiary,
                  shadowColor: inputText.trim() ? colors.accent : 'transparent',
                  shadowOffset: { width: 0, height: 2 },
                  shadowOpacity: inputText.trim() ? 0.3 : 0,
                  shadowRadius: 6,
                  elevation: inputText.trim() ? 4 : 0,
                }}
              >
                <Send size={20} color={colors.white} strokeWidth={2} />
              </Pressable>
            </HStack>
          </Box>
        </Animated.View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
