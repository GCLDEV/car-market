import React from 'react';
import { LinearGradient } from 'expo-linear-gradient';
import { HStack } from '@/shared/components/ui/hstack';
import { Box } from '@/shared/components/ui/box';
import { Text } from '@/shared/components/ui/text';
import { VStack } from '@/shared/components/ui/vstack';
import { Pressable } from '@/shared/components/ui/pressable';
import { ArrowLeft, Bell, CreditCard } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { useColors } from '@/shared/theme';

interface BuyHeaderProps {
  onBack?: () => void;
}

export function BuyHeader({ onBack }: BuyHeaderProps) {
  const router = useRouter();
  const colors = useColors();

  const handleBack = onBack ?? (() => router.back());

  return (
    <Box className="overflow-hidden">
      <LinearGradient
        colors={[colors.accent, '#0a8cd4', '#0873a8']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{ paddingBottom: 24 }}
      >
        <HStack className="items-center justify-between px-4 py-4">
          <Pressable onPress={handleBack} className="p-2 -ml-2">
            <ArrowLeft size={24} color="rgba(255,255,255,0.9)" strokeWidth={2} />
          </Pressable>

          <HStack space="sm" className="items-center flex-1 justify-center">
            <Box
              className="w-10 h-10 rounded-xl items-center justify-center"
              style={{ backgroundColor: 'rgba(255,255,255,0.2)' }}
            >
              <CreditCard size={22} color="white" strokeWidth={2} />
            </Box>
            <Text size="xl" className="text-white font-bold">
              Finalizar compra
            </Text>
          </HStack>

          <Pressable
            className="p-2 relative"
            onPress={() => router.push('/(drawer)/notifications')}
          >
            <Bell size={24} color="rgba(255,255,255,0.9)" strokeWidth={2} />
            <Box className="absolute top-1 right-1 w-2 h-2 rounded-full bg-white" />
          </Pressable>
        </HStack>
        <VStack className="px-4" space="xs">
          <Text size="sm" className="text-white/80">
            Revise os detalhes e confirme seu interesse
          </Text>
        </VStack>
      </LinearGradient>
    </Box>
  );
}
