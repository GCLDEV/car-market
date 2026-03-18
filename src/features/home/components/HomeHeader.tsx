import React from 'react';
import { LinearGradient } from 'expo-linear-gradient';
import { HStack } from '@/shared/components/ui/hstack';
import { Box } from '@/shared/components/ui/box';
import { Text } from '@/shared/components/ui/text';
import { VStack } from '@/shared/components/ui/vstack';
import { Pressable } from '@/shared/components/ui/pressable';
import { useNavigation } from 'expo-router';
import { DrawerActions } from '@react-navigation/native';
import { Bell, Menu } from 'lucide-react-native';
import { useAuthStore } from '@/features/auth/stores/authStore';
import { useColors } from '@/shared/theme';

export function HomeHeader() {
  const navigation = useNavigation();
  const colors = useColors();
  const user = useAuthStore((s) => s.user);
  const firstName = user?.name?.split(' ')[0] ?? '';

  return (
    <Box className="overflow-hidden">
      <LinearGradient
        colors={[colors.accent, '#0a8cd4', '#0873a8']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{ paddingBottom: 24 }}
      >
        <HStack className="items-center justify-between px-4 py-4">
          <Pressable
            onPress={() => navigation.dispatch(DrawerActions.toggleDrawer())}
            className="p-2 -ml-2"
          >
            <Menu size={24} color="rgba(255,255,255,0.9)" strokeWidth={2} />
          </Pressable>

          <Box>
            {firstName ? (
              <>
                <Text size="sm" className="text-white/80">
                  Olá,
                </Text>
                <Text size="xl" className="text-white font-bold">
                  {firstName}
                </Text>
              </>
            ) : (
              <Text size="xl" className="text-white font-bold">
                Encontre seu carro ideal
              </Text>
            )}
          </Box>

          <Pressable className="p-2 relative" onPress={() => { }}>
            <Bell size={24} color="rgba(255,255,255,0.9)" strokeWidth={2} />
            <Box
              className="absolute top-1 right-1 w-2 h-2 rounded-full bg-white"
            />
          </Pressable>
        </HStack>
      </LinearGradient>
    </Box>
  );
}
