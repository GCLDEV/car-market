import React, { useCallback, useRef, useState } from 'react';
import {
  Dimensions,
  KeyboardAvoidingView,
  Platform,
  RefreshControl,
  ScrollView,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Box } from '@/shared/components/ui/box';
import { Text } from '@/shared/components/ui/text';
import { HStack } from '@/shared/components/ui/hstack';
import { SafeAreaView } from '@/shared/components/ui/safe-area-view';
import { Spinner } from '@/shared/components/ui/spinner';
import { MessageCircle, Send } from 'lucide-react-native';
import { ChatHeader } from './ChatHeader';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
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
        className="max-w-[80%] px-3 py-2"
        style={{
          backgroundColor: isOwn ? colors.accent : colors.background.secondary,
          borderTopLeftRadius: 8,
          borderTopRightRadius: 8,
          borderBottomLeftRadius: 8,
          borderBottomRightRadius: isOwn ? 0 : 8,
          borderWidth: 1,
          borderColor: isOwn ? colors.accent : colors.background.tertiary,
        }}
      >
        <Text
          size="sm"
          style={{
            color: isOwn ? colors.white : colors.text.primary,
          }}
        >
          {message.content}
        </Text>
        <Text
          size="xs"
          style={{
            marginTop: 4,
            color: isOwn ? 'rgba(255,255,255,0.8)' : colors.text.muted,
          }}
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
  const insets = useSafeAreaInsets();
  const screenWidth = Dimensions.get('window').width;
  const inputWidth = screenWidth - 32 - 48 - 12;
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

  const rawMessages = messagesData?.data ?? [];
  const messages = [...rawMessages].sort(
    (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
  );
  const scrollRef = useRef<ScrollView>(null);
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
        onSuccess: () => {
          setInputText('');
          setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 150);
        },
      }
    );
  }, [inputText, currentUserId, otherId, carId, sendMessage]);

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

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background.primary }}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
      >
        <ChatHeader
          title={displayName}
          subtitle={carTitle}
          onBack={onBack}
        />

        <View style={{ flex: 1 }}>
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
                borderWidth: 1,
                borderColor: colors.background.tertiary,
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
          <ScrollView
            ref={scrollRef}
            style={{ flex: 1 }}
            contentContainerStyle={{
              padding: 16,
              paddingBottom: 8,
              flexGrow: 1,
              justifyContent: 'flex-end',
            }}
            showsVerticalScrollIndicator={false}
            onContentSizeChange={() => scrollRef.current?.scrollToEnd({ animated: false })}
            onLayout={() => scrollRef.current?.scrollToEnd({ animated: false })}
            refreshControl={
              <RefreshControl
                refreshing={isRefetching && !messagesLoading}
                onRefresh={refetchMessages}
                tintColor={colors.accent}
              />
            }
          >
            {messages.map((msg) => (
              <MessageBubble
                key={msg.id}
                message={msg}
                isOwn={msg.senderId === currentUserId}
              />
            ))}
          </ScrollView>
        )}
        </View>

        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            paddingHorizontal: 16,
            paddingTop: 12,
            paddingBottom: Math.max(12, insets.bottom),
            borderTopWidth: 1,
            borderTopColor: colors.background.tertiary,
            backgroundColor: colors.background.primary,
          }}
        >
          <TextInput
            value={inputText}
            onChangeText={setInputText}
            placeholder="Digite sua mensagem..."
            placeholderTextColor={colors.text.placeholder}
            multiline
            maxLength={2000}
            onSubmitEditing={handleSend}
            returnKeyType="send"
            blurOnSubmit={false}
            style={{
              width: Math.max(0, inputWidth),
              fontSize: 16,
              color: colors.text.primary,
              backgroundColor: colors.background.tertiary,
              borderWidth: 1,
              borderColor: colors.background.tertiary,
              borderRadius: 24,
              paddingHorizontal: 16,
              paddingVertical: 12,
              minHeight: 48,
              maxHeight: 120,
            }}
          />
          <TouchableOpacity
            onPress={handleSend}
            disabled={!inputText.trim() || sendMessage.isPending}
            activeOpacity={0.8}
            style={{
              width: 48,
              height: 48,
              minWidth: 48,
              marginLeft: 12,
              borderRadius: 24,
              backgroundColor: inputText.trim()
                ? colors.accent
                : colors.background.tertiary,
              borderWidth: 1,
              borderColor: inputText.trim()
                ? colors.accent
                : colors.background.tertiary,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <View style={{ alignItems: 'center', justifyContent: 'center' }}>
              <Send
                size={22}
                color={inputText.trim() ? colors.white : colors.text.placeholder}
                strokeWidth={2}
              />
            </View>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
