import React from 'react';
import { LinearGradient } from 'expo-linear-gradient';
import { HStack } from '@/shared/components/ui/hstack';
import { Box } from '@/shared/components/ui/box';
import { Text } from '@/shared/components/ui/text';
import { VStack } from '@/shared/components/ui/vstack';
import { Pressable } from '@/shared/components/ui/pressable';
import { useNavigation, useRouter } from 'expo-router';
import { DrawerActions } from '@react-navigation/native';
import { ArrowLeft, Bell, Menu, MessageCircle } from 'lucide-react-native';
import { useColors } from '@/shared/theme';

interface ConversationsHeaderProps {
  count?: number;
  showBackButton?: boolean;
  onBack?: () => void;
}

export function ConversationsHeader({
  count = 0,
  showBackButton = false,
  onBack,
}: ConversationsHeaderProps) {
  const navigation = useNavigation();
  const router = useRouter();
  const colors = useColors();

  return (
    <Box className="overflow-hidden">
      <LinearGradient
        colors={[colors.accent, '#0a8cd4', '#0873a8']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{ paddingBottom: 24 }}
      >
        <HStack className="items-center justify-between px-4 py-4">
          {showBackButton && onBack ? (
            <Pressable onPress={onBack} className="p-2 -ml-2">
              <ArrowLeft size={24} color="rgba(255,255,255,0.9)" strokeWidth={2} />
            </Pressable>
          ) : (
            <Pressable
              onPress={() => navigation.dispatch(DrawerActions.toggleDrawer())}
              className="p-2 -ml-2"
            >
              <Menu size={24} color="rgba(255,255,255,0.9)" strokeWidth={2} />
            </Pressable>
          )}
          <HStack space="sm" className="items-center flex-1 justify-center">
            <Box
              className="w-10 h-10 rounded-xl items-center justify-center"
              style={{ backgroundColor: 'rgba(255,255,255,0.2)' }}
            >
              <MessageCircle size={22} color="white" strokeWidth={2} />
            </Box>
            <Text size="xl" className="text-white font-bold">
              Conversas
            </Text>
          </HStack>
          <Pressable className="p-2 relative" onPress={() => router.push('/(drawer)/notifications')}>
            <Bell size={24} color="rgba(255,255,255,0.9)" strokeWidth={2} />
            <Box className="absolute top-1 right-1 w-2 h-2 rounded-full bg-white" />
          </Pressable>
        </HStack>
        <VStack className="px-4" space="2xs">
          <Text size="sm" className="text-white/80">
            {count === 0
              ? 'Nenhuma conversa'
              : count === 1
                ? '1 conversa'
                : `${count} conversas`}
          </Text>
        </VStack>
      </LinearGradient>
    </Box>
  );
}
