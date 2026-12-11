import React from 'react';
import { Image, View } from 'react-native';
import { Text } from '@/shared/components/ui/text';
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

const IMAGE_SIZE = 108;

export function FavoriteCarRow({ car, onPress }: FavoriteCarRowProps) {
  const colors = useColors();
  const toggleFavorite = useFavoritesStore((s) => s.toggleFavorite);

  return (
    <Pressable
      onPress={() => onPress(car.id)}
      accessibilityRole="button"
      accessibilityLabel={`Abrir anúncio ${car.title}`}
      style={({ pressed }) => ({
        opacity: pressed ? 0.95 : 1,
      })}
    >
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'stretch',
          minHeight: IMAGE_SIZE,
          borderRadius: 20,
          overflow: 'hidden',
          backgroundColor: colors.background.secondary,
          borderWidth: 1,
          borderColor: colors.background.tertiary,
        }}
      >
        {/* Imagem - altura total do card */}
        <View
          style={{
            width: IMAGE_SIZE,
            height: IMAGE_SIZE,
            backgroundColor: colors.background.tertiary,
            borderTopLeftRadius: 20,
            borderBottomLeftRadius: 20,
            overflow: 'hidden',
          }}
        >
          {car.imageUrl ? (
            <Image
              source={{ uri: getDisplayImageUrl(car.imageUrl) ?? car.imageUrl }}
              style={{ width: '100%', height: '100%' }}
              resizeMode="cover"
            />
          ) : (
            <View
              style={{
                width: IMAGE_SIZE,
                height: IMAGE_SIZE,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Car size={36} color={colors.text.placeholder} strokeWidth={1.5} />
            </View>
          )}
        </View>

        {/* Conteúdo central */}
        <View
          style={{
            flex: 1,
            paddingHorizontal: 16,
            paddingVertical: 12,
            justifyContent: 'space-between',
            minWidth: 0,
          }}
        >
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'flex-start',
              gap: 8,
            }}
          >
            <Text
              size="md"
              className="text-typography-950 font-bold"
              numberOfLines={2}
              style={{ flex: 1, minWidth: 0 }}
            >
              {car.title}
            </Text>
            <Pressable
              onPress={() => toggleFavorite(car.id)}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel="Remover dos favoritos"
              style={{ padding: 4, marginTop: -2, marginRight: -2 }}
            >
              <Heart size={22} color={colors.error} strokeWidth={2} fill={colors.error} />
            </Pressable>
          </View>
          <Text size="sm" className="text-typography-500" numberOfLines={1}>
            {car.brand} {car.model} • {car.year}
          </Text>
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginTop: 4,
            }}
          >
            <Text size="xs" className="text-typography-500">
              {car.mileage.toLocaleString('pt-BR')} km
            </Text>
            <Text size="md" className="font-bold" style={{ color: colors.accent }}>
              {formatPrice(car.price)}
            </Text>
          </View>
        </View>

        {/* Chevron à direita */}
        <View
          style={{
            justifyContent: 'center',
            paddingHorizontal: 12,
            paddingVertical: 16,
          }}
        >
          <ChevronRight size={22} color={colors.text.secondary} strokeWidth={2} />
        </View>
      </View>
    </Pressable>
  );
}
