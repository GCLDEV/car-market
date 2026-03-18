import React, { useCallback } from 'react';
import { RefreshControl, ScrollView, Dimensions, View } from 'react-native';
import { useRouter } from 'expo-router';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import { Box } from '@/shared/components/ui/box';
import { Text } from '@/shared/components/ui/text';
import { HStack } from '@/shared/components/ui/hstack';
import { Pressable } from '@/shared/components/ui/pressable';
import { SafeAreaView } from '@/shared/components/ui/safe-area-view';
import { Spinner } from '@/shared/components/ui/spinner';
import { useCars } from '@/features/cars/hooks/useCars';
import { CarCard } from '@/features/cars/components/CarCard';
import { FeaturedCarCard, FEATURED_CARD_WIDTH } from '@/features/cars/components/FeaturedCarCard';
import { HomeHeader } from '@/features/home/components/HomeHeader';
import { HomeSearchBar } from '@/features/home/components/HomeSearchBar';
import { HomeQuickLinks } from '@/features/home/components/HomeQuickLinks';
import { HomeSearchChips } from '@/features/home/components/HomeSearchChips';
import { useColors } from '@/shared/theme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CARD_GAP = 12;
const CARD_WIDTH = (SCREEN_WIDTH - 32 - CARD_GAP) / 2;

export function HomeScreen() {
  const router = useRouter();
  const colors = useColors();
  const { data, isLoading, isError, refetch, isRefetching } = useCars({ limit: 20 });

  const handleCarPress = useCallback(
    (id: string) => {
      router.push(`/car/${id}`);
    },
    [router],
  );

  const handleSearchPress = useCallback(() => {
    router.push('/(drawer)/(tabs)/search');
  }, [router]);

  if (isLoading) {
    return (
      <SafeAreaView className="flex-1 bg-background-0">
        <HomeHeader />
        <HomeSearchBar onPress={handleSearchPress} />
        <Box className="flex-1 items-center justify-center">
          <Spinner size="large" color={colors.accent} />
          <Text size="sm" className="text-typography-400 mt-4">
            Carregando anúncios...
          </Text>
        </Box>
      </SafeAreaView>
    );
  }

  if (isError) {
    return (
      <SafeAreaView className="flex-1 bg-background-0">
        <HomeHeader />
        <HomeSearchBar onPress={handleSearchPress} />
        <Box className="flex-1 items-center justify-center px-8">
          <Text size="md" className="text-error-500 text-center">
            Erro ao carregar anúncios. Verifique sua conexão.
          </Text>
          <Pressable
            onPress={() => refetch()}
            className="mt-4 px-6 py-3 rounded-xl"
            style={{ backgroundColor: colors.accent }}
          >
            <Text className="text-white font-bold">Tentar novamente</Text>
          </Pressable>
        </Box>
      </SafeAreaView>
    );
  }

  const cars = data?.data ?? [];
  const featuredCars = cars.slice(0, 5);
  const recommendedCars = cars;

  const headerEntering = FadeInDown.duration(500).springify().damping(18);
  const contentEntering = FadeInUp.duration(400).delay(100).springify().damping(18);

  return (
    <SafeAreaView className="flex-1 bg-background-0">
      <Animated.View entering={headerEntering}>
        <HomeHeader />
      </Animated.View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 132 }}
        refreshControl={
          <RefreshControl
            refreshing={isRefetching && !isLoading}
            onRefresh={refetch}
            tintColor={colors.accent}
          />
        }
      >
        {/* Search bar - flutuando sobre o hero */}
        <Animated.View entering={contentEntering}>
          <HomeSearchBar onPress={handleSearchPress} />
        </Animated.View>

        {/* Quick links */}
        <Box className="mt-6 mb-2">
          <HomeQuickLinks />
        </Box>

        {/* Search suggestions */}
        <Box className="mb-6">
          <Text size="sm" className="text-typography-500 font-medium px-4 mb-3">
            Busque por
          </Text>
          <HomeSearchChips />
        </Box>

        {/* Destaques - carrossel */}
        {featuredCars.length > 0 && (
          <Box className="mb-8">
            <HStack className="justify-between items-center px-4 mb-4">
              <Text size="lg" className="text-typography-950 font-bold">
                Destaques
              </Text>
              <Text size="sm" className="text-typography-500">
                {featuredCars.length} anúncios
              </Text>
            </HStack>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingHorizontal: 16, paddingRight: 16 }}
              snapToInterval={FEATURED_CARD_WIDTH + 16}
              snapToAlignment="start"
              decelerationRate="fast"
            >
              {featuredCars.map((car) => (
                <FeaturedCarCard key={car.id} car={car} onPress={handleCarPress} />
              ))}
            </ScrollView>
          </Box>
        )}

        {/* Recomendados - grid */}
        <Box className="mb-6">
          <HStack className="justify-between items-center px-4 mb-4">
            <Text size="lg" className="text-typography-950 font-bold">
              Recomendados
            </Text>
            <Pressable onPress={() => router.push('/(drawer)/(tabs)/search')}>
              <Text size="sm" style={{ color: colors.accent }} className="font-semibold">
                Ver tudo
              </Text>
            </Pressable>
          </HStack>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 16, gap: CARD_GAP }}>
            {recommendedCars.map((car, index) => (
              <View key={car.id} style={{ width: CARD_WIDTH }}>
                <CarCard car={car} onPress={handleCarPress} index={index} showFavoriteButton />
              </View>
            ))}
          </View>
        </Box>

        {cars.length === 0 && (
          <Box className="items-center justify-center py-20">
            <Text size="md" className="text-typography-400 text-center">
              Nenhum carro encontrado
            </Text>
          </Box>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
