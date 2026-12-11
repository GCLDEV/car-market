import React from 'react';
import { ScrollView, View } from 'react-native';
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

export function SearchActiveFilters({ filters, onRemove, onClearAll }: SearchActiveFiltersProps) {
  const colors = useColors();

  const entries = [
    filters.brand && { key: 'brand' as const, label: FILTER_LABELS.brand, value: filters.brand },
    filters.model && { key: 'model' as const, label: FILTER_LABELS.model, value: filters.model },
    filters.yearMin && {
      key: 'yearMin' as const,
      label: FILTER_LABELS.yearMin,
      value: filters.yearMin,
    },
    filters.yearMax && {
      key: 'yearMax' as const,
      label: FILTER_LABELS.yearMax,
      value: filters.yearMax,
    },
    filters.priceMin && {
      key: 'priceMin' as const,
      label: FILTER_LABELS.priceMin,
      value: filters.priceMin,
    },
    filters.priceMax && {
      key: 'priceMax' as const,
      label: FILTER_LABELS.priceMax,
      value: filters.priceMax,
    },
    filters.status && {
      key: 'status' as const,
      label: FILTER_LABELS.status,
      value: filters.status,
    },
  ].filter(Boolean) as { key: keyof CarFilters; label: string; value: string | number }[];

  if (entries.length === 0) return null;

  return (
    <View
      style={{
        paddingHorizontal: 20,
        paddingVertical: 12,
        backgroundColor: colors.background.secondary,
        borderBottomWidth: 1,
        borderBottomColor: colors.background.tertiary,
      }}
    >
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ alignItems: 'center', gap: 10, paddingRight: 8 }}
      >
        {entries.map(({ key, label, value }) => (
          <Pressable
            key={key}
            onPress={() => onRemove(key)}
            style={({ pressed }) => ({
              flexDirection: 'row',
              alignItems: 'center',
              paddingHorizontal: 14,
              paddingVertical: 10,
              borderRadius: 20,
              backgroundColor: colors.accentMuted,
              borderWidth: 1,
              borderColor: colors.accent,
              opacity: pressed ? 0.95 : 1,
            })}
          >
            <Text size="sm" className="font-semibold" style={{ color: colors.text.primary }}>
              {label}: {formatFilterValue(key, value)}
            </Text>
            <X size={14} color={colors.text.secondary} strokeWidth={2} style={{ marginLeft: 8 }} />
          </Pressable>
        ))}
        <Pressable
          onPress={onClearAll}
          style={({ pressed }) => ({
            paddingHorizontal: 16,
            paddingVertical: 10,
            borderRadius: 20,
            backgroundColor: colors.background.tertiary,
            borderWidth: 1,
            borderColor: colors.background.tertiary,
            opacity: pressed ? 0.95 : 1,
          })}
        >
          <Text size="sm" className="font-semibold" style={{ color: colors.text.secondary }}>
            Limpar
          </Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}
