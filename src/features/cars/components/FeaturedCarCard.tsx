import React from 'react';
import { Image, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Box } from '@/shared/components/ui/box';
import { Text } from '@/shared/components/ui/text';
import { Pressable } from '@/shared/components/ui/pressable';
import { getDisplayImageUrl } from '@/shared/utils/imageUrl';
import { useColors } from '@/shared/theme';
import type { Car } from '../types';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
export const FEATURED_CARD_WIDTH = SCREEN_WIDTH * 0.55;

interface FeaturedCarCardProps {
  car: Car;
  onPress: (id: string) => void;
}

export function FeaturedCarCard({ car, onPress }: FeaturedCarCardProps) {
  const colors = useColors();

  return (
    <Pressable
      onPress={() => onPress(car.id)}
      className="rounded-[14px] border-2 overflow-hidden mr-3 shadow-md"
      style={{
        width: FEATURED_CARD_WIDTH,
        borderColor: colors.accent,
      }}
    >
      <Box className="h-40 rounded-xl overflow-hidden relative">
        {car.imageUrl ? (
          <Image
            source={{ uri: getDisplayImageUrl(car.imageUrl) ?? car.imageUrl }}
            className="w-full h-full"
            resizeMode="cover"
          />
        ) : (
          <Box className="w-full h-full items-center justify-center bg-background-300">
            <Text size="sm" className="text-typography-500">
              Sem imagem
            </Text>
          </Box>
        )}

        {/* Banner "Featured" - fita diagonal laranja */}
        <Box className="absolute top-0 left-0 w-[100px] h-[100px] overflow-hidden">
          <Box
            className="absolute top-8 left-[-35px] w-[140px] h-8 justify-center items-center"
            style={{
              backgroundColor: colors.onboarding.orange,
              transform: [{ rotate: '-45deg' }],
            }}
          >
            <Text size="xs" className="text-white font-bold">
              Featured
            </Text>
          </Box>
        </Box>

        {/* Overlay gradiente + título do anúncio */}
        <LinearGradient
          colors={['transparent', 'rgba(0,0,0,0.7)']}
          style={{
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
            height: 80,
            justifyContent: 'flex-end',
            paddingHorizontal: 16,
            paddingBottom: 16,
          }}
        >
          <Text
            numberOfLines={2}
            size="md"
            className="text-white font-semibold"
          >
            {car.title}
          </Text>
        </LinearGradient>
      </Box>
    </Pressable>
  );
}
