import React from 'react';
import { View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Box } from '@/shared/components/ui/box';
import { Text } from '@/shared/components/ui/text';
import { HStack } from '@/shared/components/ui/hstack';
import { Input, InputField, InputSlot } from '@/shared/components/ui/input';
import { Pressable } from '@/shared/components/ui/pressable';
import { ArrowLeft, Bell, Menu, Search, SlidersHorizontal } from 'lucide-react-native';
import { useNavigation, useRouter } from 'expo-router';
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
  const router = useRouter();
  const colors = useColors();

  return (
    <Box className="overflow-hidden">
      <LinearGradient
        colors={[colors.accent, '#0a8cd4', '#0873a8']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{ paddingBottom: 24 }}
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
          <HStack className="items-center flex-1 justify-center" style={{ gap: 12 }}>
            <Box
              style={{
                width: 40,
                height: 40,
                borderRadius: 14,
                backgroundColor: 'rgba(255,255,255,0.2)',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Search size={22} color="white" strokeWidth={2} />
            </Box>
            <Box>
              <Text size="xl" className="text-white font-bold">
                Buscar
              </Text>
              <Text size="sm" className="text-white/80 mt-0.5">
                Encontre o carro ideal
              </Text>
            </Box>
          </HStack>
          <Box style={{ width: 40, alignItems: 'flex-end' }}>
            <Pressable
              className="p-2 relative -mr-2"
              onPress={() => router.push('/(drawer)/notifications')}
            >
              <Bell size={24} color="rgba(255,255,255,0.9)" strokeWidth={2} />
              <Box className="absolute top-1 right-1 w-2 h-2 rounded-full bg-white" />
            </Pressable>
          </Box>
        </HStack>

        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 12,
            marginHorizontal: 16,
            marginTop: -8,
            marginBottom: -16,
            paddingHorizontal: 16,
            paddingVertical: 12,
            backgroundColor: colors.background.secondary,
            borderRadius: 20,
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
              testID="search-query"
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
            accessibilityRole="button"
            accessibilityLabel="Abrir filtros"
            testID="search-filter"
            style={({ pressed }) => ({
              width: 44,
              height: 44,
              borderRadius: 14,
              backgroundColor: colors.accentMuted,
              borderWidth: 1,
              borderColor: colors.background.tertiary,
              alignItems: 'center',
              justifyContent: 'center',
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
      </LinearGradient>
    </Box>
  );
}
