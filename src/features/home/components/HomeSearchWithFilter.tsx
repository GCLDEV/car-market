import React from 'react';
import { View } from 'react-native';
import { Box } from '@/shared/components/ui/box';
import { Text } from '@/shared/components/ui/text';
import { Input, InputField, InputSlot } from '@/shared/components/ui/input';
import { Pressable } from '@/shared/components/ui/pressable';
import { Search, SlidersHorizontal } from 'lucide-react-native';
import { useColors } from '@/shared/theme';

interface HomeSearchWithFilterProps {
  searchQuery: string;
  onSearchChange: (text: string) => void;
  onFiltersPress: () => void;
  activeFiltersCount: number;
}

export function HomeSearchWithFilter({
  searchQuery,
  onSearchChange,
  onFiltersPress,
  activeFiltersCount,
}: HomeSearchWithFilterProps) {
  const colors = useColors();

  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        marginHorizontal: 20,
        marginTop: 16,
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderRadius: 20,
        backgroundColor: colors.background.secondary,
        borderWidth: 1,
        borderColor: colors.background.tertiary,
      }}
    >
      <Input
        size="lg"
        variant="outline"
        className="flex-1 rounded-xl h-11 border-0"
        style={{ backgroundColor: colors.background.tertiary }}
      >
        <InputSlot className="pl-3">
          <Search size={20} color={colors.accent} strokeWidth={2} />
        </InputSlot>
        <InputField
          testID="home-search"
          placeholder="Buscar marca, modelo ou descrição..."
          value={searchQuery}
          onChangeText={onSearchChange}
          returnKeyType="search"
          className="text-typography-950 pl-3"
          placeholderTextColor={colors.text.placeholder}
        />
      </Input>
      <Pressable
        onPress={onFiltersPress}
        accessibilityRole="button"
        accessibilityLabel="Abrir filtros"
        testID="home-filter"
        style={({ pressed }) => ({
          width: 44,
          height: 44,
          borderRadius: 14,
          backgroundColor: colors.accentMuted,
          borderWidth: 1,
          borderColor: colors.accent,
          alignItems: 'center',
          justifyContent: 'center',
          marginLeft: 12,
          opacity: pressed ? 0.95 : 1,
        })}
      >
        <Box className="relative">
          <SlidersHorizontal size={22} color={colors.accent} strokeWidth={2} />
          {activeFiltersCount > 0 && (
            <Box
              style={{
                position: 'absolute',
                top: -6,
                right: -6,
                minWidth: 20,
                height: 20,
                borderRadius: 10,
                backgroundColor: colors.accent,
                alignItems: 'center',
                justifyContent: 'center',
                paddingHorizontal: 6,
              }}
            >
              <Text size="xs" className="text-white font-bold">
                {activeFiltersCount}
              </Text>
            </Box>
          )}
        </Box>
      </Pressable>
    </View>
  );
}
