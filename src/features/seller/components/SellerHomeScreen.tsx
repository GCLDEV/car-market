import React, { useCallback, useState } from 'react';
import {
  RefreshControl,
  ScrollView,
  Dimensions,
  View,
  Pressable,
  StyleSheet,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Box } from '@/shared/components/ui/box';
import { Text } from '@/shared/components/ui/text';
import { HStack } from '@/shared/components/ui/hstack';
import { VStack } from '@/shared/components/ui/vstack';
import { SafeAreaView } from '@/shared/components/ui/safe-area-view';
import { Spinner } from '@/shared/components/ui/spinner';
import { Plus, MessageCircle, TrendingUp, PauseCircle, CheckCircle } from 'lucide-react-native';
import { SellerHeader } from './SellerHeader';
import { SellerSearchBar } from './SellerSearchBar';
import { useAuthStore } from '@/features/auth/stores/authStore';
import { useMyCars } from '@/features/cars/hooks/useMyCars';
import { useConversations } from '@/features/messages/hooks/useConversations';
import { CarCard } from '@/features/cars/components/CarCard';
import { useDebounce } from '@/shared/hooks/useDebounce';
import { useColors } from '@/shared/theme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CARD_GAP = 8;
const CARD_WIDTH = (SCREEN_WIDTH - 32 - CARD_GAP) / 2;
const SEARCH_DEBOUNCE_MS = 400;

const STATUS_OPTIONS: { value: 'ACTIVE' | 'PAUSED' | 'SOLD' | undefined; label: string }[] = [
  { value: undefined, label: 'Todos' },
  { value: 'ACTIVE', label: 'Ativos' },
  { value: 'PAUSED', label: 'Pausados' },
  { value: 'SOLD', label: 'Vendidos' },
];

export function SellerHomeScreen() {
  const router = useRouter();
  const colors = useColors();
  const user = useAuthStore((s) => s.user);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ACTIVE' | 'PAUSED' | 'SOLD' | undefined>(
    undefined,
  );
  const debouncedSearch = useDebounce(searchQuery.trim(), SEARCH_DEBOUNCE_MS);

  const { data, isLoading, isError, refetch, isRefetching } = useMyCars({
    limit: 50,
    search: debouncedSearch || undefined,
    status: statusFilter,
  });

  const { data: conversations } = useConversations(user?.id);
  const conversationCount = Array.isArray(conversations) ? conversations.length : 0;

  const cars = data?.data ?? [];
  const total = data?.meta?.total ?? 0;

  const stats = React.useMemo(() => {
    const active = cars.filter((c) => c.status === 'ACTIVE').length;
    const paused = cars.filter((c) => c.status === 'PAUSED').length;
    const sold = cars.filter((c) => c.status === 'SOLD').length;
    return { active, paused, sold };
  }, [cars]);

  const handleCarPress = useCallback(
    (id: string) => router.push(`/car/${id}`),
    [router],
  );

  const handleNewCarPress = useCallback(() => {
    router.push('/car/new');
  }, [router]);

  const handleConversationsPress = useCallback(() => {
    router.push('/(drawer)/(tabs)/conversations');
  }, [router]);

  if (isLoading) {
    return (
      <SafeAreaView className="flex-1 bg-background-0">
        <SellerHeader />
        <SellerSearchBar value={searchQuery} onChangeText={setSearchQuery} />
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
        <SellerHeader />
        <SellerSearchBar value={searchQuery} onChangeText={setSearchQuery} />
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
        </Box>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-background-0">
      <SellerHeader />
      <SellerSearchBar value={searchQuery} onChangeText={setSearchQuery} />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 160 }}
        refreshControl={
          <RefreshControl
            refreshing={isRefetching && !isLoading}
            onRefresh={refetch}
            tintColor={colors.accent}
          />
        }
      >
        {/* Stats e quick actions */}
        <Box className="px-4 mt-4 mb-4">
          <HStack className="justify-between items-center mb-4">
            <HStack space="md">
              <StatCard
                icon={<TrendingUp size={18} color={colors.accent} strokeWidth={2} />}
                label="Ativos"
                value={stats.active}
                colors={colors}
              />
              <StatCard
                icon={<PauseCircle size={18} color={colors.text.muted} strokeWidth={2} />}
                label="Pausados"
                value={stats.paused}
                colors={colors}
              />
              <StatCard
                icon={<CheckCircle size={18} color="#22c55e" strokeWidth={2} />}
                label="Vendidos"
                value={stats.sold}
                colors={colors}
              />
            </HStack>
            <Pressable
              onPress={handleConversationsPress}
              className="flex-row items-center px-4 py-2.5 rounded-xl"
              style={{ backgroundColor: colors.accentMuted }}
            >
              <MessageCircle size={20} color={colors.accent} strokeWidth={2} />
              <Text size="sm" className="font-semibold ml-2" style={{ color: colors.accent }}>
                {conversationCount}
              </Text>
              <Text size="sm" className="text-typography-500 ml-1">conversas</Text>
            </Pressable>
          </HStack>

          {/* Filtros por status */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <HStack space="sm">
              {STATUS_OPTIONS.map(({ value, label }) => (
                <Pressable
                  key={label}
                  onPress={() => setStatusFilter(value)}
                  className="px-4 py-2 rounded-xl"
                  style={{
                    backgroundColor:
                      statusFilter === value ? colors.accent : colors.background.secondary,
                  }}
                >
                  <Text
                    size="sm"
                    className="font-semibold"
                    style={{ color: statusFilter === value ? colors.white : colors.text.secondary }}
                  >
                    {label}
                  </Text>
                </Pressable>
              ))}
            </HStack>
          </ScrollView>
        </Box>

        {/* Meus anúncios */}
        <Box className="mb-6">
          <HStack className="justify-between items-center px-4 mb-3">
            <Text size="lg" className="text-typography-950 font-bold">
              Meus anúncios
            </Text>
            <Text size="sm" className="text-typography-400">
              {total} {total === 1 ? 'carro' : 'carros'}
            </Text>
          </HStack>
          <View
            style={{
              flexDirection: 'row',
              flexWrap: 'wrap',
              paddingHorizontal: 16,
              gap: CARD_GAP,
            }}
          >
            {cars.map((car, index) => (
              <View key={car.id} style={{ width: CARD_WIDTH }}>
                <CarCard car={car} onPress={handleCarPress} index={index} showStatusBadge />
              </View>
            ))}
          </View>
        </Box>

        {cars.length === 0 && (
          <Box className="items-center justify-center py-20">
            <Text size="md" className="text-typography-400 text-center mb-4">
              {searchQuery || statusFilter
                ? 'Nenhum anúncio encontrado com esses filtros.'
                : 'Você ainda não tem anúncios.'}
            </Text>
            {!searchQuery && !statusFilter && (
              <Pressable
                onPress={handleNewCarPress}
                className="px-6 py-3 rounded-xl"
                style={{ backgroundColor: colors.accent }}
              >
                <Text className="text-white font-bold">Criar primeiro anúncio</Text>
              </Pressable>
            )}
          </Box>
        )}
      </ScrollView>

      {/* FAB */}
      <Pressable
        onPress={handleNewCarPress}
        style={[styles.fab, { backgroundColor: colors.accent }]}
      >
        <Plus size={28} color="white" strokeWidth={2.5} />
      </Pressable>
    </SafeAreaView>
  );
}

function StatCard({
  icon,
  label,
  value,
  colors,
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
  colors: ReturnType<typeof useColors>;
}) {
  return (
    <Box
      className="px-3 py-2 rounded-xl"
      style={{ backgroundColor: colors.background.secondary }}
    >
      <HStack space="xs" className="items-center">
        {icon}
        <VStack space="xs">
          <Text size="xs" className="text-typography-500">
            {label}
          </Text>
          <Text size="sm" className="font-bold" style={{ color: colors.text.primary }}>
            {value}
          </Text>
        </VStack>
      </HStack>
    </Box>
  );
}

const styles = StyleSheet.create({
  fab: {
    position: 'absolute',
    bottom: 100,
    right: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
});
