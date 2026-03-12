import React from 'react';
import { Image } from 'react-native';
import { Box } from '@/shared/components/ui/box';
import { Text } from '@/shared/components/ui/text';
import { HStack } from '@/shared/components/ui/hstack';
import { VStack } from '@/shared/components/ui/vstack';
import { Pressable } from '@/shared/components/ui/pressable';
import { SafeAreaView } from '@/shared/components/ui/safe-area-view';
import { Spinner } from '@/shared/components/ui/spinner';
import { Car, Play, ArrowLeft, Share2 } from 'lucide-react-native';
import { getDisplayImageUrl } from '@/shared/utils/imageUrl';
import { useCar } from '../hooks/useCar';
import { useColors } from '@/shared/theme';

interface CarVideoScreenProps {
  carId: string | undefined;
  onBack: () => void;
  onShare?: () => void;
  onBuy: (carId: string) => void;
}

export function CarVideoScreen({ carId, onBack, onShare, onBuy }: CarVideoScreenProps) {
  const colors = useColors();
  const { data: car, isLoading, isError } = useCar(carId);

  if (isLoading || !car) {
    return (
      <SafeAreaView className="flex-1 bg-background-100">
        <Box className="flex-1 items-center justify-center">
          <Spinner size="large" color={colors.accent} />
        </Box>
      </SafeAreaView>
    );
  }

  if (isError) {
    return (
      <SafeAreaView className="flex-1 bg-background-100">
        <Box className="flex-1 items-center justify-center px-8">
          <Text size="md" className="text-error-500 text-center">
            Erro ao carregar
          </Text>
          <Pressable onPress={onBack} className="mt-4 px-6 py-3 rounded-xl" style={{ backgroundColor: colors.accent }}>
            <Text className="text-white font-bold">Voltar</Text>
          </Pressable>
        </Box>
      </SafeAreaView>
    );
  }

  const imageUrl = car.imageUrl ? getDisplayImageUrl(car.imageUrl) ?? car.imageUrl : null;

  return (
    <SafeAreaView className="flex-1 bg-background-100">
      <HStack className="items-center justify-between px-4 py-4 bg-background-0">
        <Pressable onPress={onBack} className="p-2">
          <ArrowLeft size={24} color={colors.text.primary} strokeWidth={2} />
        </Pressable>
        <Pressable onPress={onShare} className="p-2">
          <Share2 size={24} color={colors.text.primary} strokeWidth={2} />
        </Pressable>
      </HStack>

      <Box className="flex-1 px-4 pt-4">
        <Box className="flex-1 rounded-xl overflow-hidden bg-background-0 shadow-md">
          <Box className="flex-1 min-h-[280px] bg-background-200 items-center justify-center relative">
            {imageUrl ? (
              <Image source={{ uri: imageUrl }} className="w-full h-full" resizeMode="cover" />
            ) : (
              <Car size={64} color={colors.text.placeholder} strokeWidth={1.5} />
            )}
            <Box className="absolute inset-0 items-center justify-center">
              <Box
                className="w-16 h-16 rounded-full items-center justify-center shadow-lg"
                style={{ backgroundColor: colors.onboarding.orange }}
              >
                <Play size={32} color={colors.white} strokeWidth={2} fill={colors.white} />
              </Box>
            </Box>
          </Box>

          <Box className="px-4 py-4">
            <HStack className="justify-between items-center">
              <VStack space="2xs">
                <Text size="lg" className="text-typography-950 font-bold">
                  {car.title}
                </Text>
                <Text size="sm" className="text-typography-500">
                  Assistir vídeo
                </Text>
              </VStack>
              <HStack space="xs" className="items-center">
                <Text size="sm" className="font-semibold" style={{ color: colors.onboarding.orange }}>
                  4.5/5
                </Text>
                <Text size="sm" style={{ color: colors.onboarding.orange }}>★</Text>
              </HStack>
            </HStack>
          </Box>
        </Box>

        <Pressable
          onPress={() => onBuy(car.id)}
          className="mt-6 py-4 rounded-xl items-center justify-center shadow-md"
          style={{ backgroundColor: colors.onboarding.orange }}
        >
          <Text size="md" className="text-white font-bold">
            Comprar agora
          </Text>
        </Pressable>
      </Box>
    </SafeAreaView>
  );
}
