import React from 'react';
import { LinearGradient } from 'expo-linear-gradient';
import { HStack } from '@/shared/components/ui/hstack';
import { Box } from '@/shared/components/ui/box';
import { Text } from '@/shared/components/ui/text';
import { VStack } from '@/shared/components/ui/vstack';
import { Pressable } from '@/shared/components/ui/pressable';
import { ArrowLeft, Bell, Heart, Share2 } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { useColors } from '@/shared/theme';
import { formatPrice } from '@/shared/utils/formatPrice';

interface CarDetailHeaderProps {
  title: string;
  price: string | number;
  onBack?: () => void;
  onShare?: () => void;
  onFavorite?: () => void;
  onBell?: () => void;
  isFavorite?: boolean;
  rightSlot?: React.ReactNode;
}

export function CarDetailHeader({
  title,
  price,
  onBack,
  onShare,
  onFavorite,
  onBell,
  isFavorite = false,
  rightSlot,
}: CarDetailHeaderProps) {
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

          <Box className="flex-1 mx-3">
            <Text size="lg" className="text-white font-bold" numberOfLines={1}>
              {title}
            </Text>
            <Text size="sm" className="text-white/80 mt-0.5">
              {formatPrice(price)}
            </Text>
          </Box>

          {rightSlot ?? (
            <HStack space="xs" className="items-center">
              {onFavorite && (
                <Pressable
                  onPress={onFavorite}
                  className="p-2"
                  accessibilityRole="button"
                  accessibilityLabel={
                    isFavorite ? 'Remover dos favoritos' : 'Adicionar aos favoritos'
                  }
                >
                  <Heart
                    size={22}
                    color={isFavorite ? colors.error : 'rgba(255,255,255,0.9)'}
                    strokeWidth={2}
                    fill={isFavorite ? colors.error : 'transparent'}
                  />
                </Pressable>
              )}
              {onShare && (
                <Pressable onPress={onShare} className="p-2">
                  <Share2 size={22} color="rgba(255,255,255,0.9)" strokeWidth={2} />
                </Pressable>
              )}
              <Pressable
                onPress={onBell ?? (() => router.push('/(drawer)/notifications'))}
                className="p-2 relative"
              >
                <Bell size={22} color="rgba(255,255,255,0.9)" strokeWidth={2} />
                <Box className="absolute top-1 right-1 w-2 h-2 rounded-full bg-white" />
              </Pressable>
            </HStack>
          )}
        </HStack>
        <VStack className="px-4" space="xs">
          <Text size="sm" className="text-white/80">
            Detalhes do anúncio
          </Text>
        </VStack>
      </LinearGradient>
    </Box>
  );
}
