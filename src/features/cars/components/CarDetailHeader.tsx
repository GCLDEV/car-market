import React from 'react';
import { HStack } from '@/shared/components/ui/hstack';
import { Pressable } from '@/shared/components/ui/pressable';
import { ArrowLeft, Share2, Heart } from 'lucide-react-native';
import { useColors } from '@/shared/theme';

interface CarDetailHeaderProps {
  onBack: () => void;
  onShare?: () => void;
  onFavorite?: () => void;
  isFavorite?: boolean;
  showFavorite?: boolean;
}

export function CarDetailHeader({
  onBack,
  onShare,
  onFavorite,
  isFavorite = false,
  showFavorite = true,
}: CarDetailHeaderProps) {
  const colors = useColors();

  return (
    <HStack className="items-center justify-between px-4 py-4 bg-background-0">
      <Pressable onPress={onBack} className="p-2">
        <ArrowLeft size={24} color={colors.text.primary} strokeWidth={2} />
      </Pressable>
      <HStack space="sm">
        {showFavorite && onFavorite && (
          <Pressable onPress={onFavorite} className="p-2">
            <Heart
              size={24}
              color={isFavorite ? colors.error : colors.text.secondary}
              strokeWidth={2}
              fill={isFavorite ? colors.error : 'transparent'}
            />
          </Pressable>
        )}
        <Pressable onPress={onShare} className="p-2">
          <Share2 size={24} color={colors.text.primary} strokeWidth={2} />
        </Pressable>
      </HStack>
    </HStack>
  );
}
