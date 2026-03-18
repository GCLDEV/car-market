import React from 'react';
import { Box } from '@/shared/components/ui/box';
import { Pressable } from '@/shared/components/ui/pressable';
import { Text } from '@/shared/components/ui/text';
import { Search } from 'lucide-react-native';
import { useColors } from '@/shared/theme';

interface HomeSearchBarProps {
  onPress: () => void;
}

export function HomeSearchBar({ onPress }: HomeSearchBarProps) {
  const colors = useColors();

  return (
    <Pressable
      onPress={onPress}
      className="flex-row items-center px-5 py-4 rounded-2xl mx-4"
      style={{
        backgroundColor: colors.background.tertiary,
        borderWidth: 1,
        borderColor: colors.background.tertiary,
      }}
    >
      <Box
        className="w-10 h-10 rounded-xl items-center justify-center mr-3"
        style={{ backgroundColor: colors.accentMuted }}
      >
        <Search size={20} color={colors.accent} strokeWidth={2} />
      </Box>
      <Text
        size="md"
        className="flex-1"
        style={{ color: colors.text.placeholder }}
      >
        Buscar marca, modelo ou descrição...
      </Text>
    </Pressable>
  );
}
