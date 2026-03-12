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
import { Plus } from 'lucide-react-native';
import { HomeHeader } from '@/features/home/components/HomeHeader';
import { HomeSearchBar } from '@/features/home/components/HomeSearchBar';
import { useAuthStore } from '@/features/auth/stores/authStore';
import { useMyCars } from '@/features/cars/hooks/useMyCars';
import { CarCard } from '@/features/cars/components/CarCard';
import { FeaturedCarCard } from '@/features/cars/components/FeaturedCarCard';
import { useColors } from '@/shared/theme';
import type { Car } from '@/features/cars/types';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CARD_GAP = 8;
const CARD_WIDTH = (SCREEN_WIDTH - 32 - CARD_GAP) / 2;

export function SellerHomeScreen() {
  const router = useRouter();
  const colors = useColors();
  const logout = useAuthStore((s) => s.logout);
  const { data, isLoading, isError, refetch, isRefetching } = useMyCars({
    limit: 20,
  });

  const handleLogout = useCallback(() => {
    logout();
    router.replace('/(auth)/login');
  }, [logout, router]);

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
            Carregando seus anúncios...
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
            Erro ao carregar. Verifique sua conexão.
          </Text>
          <Pressable
            onPress={() => refetch()}
            className="mt-4 px-6 py-3 rounded-xl"
            style={{ backgroundColor: colors.accent }}
          >
            <Text className="text-white font-bold">Tentar novamente</Text>
          </Pressable>
          <Pressable
            onPress={handleLogout}
            className="mt-4 px-6 py-3 border border-outline-200 rounded-xl"
          >
            <Text className="text-typography-600 font-semibold">Sair da conta</Text>
          </Pressable>
        </Box>
      </SafeAreaView>
    );
  }

  const cars = data?.data ?? [];
  const featuredCars = cars.slice(0, 5);

  const headerEntering = FadeInDown.duration(500).springify().damping(18);
  const listHeaderEntering = FadeInUp.duration(400).delay(150).springify().damping(18);

  return (
    <SafeAreaView className="flex-1 bg-background-0">
      <Animated.View entering={headerEntering}>
        <HomeHeader />
      </Animated.View>
      <Animated.View entering={listHeaderEntering}>
        <HomeSearchBar onPress={handleSearchPress} />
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
        {/* Destaques */}
        {featuredCars.length > 0 && (
          <Box className="mb-6">
            <Text size="lg" className="text-typography-950 font-bold px-4 mb-3">
              Destaques
            </Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingHorizontal: 16, paddingRight: 16 }}
            >
              {featuredCars.map((car) => (
                <FeaturedCarCard key={car.id} car={car} onPress={handleCarPress} />
              ))}
            </ScrollView>
          </Box>
        )}

        {/* Meus anúncios */}
        <Box className="mb-6">
          <HStack className="justify-between items-center px-4 mb-3">
            <Box>
              <Text size="lg" className="text-typography-950 font-bold">
                Meus anúncios
              </Text>
              <Text size="sm" className="text-typography-400">
                {data?.meta?.total ?? 0} carros
              </Text>
            </Box>
            <Pressable
              onPress={() => router.push('/car/new')}
              className="flex-row items-center px-4 py-2 rounded-xl"
              style={{ backgroundColor: colors.accent }}
            >
              <Plus size={18} color={colors.white} strokeWidth={2} />
              <Text size="sm" className="text-white font-bold ml-2">
                Novo
              </Text>
            </Pressable>
          </HStack>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 16, gap: CARD_GAP }}>
            {cars.map((car, index) => (
              <View key={car.id} style={{ width: CARD_WIDTH }}>
                <CarCard car={car} onPress={handleCarPress} index={index} showStatusBadge />
              </View>
            ))}
          </View>
        </Box>

        {cars.length === 0 && (
          <Animated.View entering={FadeInUp.duration(400).springify()}>
            <Box className="items-center justify-center py-20">
              <Text size="md" className="text-typography-400 text-center mb-4">
                Você ainda não tem anúncios.
              </Text>
              <Pressable
                onPress={() => router.push('/car/new')}
                className="px-6 py-3 rounded-xl"
                style={{ backgroundColor: colors.accent }}
              >
                <Text className="text-white font-bold">Criar primeiro anúncio</Text>
              </Pressable>
            </Box>
          </Animated.View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
