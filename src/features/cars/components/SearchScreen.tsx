import React, { useCallback, useEffect, useState } from 'react';
import { Dimensions, FlatList, RefreshControl, View } from 'react-native';
import { useRouter } from 'expo-router';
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
const PADDING_H = 20;
const CARD_GAP = 12;
const CARD_WIDTH = (SCREEN_WIDTH - PADDING_H * 2 - CARD_GAP) / 2;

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

  const handleCarPress = useCallback((id: string) => router.push(`/car/${id}`), [router]);

  const handleSuggestionPress = useCallback((text: string) => setSearchQuery(text), []);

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
      <SearchHeader
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onFiltersPress={() => setFiltersModalOpen(true)}
        activeFiltersCount={activeFiltersCount}
        showBackButton={showBackButton}
        onBack={() => router.back()}
      />

      <SearchActiveFilters
        filters={filters}
        onRemove={handleRemoveFilter}
        onClearAll={handleClearFilters}
      />

      {isError ? (
        <Box className="flex-1 items-center justify-center px-10">
          <Box
            className="w-20 h-20 rounded-2xl items-center justify-center mb-5"
            style={{
              backgroundColor: 'rgba(239, 68, 68, 0.12)',
              borderWidth: 1,
              borderColor: 'rgba(239, 68, 68, 0.2)',
            }}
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
      ) : (
        <FlatList
          data={cars}
          renderItem={renderItem}
          keyExtractor={keyExtractor}
          numColumns={2}
          columnWrapperStyle={{
            paddingHorizontal: PADDING_H,
            marginBottom: CARD_GAP,
            justifyContent: 'space-between',
          }}
          contentContainerStyle={{ paddingBottom: 132, paddingTop: 24 }}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={isRefetching && !isLoading}
              onRefresh={() => {
                refetch();
              }}
              tintColor={colors.accent}
            />
          }
          ListHeaderComponent={
            <View style={{ paddingHorizontal: 20, marginBottom: 24 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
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
                  <Car size={20} color={colors.accent} strokeWidth={2} />
                </Box>
                <Box>
                  <Text size="lg" className="font-bold" style={{ color: colors.text.primary }}>
                    {total} {total === 1 ? 'anúncio encontrado' : 'anúncios encontrados'}
                  </Text>
                  <Text size="xs" className="text-typography-500 mt-0.5">
                    {searchQuery || activeFiltersCount > 0
                      ? 'Resultados da sua busca'
                      : 'Todos os anúncios disponíveis'}
                  </Text>
                </Box>
              </View>
            </View>
          }
          ListEmptyComponent={
            <View
              style={{
                alignItems: 'center',
                justifyContent: 'center',
                paddingVertical: 48,
                paddingHorizontal: 24,
              }}
            >
              <Box
                style={{
                  width: 88,
                  height: 88,
                  borderRadius: 24,
                  backgroundColor: colors.accentMuted,
                  borderWidth: 1,
                  borderColor: colors.background.tertiary,
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: 24,
                }}
              >
                <Car size={44} color={colors.accent} strokeWidth={1.5} />
              </Box>
              <Text size="xl" className="text-typography-950 font-bold text-center">
                Nenhum carro encontrado
              </Text>
              <Text size="sm" className="text-typography-500 text-center mt-2">
                Tente ajustar os filtros ou a busca
              </Text>
              <View style={{ marginTop: 32, width: '100%', maxWidth: 320 }}>
                <Text size="sm" className="text-typography-500 mb-3 text-center font-medium">
                  Sugestões de busca
                </Text>
                <VStack space="sm">
                  {QUICK_SUGGESTIONS.map((suggestion) => (
                    <Pressable
                      key={suggestion}
                      onPress={() => handleSuggestionPress(suggestion)}
                      style={({ pressed }) => ({
                        paddingVertical: 16,
                        paddingHorizontal: 20,
                        borderRadius: 20,
                        backgroundColor: colors.background.secondary,
                        borderWidth: 1,
                        borderColor: colors.background.tertiary,
                        opacity: pressed ? 0.95 : 1,
                      })}
                    >
                      <Text
                        size="md"
                        className="font-semibold text-center"
                        style={{ color: colors.text.primary }}
                      >
                        {suggestion}
                      </Text>
                    </Pressable>
                  ))}
                </VStack>
              </View>
            </View>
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
