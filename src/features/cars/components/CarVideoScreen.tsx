import React from 'react';
import { Image, RefreshControl, ScrollView } from 'react-native';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import { Box } from '@/shared/components/ui/box';
import { Text } from '@/shared/components/ui/text';
import { HStack } from '@/shared/components/ui/hstack';
import { VStack } from '@/shared/components/ui/vstack';
import { Pressable } from '@/shared/components/ui/pressable';
import { SafeAreaView } from '@/shared/components/ui/safe-area-view';
import { Spinner } from '@/shared/components/ui/spinner';
import { Car, Play, Star } from 'lucide-react-native';
import { CarVideoHeader } from './CarVideoHeader';
import { getDisplayImageUrl } from '@/shared/utils/imageUrl';
import { useCar } from '../hooks/useCar';
import { useColors } from '@/shared/theme';
import { formatPrice } from '@/shared/utils/formatPrice';

interface CarVideoScreenProps {
  carId: string | undefined;
  onBack: () => void;
  onShare?: () => void;
  onBuy: (carId: string) => void;
}

export function CarVideoScreen({ carId, onBack, onShare, onBuy }: CarVideoScreenProps) {
  const colors = useColors();
  const { data: car, isLoading, isError, refetch, isRefetching } = useCar(carId);

  if (isLoading || !car) {
    return (
      <SafeAreaView className="flex-1 bg-background-0">
        <CarVideoHeader onBack={onBack} onShare={onShare} />
        <Box className="flex-1 items-center justify-center">
          <Spinner size="large" color={colors.accent} />
          <Text size="sm" className="text-typography-400 mt-4">
            Carregando...
          </Text>
        </Box>
      </SafeAreaView>
    );
  }

  if (isError) {
    return (
      <SafeAreaView className="flex-1 bg-background-0">
        <CarVideoHeader onBack={onBack} onShare={onShare} />
        <Box className="flex-1 items-center justify-center px-8">
          <Text size="md" className="text-error-500 text-center">
            Erro ao carregar. Verifique sua conexão.
          </Text>
          <Pressable
            onPress={() => refetch()}
            className="mt-4 px-6 py-3 rounded-xl"
            style={{ backgroundColor: colors.accent }}
          >
            <Text className="text-white font-bold">Tentar novamente</Text>
          </Pressable>
        </Box>
      </SafeAreaView>
    );
  }

  const imageUrl = car.imageUrl ? getDisplayImageUrl(car.imageUrl) ?? car.imageUrl : null;

  const anim = {
    header: FadeInDown.duration(400).springify().damping(18),
    player: FadeInUp.duration(450).delay(80).springify().damping(18),
    cta: FadeInUp.duration(450).delay(150).springify().damping(18),
  };

  return (
    <SafeAreaView className="flex-1 bg-background-0">
      <Animated.View entering={anim.header}>
        <CarVideoHeader onBack={onBack} onShare={onShare} />
      </Animated.View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ flexGrow: 1, paddingBottom: 32 }}
        refreshControl={
          <RefreshControl
            refreshing={isRefetching && !isLoading}
            onRefresh={refetch}
            tintColor={colors.accent}
          />
        }
      >
        <Animated.View entering={anim.player}>
          <Box className="px-4 pt-6">
            <Box
              className="rounded-2xl overflow-hidden"
              style={{
                shadowColor: colors.black,
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.15,
                shadowRadius: 12,
                elevation: 8,
              }}
            >
              <Box className="h-72 bg-background-200 items-center justify-center relative">
                {imageUrl ? (
                  <Image source={{ uri: imageUrl }} className="w-full h-full" resizeMode="cover" />
                ) : (
                  <Car size={64} color={colors.text.placeholder} strokeWidth={1.5} />
                )}
                <Box className="absolute inset-0 items-center justify-center" style={{ backgroundColor: 'rgba(0,0,0,0.25)' }}>
                  <Pressable
                    className="w-20 h-20 rounded-full items-center justify-center"
                    style={{
                      backgroundColor: colors.accent,
                      shadowColor: colors.black,
                      shadowOffset: { width: 0, height: 4 },
                      shadowOpacity: 0.35,
                      shadowRadius: 12,
                      elevation: 8,
                    }}
                  >
                    <Play size={36} color={colors.white} strokeWidth={2} fill={colors.white} />
                  </Pressable>
                </Box>
              </Box>

              <Box
                className="px-5 py-4"
                style={{
                  backgroundColor: colors.background.secondary,
                  borderTopWidth: 1,
                  borderTopColor: colors.background.tertiary,
                }}
              >
                <HStack className="justify-between items-center">
                  <VStack space="xs">
                    <Text size="lg" className="text-typography-950 font-bold">
                      {car.title}
                    </Text>
                    <Text size="sm" className="text-typography-500">
                      {formatPrice(car.price)}
                    </Text>
                  </VStack>
                  <HStack space="xs" className="items-center px-3 py-1.5 rounded-xl" style={{ backgroundColor: colors.accentMuted }}>
                    <Star size={16} color={colors.accent} strokeWidth={2} fill={colors.accent} />
                    <Text size="sm" className="font-semibold" style={{ color: colors.accent }}>
                      4.5
                    </Text>
                  </HStack>
                </HStack>
              </Box>
            </Box>
          </Box>
        </Animated.View>

        <Animated.View entering={anim.cta} style={{ paddingHorizontal: 16, marginTop: 24 }}>
          <Pressable
            onPress={() => onBuy(car.id)}
            className="py-4 rounded-2xl items-center justify-center overflow-hidden"
            style={{
              backgroundColor: colors.accent,
              shadowColor: colors.accent,
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.3,
              shadowRadius: 8,
              elevation: 6,
            }}
          >
            <Text size="md" className="text-white font-bold">
              Comprar agora
            </Text>
          </Pressable>
        </Animated.View>
      </ScrollView>
    </SafeAreaView>
  );
}
