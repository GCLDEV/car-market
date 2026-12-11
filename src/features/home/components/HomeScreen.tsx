import React, { useCallback, useEffect, useState } from 'react';
import { RefreshControl, ScrollView, Dimensions, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Box } from '@/shared/components/ui/box';
import { Text } from '@/shared/components/ui/text';
import { Pressable } from '@/shared/components/ui/pressable';
import { LayoutGrid } from 'lucide-react-native';
import { SafeAreaView } from '@/shared/components/ui/safe-area-view';
import { Spinner } from '@/shared/components/ui/spinner';
import { useCars } from '@/features/cars/hooks/useCars';
import { CarCard } from '@/features/cars/components/CarCard';
import { SearchActiveFilters } from '@/features/cars/components/SearchActiveFilters';
import { CarFiltersModal } from '@/features/cars/components/CarFiltersModal';
import { HomeHeader } from '@/features/home/components/HomeHeader';
import { HomeSearchWithFilter } from '@/features/home/components/HomeSearchWithFilter';
import { useDebounce } from '@/shared/hooks/useDebounce';
import { useColors } from '@/shared/theme';
import type { CarFilters } from '@/features/cars/types';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const PADDING_H = 20;
const CARD_GAP = 12;
const CARD_WIDTH = (SCREEN_WIDTH - PADDING_H * 2 - CARD_GAP) / 2;
const SEARCH_DEBOUNCE_MS = 600;

export function HomeScreen() {
  const router = useRouter();
  const colors = useColors();
  const [filters, setFilters] = useState<CarFilters>({ limit: 20 });
  const [searchQuery, setSearchQuery] = useState('');
  const [filtersModalOpen, setFiltersModalOpen] = useState(false);
  const debouncedSearch = useDebounce(searchQuery.trim(), SEARCH_DEBOUNCE_MS);

  useEffect(() => {
    setFilters((prev) => ({
      ...prev,
      search: debouncedSearch || undefined,
      page: 1,
    }));
  }, [debouncedSearch]);

  const { data, isLoading, isError, refetch, isRefetching } = useCars(filters);

  const handleCarPress = useCallback((id: string) => router.push(`/car/${id}`), [router]);

  const handleApplyFilters = useCallback((newFilters: CarFilters) => {
    setFilters((prev) => ({ ...prev, ...newFilters, page: 1 }));
  }, []);

  const handleRemoveFilter = useCallback((key: keyof CarFilters) => {
    setFilters((prev) => {
      const next = { ...prev, page: 1 };
      delete next[key];
      return next;
    });
  }, []);

  const handleClearFilters = useCallback(() => {
    setFilters((prev) => ({
      search: prev.search,
      limit: 20,
      page: 1,
    }));
  }, []);

  const activeFiltersCount = [
    filters.brand,
    filters.model,
    filters.yearMin,
    filters.yearMax,
    filters.priceMin,
    filters.priceMax,
    filters.status,
  ].filter(Boolean).length;

  if (isLoading) {
    return (
      <SafeAreaView className="flex-1 bg-background-0">
        <HomeHeader />
        <HomeSearchWithFilter
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onFiltersPress={() => setFiltersModalOpen(true)}
          activeFiltersCount={activeFiltersCount}
        />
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
        <HomeSearchWithFilter
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onFiltersPress={() => setFiltersModalOpen(true)}
          activeFiltersCount={activeFiltersCount}
        />
        <View
          style={{ flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24 }}
        >
          <View
            style={{
              width: 72,
              height: 72,
              borderRadius: 20,
              backgroundColor: 'rgba(239, 68, 68, 0.12)',
              borderWidth: 1,
              borderColor: 'rgba(239, 68, 68, 0.2)',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: 20,
            }}
          >
            <LayoutGrid size={36} color={colors.error} strokeWidth={1.5} />
          </View>
          <Text size="lg" className="font-bold text-center" style={{ color: colors.text.primary }}>
            Erro ao carregar
          </Text>
          <Text size="sm" className="text-center mt-2" style={{ color: colors.text.muted }}>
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
            <Text className="font-bold text-white">Tentar novamente</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  const cars = data?.data ?? [];
  const recommendedCars = cars;

  return (
    <SafeAreaView className="flex-1 bg-background-0">
      <HomeHeader />

      {/* Search fixo fora do ScrollView - evita perda de foco ao atualizar lista */}
      <HomeSearchWithFilter
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onFiltersPress={() => setFiltersModalOpen(true)}
        activeFiltersCount={activeFiltersCount}
      />

      <SearchActiveFilters
        filters={filters}
        onRemove={handleRemoveFilter}
        onClearAll={handleClearFilters}
      />

      <ScrollView
        style={{ flex: 1 }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingBottom: 132 }}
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
        {/* Grid: Recomendados */}
        <View style={{ marginTop: 24, marginBottom: 32 }}>
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              paddingHorizontal: 20,
              marginBottom: 16,
              gap: 12,
            }}
          >
            <View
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
            </View>
            <View>
              <Text size="lg" className="font-bold" style={{ color: colors.text.primary }}>
                Recomendados
              </Text>
              <Text size="xs" style={{ color: colors.text.muted, marginTop: 2 }}>
                {filters.search || activeFiltersCount > 0 ? 'Resultados da sua busca' : 'Para você'}
              </Text>
            </View>
          </View>
          <View
            style={{
              flexDirection: 'row',
              flexWrap: 'wrap',
              paddingHorizontal: PADDING_H,
              gap: CARD_GAP,
            }}
          >
            {recommendedCars.map((car, index) => (
              <View key={car.id} style={{ width: CARD_WIDTH }}>
                <CarCard car={car} onPress={handleCarPress} index={index} showFavoriteButton />
              </View>
            ))}
          </View>
        </View>

        {cars.length === 0 && (
          <View style={{ alignItems: 'center', justifyContent: 'center', paddingVertical: 48 }}>
            <View
              style={{
                width: 72,
                height: 72,
                borderRadius: 20,
                backgroundColor: colors.accentMuted,
                borderWidth: 1,
                borderColor: colors.background.tertiary,
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: 20,
              }}
            >
              <LayoutGrid size={36} color={colors.accent} strokeWidth={1.5} />
            </View>
            <Text
              size="lg"
              className="font-bold text-center"
              style={{ color: colors.text.primary }}
            >
              Nenhum carro encontrado
            </Text>
            <Text size="sm" className="text-center mt-2" style={{ color: colors.text.muted }}>
              Tente ajustar a busca ou os filtros
            </Text>
          </View>
        )}
      </ScrollView>

      <CarFiltersModal
        visible={filtersModalOpen}
        onClose={() => setFiltersModalOpen(false)}
        filters={filters}
        onApply={handleApplyFilters}
      />
    </SafeAreaView>
  );
}
