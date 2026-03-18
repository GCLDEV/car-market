import React from 'react';
import { Image, View } from 'react-native';
import { useRouter } from 'expo-router';
import {
  DrawerContentScrollView,
  DrawerItem,
  type DrawerContentComponentProps,
} from '@react-navigation/drawer';
import { Home, Heart, MessageCircle, Bell } from 'lucide-react-native';
import { Box } from '@/shared/components/ui/box';
import { Text } from '@/shared/components/ui/text';
import { VStack } from '@/shared/components/ui/vstack';
import { HStack } from '@/shared/components/ui/hstack';
import { Pressable } from '@/shared/components/ui/pressable';
import { LogOut, User } from 'lucide-react-native';
import { useAuthStore } from '@/features/auth/stores/authStore';
import { ThemeToggleButton } from '@/shared/components/ThemeToggleButton';
import { getDisplayImageUrl } from '@/shared/utils/imageUrl';
import { useColors } from '@/shared/theme';

export function AppSidebar(props: DrawerContentComponentProps) {
  const router = useRouter();
  const colors = useColors();
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);

  const initials = user?.name
    ?.split(' ')
    .map((n) => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase() ?? '?';

  return (
    <DrawerContentScrollView
      {...props}
      contentContainerStyle={{ flex: 1 }}
      style={{ backgroundColor: colors.background.secondary }}
    >
      {/* Header do sidebar */}
      <Box className="px-4 py-6 border-b border-outline-100">
        <Pressable
          onPress={() => {
            props.navigation.closeDrawer();
            router.push('/profile');
          }}
          className="flex-row items-center"
        >
          <Box
            className="w-12 h-12 rounded-full overflow-hidden items-center justify-center mr-3"
            style={{ backgroundColor: user?.avatarUrl ? 'transparent' : colors.accent }}
          >
            {user?.avatarUrl ? (
              <Image
                source={{ uri: getDisplayImageUrl(user.avatarUrl) ?? user.avatarUrl }}
                className="w-full h-full"
                resizeMode="cover"
              />
            ) : (
              <Text size="lg" className="text-white font-bold">
                {initials}
              </Text>
            )}
          </Box>
          <VStack space="xs">
            <Text size="sm" className="text-typography-400">
              Olá,
            </Text>
            <Text size="md" className="text-typography-950 font-semibold">
              {user?.name?.split(' ')[0] ?? 'Usuário'}
            </Text>
          </VStack>
        </Pressable>
      </Box>

      {/* Itens de navegação (tabs) */}
      <View className="flex-1 py-2">
        <DrawerItem
          label="Início"
          icon={({ color, size }) => <Home size={size} color={color} strokeWidth={2} />}
          onPress={() => {
            props.navigation.closeDrawer();
            router.push('/(drawer)/(tabs)');
          }}
          activeTintColor={colors.accent}
          inactiveTintColor={colors.text.secondary}
        />
        <DrawerItem
          label="Favoritos"
          icon={({ color, size }) => <Heart size={size} color={color} strokeWidth={2} />}
          onPress={() => {
            props.navigation.closeDrawer();
            router.push('/(drawer)/(tabs)/favorites');
          }}
          activeTintColor={colors.accent}
          inactiveTintColor={colors.text.secondary}
        />
        <DrawerItem
          label="Conversas"
          icon={({ color, size }) => <MessageCircle size={size} color={color} strokeWidth={2} />}
          onPress={() => {
            props.navigation.closeDrawer();
            router.push('/(drawer)/(tabs)/conversations');
          }}
          activeTintColor={colors.accent}
          inactiveTintColor={colors.text.secondary}
        />
        <DrawerItem
          label="Notificações"
          icon={({ color, size }) => <Bell size={size} color={color} strokeWidth={2} />}
          onPress={() => {
            props.navigation.closeDrawer();
            router.push('/(drawer)/notifications');
          }}
          activeTintColor={colors.accent}
          inactiveTintColor={colors.text.secondary}
        />
        <DrawerItem
          label="Perfil"
          icon={({ color, size }) => <User size={size} color={color} strokeWidth={2} />}
          onPress={() => {
            props.navigation.closeDrawer();
            router.push('/(drawer)/(tabs)/profile');
          }}
          activeTintColor={colors.accent}
          inactiveTintColor={colors.text.secondary}
        />
      </View>

      {/* Footer: tema e logout */}
      <Box className="px-4 py-4 border-t border-outline-100">
        <HStack className="items-center justify-between mb-3">
          <Text size="sm" className="text-typography-500">
            Tema
          </Text>
          <ThemeToggleButton />
        </HStack>
        <Pressable
          onPress={() => {
            props.navigation.closeDrawer();
            logout();
            router.replace('/(auth)/login');
          }}
          className="flex-row items-center py-2"
        >
          <LogOut size={20} color={colors.text.secondary} strokeWidth={2} />
          <Text size="md" className="text-typography-600 font-semibold ml-3">
            Sair da conta
          </Text>
        </Pressable>
      </Box>
    </DrawerContentScrollView>
  );
}
