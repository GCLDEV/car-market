import React, { useCallback } from 'react';
import { ScrollView, View } from 'react-native';
import { Box } from '@/shared/components/ui/box';
import { Text } from '@/shared/components/ui/text';
import { Pressable } from '@/shared/components/ui/pressable';
import { Heart, Search } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { useColors } from '@/shared/theme';

const QUICK_LINKS = [
  {
    id: 'search',
    label: 'Comprar',
    sublabel: 'Buscar carros',
    icon: Search,
    route: '/(drawer)/(tabs)/search' as const,
  },
  {
    id: 'favorites',
    label: 'Favoritos',
    sublabel: 'Anúncios salvos',
    icon: Heart,
    route: '/(drawer)/(tabs)/favorites' as const,
  },
] as const;

export function HomeQuickLinks() {
  const router = useRouter();
  const colors = useColors();

  const handlePress = useCallback(
    (route: string) => {
      router.push(route as never);
    },
    [router],
  );

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ paddingHorizontal: 20, paddingVertical: 12, gap: 12 }}
    >
      {QUICK_LINKS.map((item) => {
        const Icon = item.icon;
        return (
          <Pressable
            key={item.id}
            onPress={() => handlePress(item.route)}
            style={({ pressed }) => ({
              width: 110,
              padding: 16,
              borderRadius: 20,
              backgroundColor: colors.background.secondary,
              borderWidth: 1,
              borderColor: colors.background.tertiary,
              opacity: pressed ? 0.95 : 1,
            })}
          >
            <View
              style={{
                width: 44,
                height: 44,
                borderRadius: 14,
                backgroundColor: colors.accentMuted,
                borderWidth: 1,
                borderColor: colors.background.tertiary,
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: 12,
              }}
            >
              <Icon size={22} color={colors.accent} strokeWidth={2} />
            </View>
            <Text
              size="sm"
              className="font-bold"
              style={{ color: colors.text.primary }}
              numberOfLines={1}
            >
              {item.label}
            </Text>
            <Text size="xs" style={{ color: colors.text.muted, marginTop: 2 }} numberOfLines={1}>
              {item.sublabel}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}
