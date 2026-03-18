import React, { useCallback } from 'react';
import { FlatList, RefreshControl } from 'react-native';
import { useRouter } from 'expo-router';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import { Box } from '@/shared/components/ui/box';
import { Text } from '@/shared/components/ui/text';
import { HStack } from '@/shared/components/ui/hstack';
import { Pressable } from '@/shared/components/ui/pressable';
import { SafeAreaView } from '@/shared/components/ui/safe-area-view';
import { Spinner } from '@/shared/components/ui/spinner';
import { Heart, Search } from 'lucide-react-native';
import { DrawerMenuButton } from '@/shared/components/DrawerMenuButton';
import { useFavoriteCars } from '../hooks/useFavoriteCars';
import { FavoriteCarRow } from './FavoriteCarRow';
import { useColors } from '@/shared/theme';
import type { Car } from '@/features/cars/types';

export function FavoritesScreen() {
  const router = useRouter();
  const colors = useColors();
  const { cars, isLoading, isError, refetch, isRefetching } = useFavoriteCars();

  const handleCarPress = useCallback(
    (id: string) => router.push(`/car/${id}`),
    [router],
  );

  const handleBrowsePress = useCallback(() => {
    router.push('/(drawer)/(tabs)/search');
  }, [router]);

  const renderItem = useCallback(
    ({ item, index }: { item: Car; index: number }) => (
      <FavoriteCarRow car={item} onPress={handleCarPress} index={index} />
    ),
    [handleCarPress],
  );

  const keyExtractor = useCallback((item: Car) => item.id, []);

  if (isLoading && cars.length === 0) {
    return (
      <SafeAreaView className="flex-1 bg-background-0">
        <HStack
          className="items-center px-4 py-4"
          style={{ borderBottomWidth: 1, borderColor: colors.background.tertiary }}
        >
          <DrawerMenuButton />
          <Text size="lg" className="text-typography-950 font-bold flex-1">
            Favoritos
          </Text>
        </HStack>
        <Box className="flex-1 items-center justify-center">
          <Spinner size="large" color={colors.accent} />
          <Text size="sm" className="text-typography-500 mt-4">
            Carregando...
          </Text>
        </Box>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-background-0">
      <Animated.View entering={FadeInDown.duration(300).springify().damping(18)}>
        <HStack
          className="items-center px-4 py-4"
          style={{ borderBottomWidth: 1, borderColor: colors.background.tertiary }}
        >
          <DrawerMenuButton />
          <Box className="flex-1">
            <Text size="lg" className="text-typography-950 font-bold">
              Favoritos
            </Text>
            <Text size="sm" className="text-typography-500">
              {cars.length}{' '}
              {cars.length === 1 ? 'anúncio salvo' : 'anúncios salvos'}
            </Text>
          </Box>
        </HStack>
      </Animated.View>

      {isError && cars.length === 0 ? (
        <Box className="flex-1 items-center justify-center px-8">
          <Box
            className="w-16 h-16 rounded-2xl items-center justify-center mb-4"
            style={{ backgroundColor: 'rgba(239, 68, 68, 0.1)' }}
          >
            <Heart size={32} color={colors.error} strokeWidth={1.5} />
          </Box>
          <Text size="md" className="text-typography-950 font-semibold text-center">
            Erro ao carregar
          </Text>
          <Text size="sm" className="text-typography-500 text-center mt-2">
            Verifique sua conexão
          </Text>
          <Pressable
            onPress={() => refetch()}
            className="mt-6 px-6 py-3 rounded-2xl"
            style={{ backgroundColor: colors.accent }}
          >
            <Text className="text-white font-bold">Tentar novamente</Text>
          </Pressable>
        </Box>
      ) : cars.length === 0 ? (
        <Animated.View
          entering={FadeInUp.duration(400).springify()}
          className="flex-1 items-center justify-center px-8"
        >
          <Box
            className="w-24 h-24 rounded-3xl items-center justify-center mb-6"
            style={{ backgroundColor: colors.accentMuted }}
          >
            <Heart size={48} color={colors.accent} strokeWidth={1.5} />
          </Box>
          <Text size="lg" className="text-typography-950 font-bold text-center">
            Sua lista está vazia
          </Text>
          <Text size="sm" className="text-typography-500 text-center mt-2">
            Salve anúncios que você gostar tocando no coração
          </Text>
          <Pressable
            onPress={handleBrowsePress}
            className="mt-8 flex-row items-center px-6 py-4 rounded-2xl"
            style={{ backgroundColor: colors.accent }}
          >
            <Search size={20} color={colors.white} strokeWidth={2} />
            <Text size="md" className="text-white font-bold ml-2">
              Explorar anúncios
            </Text>
          </Pressable>
        </Animated.View>
      ) : (
        <FlatList
          data={cars}
          renderItem={renderItem}
          keyExtractor={keyExtractor}
          contentContainerStyle={{ padding: 16, paddingBottom: 132 }}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={isRefetching && !isLoading}
              onRefresh={refetch}
              tintColor={colors.accent}
            />
          }
        />
      )}
    </SafeAreaView>
  );
}
