import React from 'react';
import { Image, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Box } from '@/shared/components/ui/box';
import { Text } from '@/shared/components/ui/text';
import { Pressable } from '@/shared/components/ui/pressable';
import { formatPrice } from '@/shared/utils/formatPrice';
import { getDisplayImageUrl } from '@/shared/utils/imageUrl';
import { useColors } from '@/shared/theme';
import type { Car } from '../types';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
export const FEATURED_CARD_WIDTH = SCREEN_WIDTH * 0.72;
export const FEATURED_CARD_HEIGHT = 200;

interface FeaturedCarCardProps {
  car: Car;
  onPress: (id: string) => void;
}

export function FeaturedCarCard({ car, onPress }: FeaturedCarCardProps) {
  const colors = useColors();

  return (
    <Pressable
      onPress={() => onPress(car.id)}
      style={({ pressed }) => ({
        width: FEATURED_CARD_WIDTH,
        height: FEATURED_CARD_HEIGHT,
        marginRight: 16,
        borderRadius: 20,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: colors.background.tertiary,
        opacity: pressed ? 0.95 : 1,
      })}
    >
      <Box className="flex-1 overflow-hidden relative">
        {car.imageUrl ? (
          <Image
            source={{ uri: getDisplayImageUrl(car.imageUrl) ?? car.imageUrl }}
            className="w-full h-full"
            resizeMode="cover"
          />
        ) : (
          <Box
            className="w-full h-full items-center justify-center"
            style={{ backgroundColor: colors.background.tertiary }}
          >
            <Text size="sm" className="text-typography-500">
              Sem imagem
            </Text>
          </Box>
        )}

        {/* Overlay gradiente */}
        <LinearGradient
          colors={['transparent', 'rgba(0,0,0,0.85)']}
          style={{
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
            height: 100,
            justifyContent: 'flex-end',
            paddingHorizontal: 16,
            paddingBottom: 16,
          }}
        >
          <Text
            numberOfLines={2}
            size="md"
            className="text-white font-bold"
          >
            {car.title}
          </Text>
          <Box className="flex-row items-center mt-1" style={{ gap: 12 }}>
            <Text size="xs" className="text-white/80">
              {car.year} • {car.mileage.toLocaleString('pt-BR')} km
            </Text>
          </Box>
          <Text size="lg" className="text-white font-bold mt-1" style={{ color: colors.accent }}>
            {formatPrice(car.price)}
          </Text>
        </LinearGradient>

        {/* Badge Destaque */}
        <Box
          className="absolute top-3 left-3 px-2.5 py-1 rounded-lg"
          style={{ backgroundColor: colors.accent }}
        >
          <Text size="xs" className="text-white font-bold">
            Destaque
          </Text>
        </Box>
      </Box>
    </Pressable>
  );
}
