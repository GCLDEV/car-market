import React from 'react';
import { LinearGradient } from 'expo-linear-gradient';
import { Box } from '@/shared/components/ui/box';
import { Text } from '@/shared/components/ui/text';
import { HStack } from '@/shared/components/ui/hstack';
import { Input, InputField, InputSlot } from '@/shared/components/ui/input';
import { Pressable } from '@/shared/components/ui/pressable';
import { ArrowLeft, Bell, Menu, Search, SlidersHorizontal } from 'lucide-react-native';
import { useNavigation } from 'expo-router';
import { DrawerActions } from '@react-navigation/native';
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
  const navigation = useNavigation();
  const colors = useColors();

  return (
    <Box className="overflow-hidden">
      <LinearGradient
        colors={[colors.accent, '#0a8cd4', '#0873a8']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{ paddingBottom: 20 }}
      >
        <HStack className="items-center justify-between px-4 py-4">
          {showBackButton && onBack ? (
            <Pressable onPress={onBack} className="p-2 -ml-2">
              <ArrowLeft size={24} color="rgba(255,255,255,0.9)" strokeWidth={2} />
            </Pressable>
          ) : (
            <Pressable
              onPress={() => navigation.dispatch(DrawerActions.toggleDrawer())}
              className="p-2 -ml-2"
            >
              <Menu size={24} color="rgba(255,255,255,0.9)" strokeWidth={2} />
            </Pressable>
          )}
          <Pressable className="p-2 relative" onPress={() => {}}>
            <Bell size={24} color="rgba(255,255,255,0.9)" strokeWidth={2} />
            <Box className="absolute top-1 right-1 w-2 h-2 rounded-full bg-white" />
          </Pressable>
        </HStack>

        <Box className="px-4 pb-2">
          <Text size="xl" className="text-white font-bold text-center mb-4">
            Buscar
          </Text>
          <HStack className="items-center" space="sm">
            <Input
              size="lg"
              variant="outline"
              className="flex-1 rounded-2xl h-12 border-0"
              style={{ backgroundColor: 'rgba(255,255,255,0.95)' }}
            >
              <InputSlot className="pl-4">
                <Search size={20} color={colors.text.muted} strokeWidth={2} />
              </InputSlot>
              <InputField
                placeholder="Marca, modelo ou descrição..."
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
              style={{ backgroundColor: 'rgba(255,255,255,0.2)' }}
            >
              <Box className="relative">
                <SlidersHorizontal size={22} color="white" strokeWidth={2} />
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
      </LinearGradient>
    </Box>
  );
}
