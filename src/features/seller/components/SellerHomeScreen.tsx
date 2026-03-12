import React, { useCallback } from 'react';
import { FlatList, RefreshControl, Image } from 'react-native';
import { useRouter } from 'expo-router';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import { Box } from '@/shared/components/ui/box';
import { Text } from '@/shared/components/ui/text';
import { Heading } from '@/shared/components/ui/heading';
import { VStack } from '@/shared/components/ui/vstack';
import { HStack } from '@/shared/components/ui/hstack';
import { Pressable } from '@/shared/components/ui/pressable';
import { SafeAreaView } from '@/shared/components/ui/safe-area-view';
import { Spinner } from '@/shared/components/ui/spinner';
import { LogOut, Plus } from 'lucide-react-native';
import { ThemeToggleButton } from '@/shared/components/ThemeToggleButton';
import { useAuthStore } from '@/features/auth/stores/authStore';
import { getDisplayImageUrl } from '@/shared/utils/imageUrl';
import { useMyCars } from '@/features/cars/hooks/useMyCars';
import { CarCard } from '@/features/cars/components/CarCard';
import { useColors } from '@/shared/theme';
import type { Car } from '@/features/cars/types';

export function SellerHomeScreen() {
  const router = useRouter();
  const colors = useColors();
  const user = useAuthStore((s) => s.user);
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

  const renderItem = useCallback(
    ({ item, index }: { item: Car; index: number }) => (
      <CarCard
        car={item}
        onPress={handleCarPress}
        index={index}
        showStatusBadge
      />
    ),
    [handleCarPress],
  );

  const keyExtractor = useCallback((item: Car) => item.id, []);

  const cars = data?.data ?? [];

  const initials = user?.name
    ?.split(' ')
    .map((n) => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase() ?? '?';

  const Header = () => (
    <HStack className="justify-between items-center px-6 py-4 border-b border-outline-100">
      <Pressable
        onPress={() => router.push('/profile')}
        className="flex-row items-center flex-1"
      >
        <Box
          className="w-12 h-12 rounded-full overflow-hidden items-center justify-center mr-3"
          style={{ backgroundColor: user?.avatarUrl ? 'transparent' : colors.accent }}
        >
          {user?.avatarUrl ? (
            <Image
              source={{ uri: getDisplayImageUrl(user.avatarUrl) ?? user.avatarUrl }}
              className="w-full h-full"
              resizeMode="cover"
            />
          ) : (
            <Text size="lg" className="text-white font-bold">
              {initials}
            </Text>
          )}
        </Box>
        <VStack space="xs">
          <Text size="sm" className="text-typography-400">
            Olá,
          </Text>
          <Heading size="xl" className="text-typography-950">
            {user?.name?.split(' ')[0] ?? 'Vendedor'}
          </Heading>
        </VStack>
      </Pressable>
      <HStack className="items-center">
        <ThemeToggleButton />
        <Pressable onPress={handleLogout} className="p-2">
          <LogOut size={22} color={colors.text.secondary} strokeWidth={1.8} />
        </Pressable>
      </HStack>
    </HStack>
  );

  if (isLoading) {
    return (
      <SafeAreaView className="flex-1 bg-background-0">
        <Header />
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
        <Header />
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

  return (
    <SafeAreaView className="flex-1 bg-background-0">
      <Box className="flex-1">
        <Animated.View entering={FadeInDown.duration(500).springify().damping(18)}>
          <Header />
        </Animated.View>

        {/* List */}
        <FlatList
          data={cars}
          renderItem={renderItem}
          keyExtractor={keyExtractor}
          contentContainerStyle={{ padding: 16, paddingBottom: 32 }}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={isRefetching && !isLoading}
              onRefresh={refetch}
              tintColor={colors.accent}
            />
          }
          ListEmptyComponent={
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
          }
          ListHeaderComponent={
            <Animated.View
              entering={FadeInUp.duration(400).delay(150).springify().damping(18)}
            >
              <HStack className="justify-between items-center mb-4">
                <VStack space="xs">
                  <Heading size="lg" className="text-typography-950">
                    Meus anúncios
                  </Heading>
                  <Text size="sm" className="text-typography-400">
                    {data?.meta?.total ?? 0} carros
                  </Text>
                </VStack>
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
            </Animated.View>
          }
        />
      </Box>
    </SafeAreaView>
  );
}
