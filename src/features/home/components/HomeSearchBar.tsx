import React from 'react';
import { View } from 'react-native';
import { Box } from '@/shared/components/ui/box';
import { Pressable } from '@/shared/components/ui/pressable';
import { Text } from '@/shared/components/ui/text';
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
      style={({ pressed }) => ({
        marginHorizontal: 20,
        marginTop: -20,
        opacity: pressed ? 0.95 : 1,
      })}
    >
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          paddingVertical: 16,
          paddingHorizontal: 20,
          borderRadius: 20,
          backgroundColor: colors.background.secondary,
          borderWidth: 1,
          borderColor: colors.background.tertiary,
        }}
      >
        <Box
          style={{
            width: 44,
            height: 44,
            borderRadius: 14,
            backgroundColor: colors.accentMuted,
            borderWidth: 1,
            borderColor: colors.background.tertiary,
            alignItems: 'center',
            justifyContent: 'center',
            marginRight: 14,
          }}
        >
          <Search size={22} color={colors.accent} strokeWidth={2} />
        </Box>
        <Text
          size="md"
          style={{ flex: 1, minWidth: 0, color: colors.text.placeholder }}
        >
          Buscar marca, modelo ou descrição...
        </Text>
        <ChevronRight size={20} color={colors.text.secondary} strokeWidth={2} />
      </View>
    </Pressable>
  );
}
