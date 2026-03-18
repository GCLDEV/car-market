import React from 'react';
import { HStack } from '@/shared/components/ui/hstack';
import { Text } from '@/shared/components/ui/text';
import { Pressable } from '@/shared/components/ui/pressable';
import { Box } from '@/shared/components/ui/box';
import { DrawerMenuButton } from '@/shared/components/DrawerMenuButton';
import { Bell } from 'lucide-react-native';
import { useColors } from '@/shared/theme';

interface ScreenHeaderProps {
  title: string;
}

export function ScreenHeader({ title }: ScreenHeaderProps) {
  const colors = useColors();

  return (
    <HStack
      className="items-center justify-between px-4 py-4"
      style={{ borderBottomWidth: 1, borderColor: colors.background.tertiary }}
    >
      <DrawerMenuButton />
      <Text size="lg" className="text-typography-950 font-bold flex-1 text-center">
        {title}
      </Text>
      <Pressable onPress={() => {}} className="p-2" style={{ width: 44, alignItems: 'flex-end' }}>
        <Bell size={24} color={colors.text.secondary} strokeWidth={2} />
        <Box
          className="absolute top-1 right-1 w-2 h-2 rounded-full"
          style={{ backgroundColor: colors.accent }}
        />
      </Pressable>
    </HStack>
  );
}
