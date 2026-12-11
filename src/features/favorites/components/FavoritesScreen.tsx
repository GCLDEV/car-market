import React, { useCallback } from 'react';
import { FlatList, RefreshControl, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Box } from '@/shared/components/ui/box';
import { Text } from '@/shared/components/ui/text';
import { HStack } from '@/shared/components/ui/hstack';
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

  const handleCarPress = useCallback((id: string) => router.push(`/car/${id}`), [router]);

  const handleBrowsePress = useCallback(() => {
    router.push('/(drawer)/(tabs)');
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
      <FavoritesHeader count={cars.length} />

      {isError && cars.length === 0 ? (
        <Box className="flex-1 items-center justify-center px-8">
          <Box
            className="w-20 h-20 rounded-2xl items-center justify-center mb-5"
            style={{
              backgroundColor: 'rgba(239, 68, 68, 0.12)',
              borderWidth: 1,
              borderColor: 'rgba(239, 68, 68, 0.2)',
            }}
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
            style={({ pressed }) => ({
              marginTop: 32,
              paddingHorizontal: 32,
              paddingVertical: 16,
              borderRadius: 20,
              backgroundColor: colors.accent,
              borderWidth: 1,
              borderColor: colors.accent,
              opacity: pressed ? 0.95 : 1,
            })}
          >
            <Text className="text-white font-bold">Tentar novamente</Text>
          </Pressable>
        </Box>
      ) : cars.length === 0 ? (
        <Box className="flex-1 items-center justify-center px-10">
          <Box
            className="w-28 h-28 rounded-3xl items-center justify-center mb-6"
            style={{
              backgroundColor: colors.accentMuted,
              borderWidth: 1,
              borderColor: colors.background.tertiary,
            }}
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
            style={({ pressed }) => ({
              marginTop: 40,
              flexDirection: 'row',
              alignItems: 'center',
              paddingHorizontal: 24,
              paddingVertical: 16,
              borderRadius: 20,
              backgroundColor: colors.accent,
              borderWidth: 1,
              borderColor: colors.accent,
              opacity: pressed ? 0.95 : 1,
            })}
          >
            <Search size={22} color={colors.white} strokeWidth={2} />
            <Text size="md" className="text-white font-bold ml-3">
              Explorar anúncios
            </Text>
          </Pressable>
        </Box>
      ) : (
        <FlatList
          data={cars}
          renderItem={renderItem}
          keyExtractor={keyExtractor}
          contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 24, paddingBottom: 140 }}
          ItemSeparatorComponent={() => <View style={{ height: 24 }} />}
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={
            <View style={{ marginBottom: 20 }}>
              <HStack className="items-center" style={{ gap: 12 }}>
                <Box
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: 14,
                    backgroundColor: colors.accentMuted,
                    borderWidth: 1,
                    borderColor: colors.background.tertiary,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Heart size={20} color={colors.accent} strokeWidth={2} />
                </Box>
                <Box>
                  <Text size="lg" className="font-bold" style={{ color: colors.text.primary }}>
                    Seus favoritos
                  </Text>
                  <Text size="xs" className="text-typography-500 mt-1">
                    Toque em um anúncio para ver os detalhes
                  </Text>
                </Box>
              </HStack>
            </View>
          }
          refreshControl={
            <RefreshControl
              refreshing={isRefetching && !isLoading}
              onRefresh={() => {
                refetch();
              }}
              tintColor={colors.accent}
            />
          }
        />
      )}
    </SafeAreaView>
  );
}
