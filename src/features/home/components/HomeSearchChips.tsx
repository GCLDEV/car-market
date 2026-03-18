import React, { useCallback } from 'react';
import { ScrollView } from 'react-native';
import Animated, { FadeInUp } from 'react-native-reanimated';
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
      contentContainerStyle={{ paddingHorizontal: 16, paddingVertical: 4 }}
    >
      {SUGGESTIONS.map((item, index) => (
        <Animated.View
          key={item.id}
          entering={FadeInUp.duration(350).delay(index * 60).springify().damping(18)}
          style={{ marginRight: index < SUGGESTIONS.length - 1 ? 8 : 0 }}
        >
          <Pressable
            onPress={() => handlePress(item.label)}
            className="rounded-full px-5 py-3"
            style={{
              backgroundColor: colors.background.secondary,
              borderWidth: 1,
              borderColor: colors.background.tertiary,
            }}
          >
            <Text size="sm" className="text-typography-700 font-semibold">
              {item.label}
            </Text>
          </Pressable>
        </Animated.View>
      ))}
    </ScrollView>
  );
}
