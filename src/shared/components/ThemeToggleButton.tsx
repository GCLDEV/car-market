import React from 'react';
import { Pressable } from '@/shared/components/ui/pressable';
import { Sun, Moon } from 'lucide-react-native';
import { useColorScheme } from 'nativewind';
import { useThemeStore } from '@/features/theme/stores/themeStore';
import { useColors } from '@/shared/theme';

/** Botão compacto que alterna entre tema claro e escuro */
export function ThemeToggleButton() {
  const colors = useColors();
  const { colorScheme } = useColorScheme();
  const setMode = useThemeStore((s) => s.setMode);

  const isDark = colorScheme === 'dark';

  const handlePress = () => {
    setMode(isDark ? 'light' : 'dark');
  };

  return (
    <Pressable
      onPress={handlePress}
      className="p-2 mr-1"
      accessibilityRole="button"
      accessibilityLabel={isDark ? 'Ativar tema claro' : 'Ativar tema escuro'}
    >
      {isDark ? (
        <Sun size={22} color={colors.text.secondary} strokeWidth={1.8} />
      ) : (
        <Moon size={22} color={colors.text.secondary} strokeWidth={1.8} />
      )}
    </Pressable>
  );
}
