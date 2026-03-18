import React from 'react';
import { LinearGradient } from 'expo-linear-gradient';
import { HStack } from '@/shared/components/ui/hstack';
import { Box } from '@/shared/components/ui/box';
import { Text } from '@/shared/components/ui/text';
import { Pressable } from '@/shared/components/ui/pressable';
import { ArrowLeft, Plus } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { useColors } from '@/shared/theme';

interface CreateCarHeaderProps {
  onBack?: () => void;
}

export function CreateCarHeader({ onBack }: CreateCarHeaderProps) {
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
              <Plus size={22} color="white" strokeWidth={2} />
            </Box>
            <Text size="xl" className="text-white font-bold">
              Novo anúncio
            </Text>
          </HStack>
          <Box className="w-10" />
        </HStack>
        <Box className="px-4">
          <Text size="sm" className="text-white/80">
            Preencha os dados do seu veículo
          </Text>
        </Box>
      </LinearGradient>
    </Box>
  );
}
