import React from 'react';
import { Image, View } from 'react-native';
import { Box } from '@/shared/components/ui/box';
import { Text } from '@/shared/components/ui/text';
import { VStack } from '@/shared/components/ui/vstack';
import { HStack } from '@/shared/components/ui/hstack';
import { Pressable } from '@/shared/components/ui/pressable';
import { Car, Heart } from 'lucide-react-native';
import { useFavoritesStore } from '@/features/favorites/stores/favoritesStore';
import { formatPrice } from '@/shared/utils/formatPrice';
import { getDisplayImageUrl } from '@/shared/utils/imageUrl';
import { useColors } from '@/shared/theme';
import type { Car as CarType } from '../types';

const STATUS_LABELS: Record<string, string> = {
  ACTIVE: 'Ativo',
  PAUSED: 'Pausado',
  SOLD: 'Vendido',
  INACTIVE: 'Inativo',
};

interface CarCardProps {
  car: CarType;
  onPress: (id: string) => void;
  index?: number;
  showStatusBadge?: boolean;
  showFavoriteButton?: boolean;
}

export const CarCard = React.memo(function CarCard({
  car,
  onPress,
  index = 0,
  showStatusBadge = false,
  showFavoriteButton,
}: CarCardProps) {
  const showFavorite = showFavoriteButton ?? !showStatusBadge;
  const colors = useColors();
  const isFavorite = useFavoritesStore((s) => s.isFavorite(car.id));
  const toggleFavorite = useFavoritesStore((s) => s.toggleFavorite);
  const statusLabel = car.status && STATUS_LABELS[car.status];
  const showBadge = showStatusBadge && statusLabel && car.status !== 'ACTIVE';

  return (
    <View className="relative">
        <Pressable
          onPress={() => onPress(car.id)}
          accessibilityRole="button"
          accessibilityLabel={`Abrir anúncio ${car.title}`}
        >
          <Box className="bg-background-50 rounded-xl overflow-hidden mb-4">
            <Box className="h-40 bg-background-200 items-center justify-center relative">
              {car.imageUrl ? (
                <Image
                  source={{ uri: getDisplayImageUrl(car.imageUrl) ?? car.imageUrl }}
                  className="w-full h-full"
                  resizeMode="cover"
                />
              ) : (
                <Car size={48} color={colors.text.placeholder} strokeWidth={1.5} />
              )}
            {showBadge && (
              <Box
                className="absolute top-2 left-2 px-2 py-1 rounded-md"
                style={{ backgroundColor: 'rgba(0,0,0,0.6)' }}
              >
                <Text size="xs" className="text-typography-0 font-semibold">
                  {statusLabel}
                </Text>
              </Box>
            )}
            </Box>

            <VStack space="xs" className="p-4">
            <Text size="lg" className="text-typography-950 font-bold" numberOfLines={2}>
              {car.title}
            </Text>
            <HStack space="sm" className="items-center">
              <Text size="sm" className="text-typography-500">
                {car.brand} {car.model} • {car.year}
              </Text>
            </HStack>
            <HStack className="justify-between items-center pt-2">
              <Text size="sm" className="text-typography-400">
                {car.mileage.toLocaleString('pt-BR')} km
              </Text>
              <Text size="lg" className="font-bold" style={{ color: colors.accent }}>
                {formatPrice(car.price)}
              </Text>
            </HStack>
            </VStack>
          </Box>
        </Pressable>
        {showFavorite && (
          <Pressable
            onPress={() => toggleFavorite(car.id)}
            className="absolute top-2 right-2 p-2 rounded-full z-10"
            style={{ backgroundColor: 'rgba(0,0,0,0.4)' }}
            accessibilityRole="button"
            accessibilityLabel={
              isFavorite ? 'Remover dos favoritos' : 'Adicionar aos favoritos'
            }
          >
            <Heart
              size={20}
              color={isFavorite ? colors.error : colors.white}
              strokeWidth={2}
              fill={isFavorite ? colors.error : 'transparent'}
            />
          </Pressable>
        )}
      </View>
  );
});
