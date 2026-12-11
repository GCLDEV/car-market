import React from 'react';
import { Pressable } from '@/shared/components/ui/pressable';
import { Menu } from 'lucide-react-native';
import { useNavigation } from 'expo-router';
import { DrawerActions } from '@react-navigation/native';
import { useColors } from '@/shared/theme';

/** Botão que abre o drawer/sidebar */
export function DrawerMenuButton() {
  const navigation = useNavigation();
  const colors = useColors();

  return (
    <Pressable
      onPress={() => navigation.dispatch(DrawerActions.toggleDrawer())}
      className="p-2 mr-2"
      accessibilityRole="button"
      accessibilityLabel="Abrir menu"
    >
      <Menu size={24} color={colors.text.secondary} strokeWidth={2} />
    </Pressable>
  );
}
