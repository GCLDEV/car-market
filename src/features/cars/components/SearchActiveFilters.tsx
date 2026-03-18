import React from 'react';
import { ScrollView } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Box } from '@/shared/components/ui/box';
import { Text } from '@/shared/components/ui/text';
import { Pressable } from '@/shared/components/ui/pressable';
import { X } from 'lucide-react-native';
import { formatPrice } from '@/shared/utils/formatPrice';
import { useColors } from '@/shared/theme';
import type { CarFilters } from '../types';

interface SearchActiveFiltersProps {
  filters: CarFilters;
  onRemove: (key: keyof CarFilters) => void;
  onClearAll: () => void;
}

const FILTER_LABELS: Record<string, string> = {
  brand: 'Marca',
  model: 'Modelo',
  yearMin: 'Ano mín',
  yearMax: 'Ano máx',
  priceMin: 'Preço mín',
  priceMax: 'Preço máx',
  status: 'Status',
};

const STATUS_LABELS: Record<string, string> = {
  ACTIVE: 'Ativo',
  PAUSED: 'Pausado',
  SOLD: 'Vendido',
  INACTIVE: 'Inativo',
};

function formatFilterValue(key: string, value: unknown): string {
  if (value === undefined || value === null) return '';
  if (key === 'priceMin' || key === 'priceMax') {
    return formatPrice(Number(value));
  }
  if (key === 'status') return STATUS_LABELS[String(value)] ?? String(value);
  return String(value);
}

export function SearchActiveFilters({
  filters,
  onRemove,
  onClearAll,
}: SearchActiveFiltersProps) {
  const colors = useColors();

  const entries = [
    filters.brand && { key: 'brand' as const, label: FILTER_LABELS.brand, value: filters.brand },
    filters.model && { key: 'model' as const, label: FILTER_LABELS.model, value: filters.model },
    filters.yearMin && { key: 'yearMin' as const, label: FILTER_LABELS.yearMin, value: filters.yearMin },
    filters.yearMax && { key: 'yearMax' as const, label: FILTER_LABELS.yearMax, value: filters.yearMax },
    filters.priceMin && { key: 'priceMin' as const, label: FILTER_LABELS.priceMin, value: filters.priceMin },
    filters.priceMax && { key: 'priceMax' as const, label: FILTER_LABELS.priceMax, value: filters.priceMax },
    filters.status && { key: 'status' as const, label: FILTER_LABELS.status, value: filters.status },
  ].filter(Boolean) as { key: keyof CarFilters; label: string; value: string | number }[];

  if (entries.length === 0) return null;

  return (
    <Animated.View entering={FadeInDown.duration(300).springify().damping(18)}>
      <Box
        className="px-4 py-3"
        style={{
          backgroundColor: colors.background.secondary,
          borderBottomWidth: 1,
          borderBottomColor: colors.background.tertiary,
        }}
      >
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ alignItems: 'center', paddingRight: 8 }}
        >
          {entries.map(({ key, label, value }) => (
            <Pressable
              key={key}
              onPress={() => onRemove(key)}
              className="flex-row items-center rounded-full px-4 py-2.5 mr-2"
              style={{
                backgroundColor: colors.accentMuted,
                borderWidth: 1,
                borderColor: 'rgba(13, 166, 242, 0.3)',
              }}
            >
              <Text size="sm" className="text-typography-900 font-semibold">
                {label}: {formatFilterValue(key, value)}
              </Text>
              <X size={14} color={colors.text.secondary} strokeWidth={2} style={{ marginLeft: 8 }} />
            </Pressable>
          ))}
          <Pressable
            onPress={onClearAll}
            className="rounded-full px-4 py-2.5"
            style={{
              backgroundColor: colors.background.tertiary,
              borderWidth: 1,
              borderColor: colors.background.tertiary,
            }}
          >
            <Text size="sm" className="text-typography-600 font-semibold">
              Limpar
            </Text>
          </Pressable>
        </ScrollView>
      </Box>
    </Animated.View>
  );
}
