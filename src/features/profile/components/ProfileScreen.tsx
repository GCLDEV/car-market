import React, { useCallback, useState } from 'react';
import { ScrollView, Image, RefreshControl, View } from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { Box } from '@/shared/components/ui/box';
import { Text } from '@/shared/components/ui/text';
import { VStack } from '@/shared/components/ui/vstack';
import { HStack } from '@/shared/components/ui/hstack';
import { Pressable } from '@/shared/components/ui/pressable';
import { SafeAreaView } from '@/shared/components/ui/safe-area-view';
import {
  ArrowLeft,
  Mail,
  Phone,
  LogOut,
  Pencil,
  Sun,
  Moon,
  Smartphone,
  ChevronRight,
} from 'lucide-react-native';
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
      {/* Header */}
      <Animated.View entering={FadeIn.duration(300)}>
        <HStack
          className="items-center px-4 py-4"
          style={{ borderBottomWidth: 1, borderColor: colors.background.tertiary }}
        >
          {inTabLayout ? (
            <DrawerMenuButton />
          ) : (
            <Pressable onPress={() => router.back()} className="p-2 -ml-2">
              <ArrowLeft size={24} color={colors.text.secondary} strokeWidth={2} />
            </Pressable>
          )}
          <Text size="md" className="text-typography-950 font-bold flex-1 text-center">
            Meu perfil
          </Text>
          <ThemeToggleButton />
        </HStack>
      </Animated.View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 132 }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={colors.accent}
          />
        }
      >
        {/* Banner hero com gradiente */}
        <Box style={{ height: 140 }}>
          <LinearGradient
            colors={[colors.accent, '#0a8cd4', '#0873a8']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={{ flex: 1, width: '100%' }}
          />
        </Box>

        {/* Avatar sobreposto */}
        <Animated.View
          entering={FadeInDown.duration(400).springify().damping(18)}
          style={{ marginTop: -60, alignItems: 'center', marginBottom: 8 }}
        >
          <Box
            className="w-28 h-28 rounded-full overflow-hidden items-center justify-center"
            style={{
              backgroundColor: user?.avatarUrl ? 'transparent' : colors.accent,
              borderWidth: 4,
              borderColor: colors.background.primary,
              shadowColor: colors.black,
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.2,
              shadowRadius: 12,
              elevation: 8,
            }}
          >
            {user?.avatarUrl ? (
              <Image
                source={{ uri: getDisplayImageUrl(user.avatarUrl) ?? user.avatarUrl }}
                className="w-full h-full"
                resizeMode="cover"
              />
            ) : (
              <Text size="4xl" className="text-white font-bold">
                {initials}
              </Text>
            )}
          </Box>
          <Text size="xl" className="text-typography-950 font-bold mt-3">
            {user?.name ?? 'Usuário'}
          </Text>
          <Text size="sm" className="text-typography-500 mt-1">
            {user?.role && ROLE_LABELS[user.role]}
          </Text>
        </Animated.View>

        {/* Card único de configurações */}
        <Animated.View
          entering={FadeInDown.duration(400).delay(100).springify().damping(18)}
          style={{ marginHorizontal: 16 }}
        >
          <Box
            className="rounded-3xl overflow-hidden"
            style={{
              backgroundColor: colors.background.secondary,
              borderWidth: 1,
              borderColor: colors.background.tertiary,
            }}
          >
            {/* Editar perfil */}
            <Pressable
              onPress={() => router.push('/profile/edit')}
              className="flex-row items-center justify-between px-4 py-4"
              style={{ borderBottomWidth: 1, borderBottomColor: colors.background.tertiary }}
            >
              <HStack space="sm" className="items-center">
                <Box
                  className="w-10 h-10 rounded-xl items-center justify-center"
                  style={{ backgroundColor: colors.accentMuted }}
                >
                  <Pencil size={20} color={colors.accent} strokeWidth={2} />
                </Box>
                <Text size="md" className="text-typography-950 font-semibold">
                  Editar perfil
                </Text>
              </HStack>
              <ChevronRight size={22} color={colors.text.secondary} strokeWidth={2} />
            </Pressable>

            {/* E-mail */}
            <View
              className="flex-row items-center justify-between px-4 py-4"
              style={{ borderBottomWidth: 1, borderBottomColor: colors.background.tertiary }}
            >
              <HStack space="sm" className="items-center flex-1">
                <Box
                  className="w-10 h-10 rounded-xl items-center justify-center"
                  style={{ backgroundColor: colors.accentMuted }}
                >
                  <Mail size={20} color={colors.accent} strokeWidth={2} />
                </Box>
                <VStack>
                  <Text size="xs" className="text-typography-500">
                    E-mail
                  </Text>
                  <Text size="md" className="text-typography-950" numberOfLines={1}>
                    {user?.email ?? '-'}
                  </Text>
                </VStack>
              </HStack>
            </View>

            {/* Telefone */}
            <View
              className="flex-row items-center justify-between px-4 py-4"
              style={{ borderBottomWidth: 1, borderBottomColor: colors.background.tertiary }}
            >
              <HStack space="sm" className="items-center flex-1">
                <Box
                  className="w-10 h-10 rounded-xl items-center justify-center"
                  style={{ backgroundColor: colors.accentMuted }}
                >
                  <Phone size={20} color={colors.accent} strokeWidth={2} />
                </Box>
                <VStack>
                  <Text size="xs" className="text-typography-500">
                    Telefone
                  </Text>
                  <Text size="md" className="text-typography-950">
                    {user?.phone ?? 'Não informado'}
                  </Text>
                </VStack>
              </HStack>
            </View>

            {/* Tema */}
            <View className="px-4 py-4">
              <HStack space="sm" className="items-center mb-3">
                <Box
                  className="w-10 h-10 rounded-xl items-center justify-center"
                  style={{ backgroundColor: colors.accentMuted }}
                >
                  <Sun size={20} color={colors.accent} strokeWidth={2} />
                </Box>
                <Text size="md" className="text-typography-950 font-semibold">
                  Aparência
                </Text>
              </HStack>
              <HStack space="sm" className="flex-wrap">
                {THEME_OPTIONS.map(({ value, label, Icon }) => (
                  <Pressable
                    key={value}
                    onPress={() => setMode(value)}
                    className="flex-1 min-w-[90px] py-2.5 rounded-xl items-center"
                    style={{
                      backgroundColor: mode === value ? colors.accent : colors.background.tertiary,
                    }}
                  >
                    <Icon
                      size={18}
                      color={mode === value ? colors.white : colors.text.secondary}
                      strokeWidth={2}
                    />
                    <Text
                      size="xs"
                      className="font-semibold mt-1"
                      style={{ color: mode === value ? colors.white : colors.text.secondary }}
                    >
                      {label}
                    </Text>
                  </Pressable>
                ))}
              </HStack>
            </View>
          </Box>

          {/* Logout - destaque */}
          <Pressable
            onPress={handleLogout}
            className="flex-row items-center justify-center py-4 rounded-2xl mt-4"
            style={{
              backgroundColor: 'rgba(239, 68, 68, 0.1)',
              borderWidth: 1,
              borderColor: 'rgba(239, 68, 68, 0.3)',
            }}
          >
            <LogOut size={20} color={colors.error} strokeWidth={2} />
            <Text size="md" className="text-error-500 font-semibold ml-2">
              Sair da conta
            </Text>
          </Pressable>
        </Animated.View>
      </ScrollView>
    </SafeAreaView>
  );
}
