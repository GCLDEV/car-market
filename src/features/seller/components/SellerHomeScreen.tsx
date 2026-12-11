import React, { useCallback, useState } from 'react';
import { RefreshControl, ScrollView, Dimensions, View, Pressable, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { Box } from '@/shared/components/ui/box';
import { Text } from '@/shared/components/ui/text';
import { HStack } from '@/shared/components/ui/hstack';
import { VStack } from '@/shared/components/ui/vstack';
import { SafeAreaView } from '@/shared/components/ui/safe-area-view';
import { Spinner } from '@/shared/components/ui/spinner';
import {
  Plus,
  MessageCircle,
  TrendingUp,
  PauseCircle,
  CheckCircle,
  LayoutGrid,
  BarChart3,
} from 'lucide-react-native';
import { SellerHeader } from './SellerHeader';
import { SellerSearchBar } from './SellerSearchBar';
import { useAuthStore } from '@/features/auth/stores/authStore';
import { useMyCars } from '@/features/cars/hooks/useMyCars';
import { useConversations } from '@/features/messages/hooks/useConversations';
import { CarCard } from '@/features/cars/components/CarCard';
import { useDebounce } from '@/shared/hooks/useDebounce';
import { useColors } from '@/shared/theme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const PADDING_H = 20;
const CARD_GAP = 12;
const CARD_WIDTH = (SCREEN_WIDTH - PADDING_H * 2 - CARD_GAP) / 2;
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

  const handleCarPress = useCallback((id: string) => router.push(`/car/${id}`), [router]);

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
          <Box
            className="w-16 h-16 rounded-2xl items-center justify-center mb-4"
            style={{
              backgroundColor: 'rgba(239, 68, 68, 0.12)',
              borderWidth: 1,
              borderColor: 'rgba(239, 68, 68, 0.2)',
            }}
          >
            <BarChart3 size={32} color={colors.error} strokeWidth={1.5} />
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
              marginTop: 24,
              paddingHorizontal: 24,
              paddingVertical: 14,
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
            onRefresh={() => {
              refetch();
            }}
            tintColor={colors.accent}
          />
        }
      >
        {/* Resumo e filtros */}
        <View style={{ paddingHorizontal: 20, marginTop: 24, marginBottom: 24 }}>
          <HStack className="items-center mb-4" style={{ gap: 12 }}>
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
              <BarChart3 size={20} color={colors.accent} strokeWidth={2} />
            </Box>
            <Box>
              <Text size="lg" className="font-bold" style={{ color: colors.text.primary }}>
                Resumo
              </Text>
              <Text size="xs" className="text-typography-500 mt-0.5">
                Status dos seus anúncios
              </Text>
            </Box>
          </HStack>

          <View
            style={{
              flexDirection: 'row',
              flexWrap: 'wrap',
              gap: 12,
              marginBottom: 20,
            }}
          >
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
            <Pressable
              onPress={handleConversationsPress}
              style={({ pressed }) => ({
                flexDirection: 'row',
                alignItems: 'center',
                paddingHorizontal: 16,
                paddingVertical: 12,
                borderRadius: 20,
                backgroundColor: colors.background.secondary,
                borderWidth: 1,
                borderColor: colors.background.tertiary,
                opacity: pressed ? 0.95 : 1,
              })}
            >
              <MessageCircle size={20} color={colors.accent} strokeWidth={2} />
              <Text size="sm" className="font-semibold ml-2" style={{ color: colors.accent }}>
                {conversationCount}
              </Text>
              <Text size="sm" className="text-typography-500 ml-1">
                conversas
              </Text>
            </Pressable>
          </View>

          {/* Filtros por status */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ gap: 10 }}
          >
            {STATUS_OPTIONS.map(({ value, label }) => {
              const isSelected = statusFilter === value;
              return (
                <Pressable
                  key={label}
                  onPress={() => setStatusFilter(value)}
                  style={({ pressed }) => ({
                    paddingHorizontal: 18,
                    paddingVertical: 12,
                    borderRadius: 20,
                    backgroundColor: isSelected ? colors.accentMuted : colors.background.tertiary,
                    borderWidth: 2,
                    borderColor: isSelected ? colors.accent : colors.background.tertiary,
                    opacity: pressed ? 0.95 : 1,
                  })}
                >
                  <Text
                    size="sm"
                    className="font-semibold"
                    style={{
                      color: isSelected ? colors.accent : colors.text.secondary,
                    }}
                  >
                    {label}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>

        {/* Meus anúncios */}
        <View style={{ paddingHorizontal: 20, marginBottom: 32 }}>
          <HStack className="items-center mb-4" style={{ gap: 12 }}>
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
              <LayoutGrid size={20} color={colors.accent} strokeWidth={2} />
            </Box>
            <Box style={{ flex: 1 }}>
              <Text size="lg" className="font-bold" style={{ color: colors.text.primary }}>
                Meus anúncios
              </Text>
              <Text size="xs" className="text-typography-500 mt-0.5">
                {total} {total === 1 ? 'carro' : 'carros'}
              </Text>
            </Box>
          </HStack>
          <View
            style={{
              flexDirection: 'row',
              flexWrap: 'wrap',
              gap: CARD_GAP,
            }}
          >
            {cars.map((car, index) => (
              <View key={car.id} style={{ width: CARD_WIDTH }}>
                <CarCard car={car} onPress={handleCarPress} index={index} showStatusBadge />
              </View>
            ))}
          </View>
        </View>

        {cars.length === 0 && (
          <View
            style={{
              alignItems: 'center',
              justifyContent: 'center',
              paddingVertical: 48,
              paddingHorizontal: 24,
            }}
          >
            <Box
              className="w-20 h-20 rounded-2xl items-center justify-center mb-5"
              style={{
                backgroundColor: colors.accentMuted,
                borderWidth: 1,
                borderColor: colors.background.tertiary,
              }}
            >
              <LayoutGrid size={40} color={colors.accent} strokeWidth={1.5} />
            </Box>
            <Text size="lg" className="text-typography-950 font-bold text-center">
              {searchQuery || statusFilter
                ? 'Nenhum anúncio encontrado'
                : 'Você ainda não tem anúncios'}
            </Text>
            <Text size="sm" className="text-typography-500 text-center mt-2">
              {searchQuery || statusFilter
                ? 'Tente ajustar os filtros ou a busca'
                : 'Crie seu primeiro anúncio para começar a vender'}
            </Text>
            {!searchQuery && !statusFilter && (
              <Pressable
                onPress={handleNewCarPress}
                style={({ pressed }) => ({
                  marginTop: 24,
                  paddingHorizontal: 24,
                  paddingVertical: 14,
                  borderRadius: 20,
                  backgroundColor: colors.accent,
                  borderWidth: 1,
                  borderColor: colors.accent,
                  opacity: pressed ? 0.95 : 1,
                })}
              >
                <Text className="text-white font-bold">Criar primeiro anúncio</Text>
              </Pressable>
            )}
          </View>
        )}
      </ScrollView>

      {/* FAB */}
      <Pressable
        testID="new-car-fab"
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
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 14,
        paddingVertical: 12,
        borderRadius: 20,
        backgroundColor: colors.background.secondary,
        borderWidth: 1,
        borderColor: colors.background.tertiary,
        gap: 10,
      }}
    >
      {icon}
      <VStack space="xs">
        <Text size="xs" className="text-typography-500">
          {label}
        </Text>
        <Text size="md" className="font-bold" style={{ color: colors.text.primary }}>
          {value}
        </Text>
      </VStack>
    </View>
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
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
  },
});
