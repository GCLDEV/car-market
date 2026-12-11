import React from 'react';
import { LinearGradient } from 'expo-linear-gradient';
import { HStack } from '@/shared/components/ui/hstack';
import { Box } from '@/shared/components/ui/box';
import { Text } from '@/shared/components/ui/text';
import { Pressable } from '@/shared/components/ui/pressable';
import { useNavigation, useRouter } from 'expo-router';
import { DrawerActions } from '@react-navigation/native';
import { Bell, Car, Menu } from 'lucide-react-native';
import { useAuthStore } from '@/features/auth/stores/authStore';
import { useColors } from '@/shared/theme';

export function HomeHeader() {
  const navigation = useNavigation();
  const router = useRouter();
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

          <HStack className="items-center flex-1 justify-center" style={{ gap: 12 }}>
            <Box
              style={{
                width: 40,
                height: 40,
                borderRadius: 14,
                backgroundColor: 'rgba(255,255,255,0.2)',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Car size={22} color="white" strokeWidth={2} />
            </Box>
            <Box>
              <Text size="xl" className="text-white font-bold">
                {firstName ? `Olá, ${firstName}` : 'Encontre seu carro ideal'}
              </Text>
              <Text size="sm" className="text-white/80 mt-0.5">
                {firstName
                  ? 'Encontre o carro dos seus sonhos'
                  : 'Milhares de anúncios esperando por você'}
              </Text>
            </Box>
          </HStack>

          <Box style={{ width: 40, alignItems: 'flex-end' }}>
            <Pressable
              className="p-2 relative -mr-2"
              onPress={() => router.push('/(drawer)/notifications')}
            >
              <Bell size={24} color="rgba(255,255,255,0.9)" strokeWidth={2} />
              <Box className="absolute top-1 right-1 w-2 h-2 rounded-full bg-white" />
            </Pressable>
          </Box>
        </HStack>
      </LinearGradient>
    </Box>
  );
}
