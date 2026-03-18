import React from 'react';
import { Box } from '@/shared/components/ui/box';
import { Text } from '@/shared/components/ui/text';
import { HStack } from '@/shared/components/ui/hstack';
import { Input, InputField, InputSlot } from '@/shared/components/ui/input';
import { Pressable } from '@/shared/components/ui/pressable';
import { ArrowLeft, Search, SlidersHorizontal } from 'lucide-react-native';
import { DrawerMenuButton } from '@/shared/components/DrawerMenuButton';
import { useColors } from '@/shared/theme';

interface SearchHeaderProps {
  searchQuery: string;
  onSearchChange: (text: string) => void;
  onFiltersPress: () => void;
  activeFiltersCount: number;
  showBackButton?: boolean;
  onBack?: () => void;
}

export function SearchHeader({
  searchQuery,
  onSearchChange,
  onFiltersPress,
  activeFiltersCount,
  showBackButton = true,
  onBack,
}: SearchHeaderProps) {
  const colors = useColors();

  return (
    <Box className="px-4 py-4 border-b border-outline-100">
      <HStack className="items-center" space="sm">
        {showBackButton && onBack ? (
          <Pressable onPress={onBack} className="p-2 -ml-2">
            <ArrowLeft size={24} color={colors.text.secondary} strokeWidth={2} />
          </Pressable>
        ) : (
          <DrawerMenuButton />
        )}

        <Input
          size="lg"
          variant="outline"
          className="flex-1 bg-background-50 border-outline-100 rounded-2xl h-12"
        >
          <InputSlot className="pl-4">
            <Search size={20} color={colors.text.muted} strokeWidth={2} />
          </InputSlot>
          <InputField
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
          className="p-3 rounded-xl"
          style={{ backgroundColor: colors.background.tertiary }}
        >
          <Box className="relative">
            <SlidersHorizontal size={22} color={colors.accent} strokeWidth={2} />
            {activeFiltersCount > 0 && (
              <Box
                className="absolute -top-2 -right-2 min-w-[18px] h-[18px] rounded-full items-center justify-center"
                style={{ backgroundColor: colors.accent }}
              >
                <Text size="xs" className="text-white font-bold">
                  {activeFiltersCount}
                </Text>
              </Box>
            )}
          </Box>
        </Pressable>
      </HStack>
    </Box>
  );
}
