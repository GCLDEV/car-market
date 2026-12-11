import React from 'react';
import { HStack } from '@/shared/components/ui/hstack';
import { Text } from '@/shared/components/ui/text';
import { Pressable } from '@/shared/components/ui/pressable';
import { Box } from '@/shared/components/ui/box';
import { ArrowLeft, Bell } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { useColors } from '@/shared/theme';

interface StackScreenHeaderProps {
  title: string;
  /** Conteúdo customizado à direita (ex: share + favorito). Se não informado, mostra ícone de notificações. */
  rightSlot?: React.ReactNode;
}

export function StackScreenHeader({ title, rightSlot }: StackScreenHeaderProps) {
  const router = useRouter();
  const colors = useColors();

  return (
    <HStack
      className="items-center justify-between px-4 py-4"
      style={{ borderBottomWidth: 1, borderColor: colors.background.tertiary }}
    >
      <Pressable
        onPress={() => router.back()}
        className="p-2 -ml-2"
        style={{ width: 44 }}
        accessibilityRole="button"
        accessibilityLabel="Voltar"
      >
        <ArrowLeft size={24} color={colors.text.secondary} strokeWidth={2} />
      </Pressable>
      <Text
        size="lg"
        className="text-typography-950 font-bold flex-1 text-center"
        numberOfLines={1}
      >
        {title}
      </Text>
      {rightSlot ?? (
        <Pressable onPress={() => {}} className="p-2" style={{ width: 44, alignItems: 'flex-end' }}>
          <Bell size={24} color={colors.text.secondary} strokeWidth={2} />
          <Box
            className="absolute top-1 right-1 w-2 h-2 rounded-full"
            style={{ backgroundColor: colors.accent }}
          />
        </Pressable>
      )}
    </HStack>
  );
}
