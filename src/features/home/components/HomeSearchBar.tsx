import React from 'react';
import { Box } from '@/shared/components/ui/box';
import { Pressable } from '@/shared/components/ui/pressable';
import { Text } from '@/shared/components/ui/text';
import { HStack } from '@/shared/components/ui/hstack';
import { Search, ChevronRight } from 'lucide-react-native';
import { useColors } from '@/shared/theme';

interface HomeSearchBarProps {
  onPress: () => void;
}

export function HomeSearchBar({ onPress }: HomeSearchBarProps) {
  const colors = useColors();

  return (
    <Pressable
      onPress={onPress}
      className="flex-row items-center mx-4 py-4 px-5 rounded-2xl -mt-3"
      style={{
        backgroundColor: colors.background.primary,
        shadowColor: colors.black,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.12,
        shadowRadius: 12,
        elevation: 8,
        borderWidth: 1,
        borderColor: colors.background.tertiary,
      }}
    >
      <Box
        className="w-11 h-11 rounded-xl items-center justify-center mr-4"
        style={{ backgroundColor: colors.accentMuted }}
      >
        <Search size={22} color={colors.accent} strokeWidth={2} />
      </Box>
      <Text
        size="md"
        className="flex-1"
        style={{ color: colors.text.placeholder }}
      >
        Buscar marca, modelo ou descrição...
      </Text>
      <ChevronRight size={20} color={colors.text.secondary} strokeWidth={2} />
    </Pressable>
  );
}
