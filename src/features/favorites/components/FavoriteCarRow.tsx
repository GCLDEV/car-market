import React from 'react';
import { Image } from 'react-native';
import Animated, { FadeInRight } from 'react-native-reanimated';
import { Box } from '@/shared/components/ui/box';
import { Text } from '@/shared/components/ui/text';
import { HStack } from '@/shared/components/ui/hstack';
import { Pressable } from '@/shared/components/ui/pressable';
import { Car, ChevronRight, Heart } from 'lucide-react-native';
import { useFavoritesStore } from '../stores/favoritesStore';
import { formatPrice } from '@/shared/utils/formatPrice';
import { getDisplayImageUrl } from '@/shared/utils/imageUrl';
import { useColors } from '@/shared/theme';
import type { Car as CarType } from '@/features/cars/types';

interface FavoriteCarRowProps {
  car: CarType;
  onPress: (id: string) => void;
  index: number;
}

const IMAGE_SIZE = 100;

export function FavoriteCarRow({ car, onPress, index }: FavoriteCarRowProps) {
  const colors = useColors();
  const toggleFavorite = useFavoritesStore((s) => s.toggleFavorite);

  return (
    <Animated.View
      entering={FadeInRight.duration(400).delay(index * 50).springify().damping(18)}
    >
      <Pressable
        onPress={() => onPress(car.id)}
        className="flex-row rounded-2xl overflow-hidden mb-4"
        style={{
          backgroundColor: colors.background.secondary,
          borderWidth: 1,
          borderColor: colors.background.tertiary,
          shadowColor: colors.black,
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.06,
          shadowRadius: 8,
          elevation: 4,
        }}
      >
        <Box
          className="overflow-hidden"
          style={{
            width: IMAGE_SIZE,
            height: IMAGE_SIZE,
            backgroundColor: colors.background.tertiary,
          }}
        >
          {car.imageUrl ? (
            <Image
              source={{ uri: getDisplayImageUrl(car.imageUrl) ?? car.imageUrl }}
              className="w-full h-full"
              resizeMode="cover"
            />
          ) : (
            <Box className="flex-1 items-center justify-center">
              <Car size={32} color={colors.text.placeholder} strokeWidth={1.5} />
            </Box>
          )}
        </Box>

        <Box className="flex-1 px-4 py-3 justify-between min-w-0">
          <HStack className="justify-between items-start">
            <Text
              size="md"
              className="text-typography-950 font-bold flex-1"
              numberOfLines={2}
            >
              {car.title}
            </Text>
            <Pressable
              onPress={() => toggleFavorite(car.id)}
              className="p-2 -mt-1 -mr-2"
            >
              <Heart
                size={22}
                color={colors.error}
                strokeWidth={2}
                fill={colors.error}
              />
            </Pressable>
          </HStack>
          <Text size="sm" className="text-typography-500" numberOfLines={1}>
            {car.brand} {car.model} • {car.year}
          </Text>
          <HStack className="justify-between items-center mt-1">
            <Text size="xs" className="text-typography-500">
              {car.mileage.toLocaleString('pt-BR')} km
            </Text>
            <Text size="md" className="font-bold" style={{ color: colors.accent }}>
              {formatPrice(car.price)}
            </Text>
          </HStack>
        </Box>

        <Box className="justify-center pr-3">
          <ChevronRight size={22} color={colors.text.secondary} strokeWidth={2} />
        </Box>
      </Pressable>
    </Animated.View>
  );
}
