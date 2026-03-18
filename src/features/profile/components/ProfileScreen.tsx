import React, { useCallback, useState } from 'react';
import { ScrollView, Image, RefreshControl } from 'react-native';
import { useRouter } from 'expo-router';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import { Box } from '@/shared/components/ui/box';
import { Text } from '@/shared/components/ui/text';
import { Heading } from '@/shared/components/ui/heading';
import { VStack } from '@/shared/components/ui/vstack';
import { HStack } from '@/shared/components/ui/hstack';
import { Pressable } from '@/shared/components/ui/pressable';
import { SafeAreaView } from '@/shared/components/ui/safe-area-view';
import { ArrowLeft, Mail, Phone, LogOut, Pencil, Sun, Moon, Smartphone } from 'lucide-react-native';
import { ThemeToggleButton } from '@/shared/components/ThemeToggleButton';
import { DrawerMenuButton } from '@/shared/components/DrawerMenuButton';
import { useAuthStore } from '@/features/auth/stores/authStore';
import { authService } from '@/features/auth/services/authService';
import { useThemeStore } from '@/features/theme/stores/themeStore';
import type { ThemeMode } from '@/features/theme/stores/themeStore';
import { getDisplayImageUrl } from '@/shared/utils/imageUrl';
import { useColors } from '@/shared/theme';

const ROLE_LABELS: Record<string, string> = {
  ADMIN: 'Administrador',
  SELLER: 'Vendedor',
  BUYER: 'Comprador',
};

const THEME_OPTIONS: { value: ThemeMode; label: string; Icon: typeof Sun }[] = [
  { value: 'light', label: 'Claro', Icon: Sun },
  { value: 'dark', label: 'Escuro', Icon: Moon },
  { value: 'system', label: 'Sistema', Icon: Smartphone },
];

type ProfileScreenProps = {
  inTabLayout?: boolean;
};

export function ProfileScreen({ inTabLayout }: ProfileScreenProps) {
  const router = useRouter();
  const colors = useColors();
  const mode = useThemeStore((s) => s.mode);
  const setMode = useThemeStore((s) => s.setMode);
  const user = useAuthStore((s) => s.user);
  const setUser = useAuthStore((s) => s.setUser);
  const logout = useAuthStore((s) => s.logout);
  const [refreshing, setRefreshing] = useState(false);

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      const { data } = await authService.me();
      if (data?.data) setUser(data.data);
    } finally {
      setRefreshing(false);
    }
  }, [setUser]);

  const handleLogout = useCallback(() => {
    logout();
    router.replace('/(auth)/login');
  }, [logout, router]);

  const initials = user?.name
    ?.split(' ')
    .map((n) => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase() ?? '?';

  return (
    <SafeAreaView className="flex-1 bg-background-0">
      <Animated.View entering={FadeInDown.duration(400).springify().damping(18)}>
        <HStack className="items-center px-4 py-4 border-b border-outline-100">
          {inTabLayout ? (
            <DrawerMenuButton />
          ) : (
            <Pressable onPress={() => router.back()} className="p-2 mr-2">
              <ArrowLeft size={24} color={colors.text.secondary} strokeWidth={2} />
            </Pressable>
          )}
          <Text size="md" className="text-typography-950 font-semibold flex-1">
            Meu perfil
          </Text>
          <ThemeToggleButton />
        </HStack>
      </Animated.View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ padding: 24, paddingBottom: 132 }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={colors.accent}
          />
        }
      >
        <Animated.View
          entering={FadeInUp.duration(400).delay(100).springify().damping(18)}
        >
          <VStack space="xl">
            {/* Avatar */}
            <Box className="items-center">
              <Box
                className="w-24 h-24 rounded-full overflow-hidden items-center justify-center"
                style={{ backgroundColor: user?.avatarUrl ? 'transparent' : colors.accent }}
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
              <Heading size="xl" className="text-typography-950 mt-4">
                {user?.name ?? 'Usuário'}
              </Heading>
              <Text size="sm" className="text-typography-500 mt-1">
                {user?.role && ROLE_LABELS[user.role]}
              </Text>
            </Box>

            {/* Editar perfil */}
            <Pressable
              onPress={() => router.push('/profile/edit')}
              className="py-3 rounded-xl items-center flex-row justify-center"
              style={{ backgroundColor: colors.accent }}
            >
              <Pencil size={18} color={colors.white} strokeWidth={2} />
              <Text size="md" className="text-white font-bold ml-2">
                Editar perfil
              </Text>
            </Pressable>

            {/* Tema */}
            <VStack space="xs">
              <Text size="sm" className="text-typography-500 ml-1">
                Aparência
              </Text>
              <HStack space="sm" className="flex-wrap">
                {THEME_OPTIONS.map(({ value, label, Icon }) => (
                  <Pressable
                    key={value}
                    onPress={() => setMode(value)}
                    className="flex-1 min-w-[100px] py-3 rounded-xl items-center justify-center border"
                    style={{
                      borderColor: mode === value ? colors.accent : colors.background.tertiary,
                      backgroundColor: mode === value ? colors.accentMuted : 'transparent',
                    }}
                  >
                    <Icon
                      size={20}
                      color={mode === value ? colors.accent : colors.text.secondary}
                      strokeWidth={2}
                    />
                    <Text
                      size="sm"
                      className="font-semibold mt-1"
                      style={{ color: mode === value ? colors.accent : colors.text.secondary }}
                    >
                      {label}
                    </Text>
                  </Pressable>
                ))}
              </HStack>
            </VStack>

            {/* Info */}
            <VStack space="md">
              <HStack
                space="sm"
                className="items-center p-4 rounded-xl bg-background-50 border border-outline-100"
              >
                <Box
                  className="w-10 h-10 rounded-full items-center justify-center"
                  style={{ backgroundColor: colors.accentMuted }}
                >
                  <Mail size={20} color={colors.accent} strokeWidth={2} />
                </Box>
                <VStack space="xs">
                  <Text size="xs" className="text-typography-500">
                    E-mail
                  </Text>
                  <Text size="md" className="text-typography-950">
                    {user?.email ?? '-'}
                  </Text>
                </VStack>
              </HStack>

              <HStack
                space="sm"
                className="items-center p-4 rounded-xl bg-background-50 border border-outline-100"
              >
                <Box
                  className="w-10 h-10 rounded-full items-center justify-center"
                  style={{ backgroundColor: colors.accentMuted }}
                >
                  <Phone size={20} color={colors.accent} strokeWidth={2} />
                </Box>
                <VStack space="xs">
                  <Text size="xs" className="text-typography-500">
                    Telefone
                  </Text>
                  <Text size="md" className="text-typography-950">
                    {user?.phone ?? 'Não informado'}
                  </Text>
                </VStack>
              </HStack>
            </VStack>

            {/* Logout */}
            <Pressable
              onPress={handleLogout}
              className="py-4 rounded-xl items-center flex-row justify-center border border-outline-200"
            >
              <LogOut size={20} color={colors.text.secondary} strokeWidth={2} />
              <Text size="md" className="text-typography-600 font-semibold ml-2">
                Sair da conta
              </Text>
            </Pressable>
          </VStack>
        </Animated.View>
      </ScrollView>
    </SafeAreaView>
  );
}
