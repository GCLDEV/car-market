import React, { useCallback, useEffect, useState } from 'react';
import { FlatList, RefreshControl } from 'react-native';
import { useRouter } from 'expo-router';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Box } from '@/shared/components/ui/box';
import { Text } from '@/shared/components/ui/text';
import { Heading } from '@/shared/components/ui/heading';
import { VStack } from '@/shared/components/ui/vstack';
import { HStack } from '@/shared/components/ui/hstack';
import { Input, InputField, InputSlot } from '@/shared/components/ui/input';
import { Pressable } from '@/shared/components/ui/pressable';
import { SafeAreaView } from '@/shared/components/ui/safe-area-view';
import { Spinner } from '@/shared/components/ui/spinner';
import { ArrowLeft, Search, SlidersHorizontal } from 'lucide-react-native';
import { DrawerMenuButton } from '@/shared/components/DrawerMenuButton';
import { useDebounce } from '@/shared/hooks/useDebounce';
import { useCars } from '../hooks/useCars';
import { CarCard } from './CarCard';
import { CarFiltersModal } from './CarFiltersModal';
import { useColors } from '@/shared/theme';
import type { Car } from '../types';
import type { CarFilters } from '../types';

const SEARCH_DEBOUNCE_MS = 500;

interface SearchScreenProps {
  showBackButton?: boolean;
}

export function SearchScreen({ showBackButton = true }: SearchScreenProps) {
  const router = useRouter();
  const colors = useColors();
  const [filters, setFilters] = useState<CarFilters>({ limit: 20 });
  const [searchQuery, setSearchQuery] = useState('');
  const [filtersModalOpen, setFiltersModalOpen] = useState(false);
  const [manualRefreshing, setManualRefreshing] = useState(false);

  const debouncedSearch = useDebounce(searchQuery.trim(), SEARCH_DEBOUNCE_MS);

  const { data, isLoading, isError, refetch, isRefetching } = useCars(filters);

  const handleRefresh = useCallback(async () => {
    setManualRefreshing(true);
    await refetch();
    setManualRefreshing(false);
  }, [refetch]);

  useEffect(() => {
    const q = debouncedSearch || undefined;
    setFilters((prev) => ({
      ...prev,
      search: q,
      page: 1,
    }));
  }, [debouncedSearch]);

  const handleApplyFilters = useCallback((newFilters: CarFilters) => {
    setFilters((prev) => ({ ...prev, ...newFilters }));
  }, []);

  const handleCarPress = useCallback(
    (id: string) => {
      router.push(`/car/${id}`);
    },
    [router],
  );

  const renderItem = useCallback(
    ({ item, index }: { item: Car; index: number }) => (
      <CarCard car={item} onPress={handleCarPress} index={index} />
    ),
    [handleCarPress],
  );

  const keyExtractor = useCallback((item: Car) => item.id, []);

  const activeFiltersCount = [
    filters.search,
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
        <Box className="flex-1 items-center justify-center">
          <Spinner size="large" color={colors.accent} />
          <Text size="sm" className="text-typography-400 mt-4">
            Buscando...
          </Text>
        </Box>
      </SafeAreaView>
    );
  }

  const cars = data?.data ?? [];

  return (
    <SafeAreaView className="flex-1 bg-background-0">
      <Box className="flex-1">
        {/* Header */}
        <Animated.View entering={FadeInDown.duration(400)}>
          <HStack className="items-center px-4 py-4 border-b border-outline-100">
            {showBackButton ? (
              <Pressable onPress={() => router.back()} className="p-2 mr-2">
                <ArrowLeft size={24} color={colors.text.secondary} strokeWidth={2} />
              </Pressable>
            ) : (
              <DrawerMenuButton />
            )}

            <Input
              size="lg"
              variant="outline"
              className="flex-1 bg-background-50 border-outline-100 rounded-xl h-12"
            >
              <InputSlot className="pl-4">
                <Search size={18} color={colors.text.muted} strokeWidth={1.8} />
              </InputSlot>
              <InputField
                placeholder="Marca ou modelo"
                value={searchQuery}
                onChangeText={setSearchQuery}
                returnKeyType="search"
                className="text-typography-900 pl-3"
                placeholderTextColor={colors.text.placeholder}
              />
            </Input>

            <Pressable
              onPress={() => setFiltersModalOpen(true)}
              className="ml-2 p-3 rounded-xl bg-background-50"
            >
              <HStack space="xs" className="items-center">
                <SlidersHorizontal size={20} color={colors.accent} strokeWidth={1.8} />
                {activeFiltersCount > 0 && (
                  <Box
                    className="rounded-full min-w-[20px] h-5 items-center justify-center px-1"
                    style={{ backgroundColor: colors.accent }}
                  >
                    <Text size="xs" className="text-white font-bold">
                      {activeFiltersCount}
                    </Text>
                  </Box>
                )}
              </HStack>
            </Pressable>
          </HStack>
        </Animated.View>

        {/* Results */}
        {isError ? (
          <Box className="flex-1 items-center justify-center px-8">
            <Text size="md" className="text-error-500 text-center">
              Erro ao buscar. Verifique sua conexão.
            </Text>
            <Pressable
              onPress={() => refetch()}
              className="mt-4 px-6 py-3 rounded-xl"
              style={{ backgroundColor: colors.accent }}
            >
              <Text className="text-white font-bold">Tentar novamente</Text>
            </Pressable>
          </Box>
        ) : (
          <FlatList
            data={cars}
            renderItem={renderItem}
            keyExtractor={keyExtractor}
            contentContainerStyle={{ padding: 16, paddingBottom: 132 }}
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl
                refreshing={manualRefreshing && isRefetching}
                onRefresh={handleRefresh}
                tintColor={colors.accent}
              />
            }
            ListEmptyComponent={
              <Box className="items-center justify-center py-20">
                <Search size={48} color={colors.text.placeholder} strokeWidth={1.5} />
                <Text size="md" className="text-typography-400 text-center mt-4">
                  Nenhum carro encontrado
                </Text>
                <Text size="sm" className="text-typography-500 text-center mt-2">
                  Tente ajustar os filtros
                </Text>
              </Box>
            }
            ListHeaderComponent={
              <Box className="mb-4">
                <Heading size="lg" className="text-typography-950">
                  Resultados
                </Heading>
                <Text size="sm" className="text-typography-400">
                  {data?.meta?.total ?? 0} carros encontrados
                </Text>
              </Box>
            }
          />
        )}
      </Box>

      <CarFiltersModal
        visible={filtersModalOpen}
        onClose={() => setFiltersModalOpen(false)}
        filters={filters}
        onApply={handleApplyFilters}
      />
    </SafeAreaView>
  );
}
