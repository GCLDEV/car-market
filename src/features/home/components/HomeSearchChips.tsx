import React, { useCallback } from 'react';
import { ScrollView } from 'react-native';
import { Pressable } from '@/shared/components/ui/pressable';
import { Text } from '@/shared/components/ui/text';
import { useRouter } from 'expo-router';
import { useColors } from '@/shared/theme';

const SUGGESTIONS = [
  { id: 'suv-100k', label: 'SUV até R$100 mil' },
  { id: 'compacto', label: 'Compactos populares' },
  { id: 'sedan', label: 'Sedans econômicos' },
  { id: 'hatch', label: 'Hatch 2020+' },
];

interface HomeSearchChipsProps {
  onSearch?: (query: string) => void;
}

export function HomeSearchChips({ onSearch }: HomeSearchChipsProps) {
  const router = useRouter();
  const colors = useColors();

  const handlePress = useCallback(
    (label: string) => {
      if (onSearch) {
        onSearch(label);
      } else {
        router.push('/(drawer)/(tabs)/search');
      }
    },
    [router, onSearch],
  );

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ paddingHorizontal: 20, paddingVertical: 8, gap: 10 }}
    >
      {SUGGESTIONS.map((item) => (
        <Pressable
          key={item.id}
          onPress={() => handlePress(item.label)}
          style={({ pressed }) => ({
            paddingHorizontal: 18,
            paddingVertical: 12,
            borderRadius: 20,
            backgroundColor: colors.background.secondary,
            borderWidth: 1,
            borderColor: colors.background.tertiary,
            opacity: pressed ? 0.95 : 1,
          })}
        >
          <Text size="sm" className="font-semibold" style={{ color: colors.text.primary }}>
            {item.label}
          </Text>
        </Pressable>
      ))}
    </ScrollView>
  );
}
