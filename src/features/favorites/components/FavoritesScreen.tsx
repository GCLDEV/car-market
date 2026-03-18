import React, { useCallback } from 'react';
import { FlatList, RefreshControl } from 'react-native';
import { useRouter } from 'expo-router';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import { Box } from '@/shared/components/ui/box';
import { Text } from '@/shared/components/ui/text';
import { Pressable } from '@/shared/components/ui/pressable';
import { SafeAreaView } from '@/shared/components/ui/safe-area-view';
import { Spinner } from '@/shared/components/ui/spinner';
import { Heart, Search } from 'lucide-react-native';
import { FavoritesHeader } from './FavoritesHeader';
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
        <FavoritesHeader />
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
        <FavoritesHeader count={cars.length} />
      </Animated.View>

      {isError && cars.length === 0 ? (
        <Box className="flex-1 items-center justify-center px-8">
          <Box
            className="w-20 h-20 rounded-2xl items-center justify-center mb-5"
            style={{ backgroundColor: 'rgba(239, 68, 68, 0.12)' }}
          >
            <Heart size={40} color={colors.error} strokeWidth={1.5} />
          </Box>
          <Text size="lg" className="text-typography-950 font-bold text-center">
            Erro ao carregar
          </Text>
          <Text size="sm" className="text-typography-500 text-center mt-2">
            Verifique sua conexão e tente novamente
          </Text>
          <Pressable
            onPress={() => refetch()}
            className="mt-8 px-8 py-4 rounded-2xl"
            style={{ backgroundColor: colors.accent }}
          >
            <Text className="text-white font-bold">Tentar novamente</Text>
          </Pressable>
        </Box>
      ) : cars.length === 0 ? (
        <Animated.View
          entering={FadeInUp.duration(400).springify().damping(18)}
          className="flex-1 items-center justify-center px-10"
        >
          <Box
            className="w-28 h-28 rounded-3xl items-center justify-center mb-6"
            style={{ backgroundColor: colors.accentMuted }}
          >
            <Heart size={56} color={colors.accent} strokeWidth={1.5} />
          </Box>
          <Text size="xl" className="text-typography-950 font-bold text-center">
            Sua lista está vazia
          </Text>
          <Text size="sm" className="text-typography-500 text-center mt-3">
            Salve anúncios que você gostar tocando no coração
          </Text>
          <Pressable
            onPress={handleBrowsePress}
            className="mt-10 flex-row items-center px-8 py-4 rounded-2xl"
            style={{
              backgroundColor: colors.accent,
              shadowColor: colors.black,
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.15,
              shadowRadius: 8,
              elevation: 6,
            }}
          >
            <Search size={22} color={colors.white} strokeWidth={2} />
            <Text size="md" className="text-white font-bold ml-3">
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
          ListHeaderComponent={
            <Text size="sm" className="text-typography-500 mb-4">
              Toque em um anúncio para ver os detalhes
            </Text>
          }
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
