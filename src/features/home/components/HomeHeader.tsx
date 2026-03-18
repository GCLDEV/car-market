import React from 'react';
import { HStack } from '@/shared/components/ui/hstack';
import { Text } from '@/shared/components/ui/text';
import { Pressable } from '@/shared/components/ui/pressable';
import { Box } from '@/shared/components/ui/box';
import { DrawerMenuButton } from '@/shared/components/DrawerMenuButton';
import { Bell } from 'lucide-react-native';
import { useColors } from '@/shared/theme';

export function HomeHeader() {
  const colors = useColors();

  return (
    <HStack className="justify-between items-center px-4 pt-4 pb-2">
      <DrawerMenuButton />
      <Text size="xl" className="font-bold" style={{ color: colors.accent }}>
        Car Market
      </Text>
      <Pressable onPress={() => {}} className="p-2" style={{ marginLeft: 24 }}>
        <Bell size={24} color={colors.text.secondary} strokeWidth={2} />
        <Box
          className="absolute top-1 right-1 w-2 h-2 rounded-full"
          style={{ backgroundColor: colors.accent }}
        />
      </Pressable>
    </HStack>
  );
}
