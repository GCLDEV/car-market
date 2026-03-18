import React, { useCallback } from 'react';
import { ScrollView, View } from 'react-native';
import Animated, { FadeInRight } from 'react-native-reanimated';
import { Box } from '@/shared/components/ui/box';
import { Text } from '@/shared/components/ui/text';
import { Pressable } from '@/shared/components/ui/pressable';
import { Heart, PlusCircle, Search } from 'lucide-react-native';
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
    id: 'sell',
    label: 'Vender',
    sublabel: 'Anunciar carro',
    icon: PlusCircle,
    route: '/car/new' as const,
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
      contentContainerStyle={{ paddingHorizontal: 16, paddingVertical: 4 }}
    >
      {QUICK_LINKS.map((item, index) => {
        const Icon = item.icon;
        return (
          <Animated.View
            key={item.id}
            entering={FadeInRight.duration(400).delay(index * 80).springify().damping(18)}
            style={{ marginRight: index < QUICK_LINKS.length - 1 ? 12 : 0 }}
          >
            <Pressable
              onPress={() => handlePress(item.route)}
              className="rounded-2xl overflow-hidden"
              style={{
                width: 110,
                backgroundColor: colors.background.tertiary,
                borderWidth: 1,
                borderColor: colors.background.tertiary,
              }}
            >
              <Box className="p-4">
                <Box
                  className="w-10 h-10 rounded-xl items-center justify-center mb-3"
                  style={{ backgroundColor: colors.accentMuted }}
                >
                  <Icon size={22} color={colors.accent} strokeWidth={2} />
                </Box>
                <Text size="sm" className="text-typography-950 font-bold" numberOfLines={1}>
                  {item.label}
                </Text>
                <Text size="xs" className="text-typography-500 mt-0.5" numberOfLines={1}>
                  {item.sublabel}
                </Text>
              </Box>
            </Pressable>
          </Animated.View>
        );
      })}
    </ScrollView>
  );
}
