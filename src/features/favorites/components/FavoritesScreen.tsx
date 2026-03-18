import React, { useCallback } from 'react';
import { FlatList, RefreshControl } from 'react-native';
import { useRouter } from 'expo-router';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import { Box } from '@/shared/components/ui/box';
import { Text } from '@/shared/components/ui/text';
import { Heading } from '@/shared/components/ui/heading';
import { VStack } from '@/shared/components/ui/vstack';
import { HStack } from '@/shared/components/ui/hstack';
import { SafeAreaView } from '@/shared/components/ui/safe-area-view';
import { Heart } from 'lucide-react-native';
import { DrawerMenuButton } from '@/shared/components/DrawerMenuButton';
import { useFavoriteCars } from '../hooks/useFavoriteCars';
import { CarCard } from '@/features/cars/components/CarCard';
import { useColors } from '@/shared/theme';

export function FavoritesScreen() {
  const router = useRouter();
  const colors = useColors();
  const { cars, isLoading, refetch, isRefetching } = useFavoriteCars();

  const handleCarPress = useCallback(
    (id: string) => {
      router.push(`/car/${id}`);
    },
    [router],
  );

  const renderItem = useCallback(
    ({ item, index }: { item: (typeof cars)[0]; index: number }) => (
      <CarCard
        car={item}
        onPress={handleCarPress}
        index={index}
        showFavoriteButton
      />
    ),
    [handleCarPress],
  );

  const keyExtractor = useCallback((item: (typeof cars)[0]) => item.id, []);

  return (
    <SafeAreaView className="flex-1 bg-background-0">
      <Animated.View
        entering={FadeInDown.duration(400).springify().damping(18)}
      >
        <HStack className="items-center px-4 py-4 border-b border-outline-100">
          <DrawerMenuButton />
          <VStack space="xs" className="flex-1">
          <Heading size="lg" className="text-typography-950">
            Favoritos
          </Heading>
          <Text size="sm" className="text-typography-400">
            {cars.length} {cars.length === 1 ? 'anúncio salvo' : 'anúncios salvos'}
          </Text>
          </VStack>
        </HStack>
      </Animated.View>

      {isLoading ? (
        <Box className="flex-1 items-center justify-center">
          <Text size="sm" className="text-typography-400">
            Carregando...
          </Text>
        </Box>
      ) : cars.length === 0 ? (
        <Animated.View
          entering={FadeInUp.duration(400).springify()}
          className="flex-1 items-center justify-center py-20 px-8"
        >
          <Box
            className="w-20 h-20 rounded-full items-center justify-center mb-4"
            style={{ backgroundColor: colors.accentMuted }}
          >
            <Heart size={40} color={colors.text.secondary} strokeWidth={1.5} />
          </Box>
          <Text size="md" className="text-typography-500 text-center mb-2">
            Nenhum favorito ainda
          </Text>
          <Text size="sm" className="text-typography-400 text-center">
            Toque no coração para salvar anúncios que você gostar
          </Text>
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
