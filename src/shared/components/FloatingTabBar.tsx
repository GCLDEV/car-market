import React from 'react';
import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { Home, Heart, User } from 'lucide-react-native';
import { Box } from '@/shared/components/ui/box';
import { Pressable } from '@/shared/components/ui/pressable';
import { useColors } from '@/shared/theme';

const TAB_ITEMS = [
  { name: 'index', label: 'Home', Icon: Home },
  { name: 'favorites', label: 'Favoritos', Icon: Heart },
  { name: 'profile', label: 'Profile', Icon: User },
] as const;

export function FloatingTabBar({ state, descriptors, navigation }: BottomTabBarProps) {
  const colors = useColors();

  return (
    <Box
      className="absolute bottom-8 left-4 right-4 flex-row items-center justify-around rounded-3xl py-4 px-8 shadow-lg"
      style={{ backgroundColor: colors.background.secondary }}
    >
      {TAB_ITEMS.map(({ name, label, Icon }) => {
        const route = state.routes.find((r) => r.name === name);
        if (!route) return null;

        const { options } = descriptors[route.key];
        const isFocused = state.routes[state.index].key === route.key;

        const onPress = () => {
          const event = navigation.emit({
            type: 'tabPress',
            target: route.key,
            canPreventDefault: true,
          });
          if (!isFocused && !event.defaultPrevented) {
            navigation.navigate(route.name, route.params);
          }
        };

        const color = isFocused ? colors.accent : colors.text.placeholder;

        return (
          <Pressable
            key={route.key}
            onPress={onPress}
            className="items-center flex-1"
            accessibilityRole="button"
            accessibilityState={isFocused ? { selected: true } : {}}
            accessibilityLabel={options.tabBarAccessibilityLabel ?? label}
          >
            <Icon size={26} color={color} strokeWidth={isFocused ? 2.2 : 1.8} />
            <Box
              className="mt-1.5 h-0.5 w-7 rounded-sm"
              style={{
                backgroundColor: isFocused ? colors.accent : 'transparent',
              }}
            />
          </Pressable>
        );
      })}
    </Box>
  );
}
