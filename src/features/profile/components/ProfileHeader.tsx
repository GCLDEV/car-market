import React from 'react';
import { Image } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { HStack } from '@/shared/components/ui/hstack';
import { Box } from '@/shared/components/ui/box';
import { Text } from '@/shared/components/ui/text';
import { VStack } from '@/shared/components/ui/vstack';
import { Pressable } from '@/shared/components/ui/pressable';
import { useNavigation, useRouter } from 'expo-router';
import { DrawerActions } from '@react-navigation/native';
import { Bell, Menu } from 'lucide-react-native';
import { useAuthStore } from '@/features/auth/stores/authStore';
import { getDisplayImageUrl } from '@/shared/utils/imageUrl';
import { useColors } from '@/shared/theme';

const ROLE_LABELS: Record<string, string> = {
  ADMIN: 'Administrador',
  SELLER: 'Vendedor',
  BUYER: 'Comprador',
};

export function ProfileHeader() {
  const navigation = useNavigation();
  const router = useRouter();
  const colors = useColors();
  const user = useAuthStore((s) => s.user);
  const initials =
    user?.name
      ?.split(' ')
      .map((n) => n[0])
      .slice(0, 2)
      .join('')
      .toUpperCase() ?? '?';

  return (
    <Box className="overflow-hidden">
      <LinearGradient
        colors={[colors.accent, '#0a8cd4', '#0873a8']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{ paddingBottom: 28 }}
      >
        <HStack className="items-center justify-between px-4 py-4">
          <Pressable
            onPress={() => navigation.dispatch(DrawerActions.toggleDrawer())}
            className="p-2 -ml-2"
          >
            <Menu size={24} color="rgba(255,255,255,0.9)" strokeWidth={2} />
          </Pressable>
          <Pressable
            className="p-2 relative"
            onPress={() => router.push('/(drawer)/notifications')}
          >
            <Bell size={24} color="rgba(255,255,255,0.9)" strokeWidth={2} />
            <Box className="absolute top-1 right-1 w-2 h-2 rounded-full bg-white" />
          </Pressable>
        </HStack>

        <VStack className="items-center px-4" space="sm">
          <Box
            className="w-20 h-20 rounded-full overflow-hidden items-center justify-center"
            style={{
              backgroundColor: 'rgba(255,255,255,0.25)',
              borderWidth: 3,
              borderColor: 'rgba(255,255,255,0.5)',
            }}
          >
            {user?.avatarUrl ? (
              <Image
                source={{ uri: getDisplayImageUrl(user.avatarUrl) ?? user.avatarUrl }}
                className="w-full h-full"
                resizeMode="cover"
              />
            ) : (
              <Text size="3xl" className="text-white font-bold">
                {initials}
              </Text>
            )}
          </Box>
          <Text size="xl" className="text-white font-bold text-center">
            {user?.name ?? 'Usuário'}
          </Text>
          {user?.role && (
            <Text size="sm" className="text-white/80">
              {ROLE_LABELS[user.role]}
            </Text>
          )}
        </VStack>
      </LinearGradient>
    </Box>
  );
}
