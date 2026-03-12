import React from 'react';
import { Pressable } from '@/shared/components/ui/pressable';
import { Text } from '@/shared/components/ui/text';
import { Search, SlidersHorizontal } from 'lucide-react-native';
import { useColors } from '@/shared/theme';

interface HomeSearchBarProps {
  onPress: () => void;
}

export function HomeSearchBar({ onPress }: HomeSearchBarProps) {
  const colors = useColors();

  return (
    <Pressable
      onPress={onPress}
      className="flex-row items-center px-4 py-3 rounded-xl mx-4 mb-4"
      style={{ backgroundColor: colors.background.tertiary }}
    >
      <Search size={20} color={colors.text.placeholder} strokeWidth={2} />
      <Text
        size="md"
        className="flex-1 ml-3"
        style={{ color: colors.text.placeholder }}
      >
        Buscar por marca, modelo...
      </Text>
      <Pressable onPress={onPress} className="p-1">
        <SlidersHorizontal size={20} color={colors.text.secondary} strokeWidth={2} />
      </Pressable>
    </Pressable>
  );
}
