import React, { useCallback, useEffect, useState } from 'react';
import { Dimensions, FlatList, RefreshControl, View } from 'react-native';
import { useRouter } from 'expo-router';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import { Box } from '@/shared/components/ui/box';
import { Text } from '@/shared/components/ui/text';
import { VStack } from '@/shared/components/ui/vstack';
import { Pressable } from '@/shared/components/ui/pressable';
import { SafeAreaView } from '@/shared/components/ui/safe-area-view';
import { Spinner } from '@/shared/components/ui/spinner';
import { Car, Search } from 'lucide-react-native';
import { useDebounce } from '@/shared/hooks/useDebounce';
import { useCars } from '../hooks/useCars';
import { CarCard } from './CarCard';
import { CarFiltersModal } from './CarFiltersModal';
import { SearchActiveFilters } from './SearchActiveFilters';
import { SearchHeader } from './SearchHeader';
import { useColors } from '@/shared/theme';
import type { Car as CarType, CarFilters } from '../types';

const SEARCH_DEBOUNCE_MS = 500;
const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CARD_GAP = 12;
const CARD_WIDTH = (SCREEN_WIDTH - 32 - CARD_GAP) / 2;

const QUICK_SUGGESTIONS = [
  'SUV até R$100 mil',
  'Compactos 2020+',
  'Sedans econômicos',
  'Hatch populares',
];

interface SearchScreenProps {
  showBackButton?: boolean;
}

export function SearchScreen({ showBackButton = true }: SearchScreenProps) {
  const router = useRouter();
  const colors = useColors();
  const [filters, setFilters] = useState<CarFilters>({ limit: 20 });
  const [searchQuery, setSearchQuery] = useState('');
  const [filtersModalOpen, setFiltersModalOpen] = useState(false);
  const debouncedSearch = useDebounce(searchQuery.trim(), SEARCH_DEBOUNCE_MS);

  const { data, isLoading, isError, refetch, isRefetching } = useCars(filters);

  useEffect(() => {
    setFilters((prev) => ({
      ...prev,
      search: debouncedSearch || undefined,
      page: 1,
    }));
  }, [debouncedSearch]);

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

  const handleCarPress = useCallback(
    (id: string) => router.push(`/car/${id}`),
    [router],
  );

  const handleSuggestionPress = useCallback(
    (text: string) => setSearchQuery(text),
    [],
  );

  const renderItem = useCallback(
    ({ item, index }: { item: CarType; index: number }) => (
      <View style={{ width: CARD_WIDTH }}>
        <CarCard car={item} onPress={handleCarPress} index={index} showFavoriteButton />
      </View>
    ),
    [handleCarPress],
  );

  const keyExtractor = useCallback((item: CarType) => item.id, []);

  const activeFiltersCount = [
    filters.brand,
    filters.model,
    filters.yearMin,
    filters.yearMax,
    filters.priceMin,
    filters.priceMax,
    filters.status,
  ].filter(Boolean).length;

  if (isLoading && !data) {
    return (
      <SafeAreaView className="flex-1 bg-background-0">
        <SearchHeader
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onFiltersPress={() => setFiltersModalOpen(true)}
          activeFiltersCount={activeFiltersCount}
          showBackButton={showBackButton}
          onBack={() => router.back()}
        />
        <Box className="flex-1 items-center justify-center">
          <Spinner size="large" color={colors.accent} />
          <Text size="sm" className="text-typography-500 mt-4">
            Buscando anúncios...
          </Text>
        </Box>
      </SafeAreaView>
    );
  }

  const cars = data?.data ?? [];
  const total = data?.meta?.total ?? 0;

  return (
    <SafeAreaView className="flex-1 bg-background-0">
      <Animated.View entering={FadeInDown.duration(300).springify().damping(18)}>
        <SearchHeader
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onFiltersPress={() => setFiltersModalOpen(true)}
          activeFiltersCount={activeFiltersCount}
          showBackButton={showBackButton}
          onBack={() => router.back()}
        />
      </Animated.View>

      <SearchActiveFilters
        filters={filters}
        onRemove={handleRemoveFilter}
        onClearAll={handleClearFilters}
      />

      {isError ? (
        <Animated.View
          entering={FadeInUp.duration(400).springify().damping(18)}
          className="flex-1 items-center justify-center px-10"
        >
          <Box
            className="w-20 h-20 rounded-2xl items-center justify-center mb-5"
            style={{ backgroundColor: 'rgba(239, 68, 68, 0.1)' }}
          >
            <Search size={40} color={colors.error} strokeWidth={1.5} />
          </Box>
          <Text size="lg" className="text-typography-950 font-bold text-center">
            Erro ao buscar
          </Text>
          <Text size="sm" className="text-typography-500 text-center mt-2">
            Verifique sua conexão e tente novamente
          </Text>
          <Pressable
            onPress={() => refetch()}
            className="mt-8 px-8 py-4 rounded-2xl"
            style={{
              backgroundColor: colors.accent,
              shadowColor: colors.accent,
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.3,
              shadowRadius: 8,
              elevation: 6,
            }}
          >
            <Text className="text-white font-bold">Tentar novamente</Text>
          </Pressable>
        </Animated.View>
      ) : (
        <FlatList
          data={cars}
          renderItem={renderItem}
          keyExtractor={keyExtractor}
          numColumns={2}
          columnWrapperStyle={{
            paddingHorizontal: 16,
            marginBottom: CARD_GAP,
            justifyContent: 'space-between',
          }}
          contentContainerStyle={{ paddingBottom: 132, paddingTop: 20 }}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={isRefetching && !isLoading}
              onRefresh={refetch}
              tintColor={colors.accent}
            />
          }
          ListHeaderComponent={
            <Box className="px-4 mb-6">
              <Text size="lg" className="text-typography-950 font-bold">
                {total} {total === 1 ? 'anúncio encontrado' : 'anúncios encontrados'}
              </Text>
            </Box>
          }
          ListEmptyComponent={
            <Animated.View entering={FadeInUp.duration(400).springify().damping(18)}>
              <Box className="items-center justify-center py-16 px-8">
                <Box
                  className="w-24 h-24 rounded-3xl items-center justify-center mb-6"
                  style={{ backgroundColor: colors.accentMuted }}
                >
                  <Car size={48} color={colors.accent} strokeWidth={1.5} />
                </Box>
                <Text size="xl" className="text-typography-950 font-bold text-center">
                  Nenhum carro encontrado
                </Text>
                <Text size="sm" className="text-typography-500 text-center mt-3">
                  Tente ajustar os filtros ou a busca
                </Text>
                <Box className="mt-10">
                  <Text size="sm" className="text-typography-500 mb-4 text-center font-medium">
                    Sugestões de busca
                  </Text>
                  <VStack space="sm">
                    {QUICK_SUGGESTIONS.map((suggestion) => (
                      <Pressable
                        key={suggestion}
                        onPress={() => handleSuggestionPress(suggestion)}
                        className="py-4 px-5 rounded-2xl"
                        style={{
                          backgroundColor: colors.background.secondary,
                          borderWidth: 1,
                          borderColor: colors.background.tertiary,
                        }}
                      >
                        <Text size="md" className="text-typography-950 font-semibold">
                          {suggestion}
                        </Text>
                      </Pressable>
                    ))}
                  </VStack>
                </Box>
              </Box>
            </Animated.View>
          }
        />
      )}

      <CarFiltersModal
        visible={filtersModalOpen}
        onClose={() => setFiltersModalOpen(false)}
        filters={filters}
        onApply={handleApplyFilters}
      />
    </SafeAreaView>
  );
}
