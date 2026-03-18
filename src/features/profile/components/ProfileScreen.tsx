import React, { useCallback, useState } from 'react';
import { ScrollView, RefreshControl, View, Image } from 'react-native';
import { useRouter } from 'expo-router';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import { Box } from '@/shared/components/ui/box';
import { Text } from '@/shared/components/ui/text';
import { HStack } from '@/shared/components/ui/hstack';
import { VStack } from '@/shared/components/ui/vstack';
import { Pressable } from '@/shared/components/ui/pressable';
import { SafeAreaView } from '@/shared/components/ui/safe-area-view';
import {
  Mail,
  Phone,
  LogOut,
  Pencil,
  Sun,
  Moon,
  Smartphone,
  ChevronRight,
} from 'lucide-react-native';
import { StackScreenHeader } from '@/shared/components/StackScreenHeader';
import { ProfileHeader } from './ProfileHeader';
import { useAuthStore } from '@/features/auth/stores/authStore';
import { authService } from '@/features/auth/services/authService';
import { useThemeStore } from '@/features/theme/stores/themeStore';
import type { ThemeMode } from '@/features/theme/stores/themeStore';
import { useColors } from '@/shared/theme';
import { getDisplayImageUrl } from '@/shared/utils/imageUrl';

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

  return (
    <SafeAreaView className="flex-1 bg-background-0">
      <Animated.View entering={FadeInDown.duration(300).springify().damping(18)}>
        {inTabLayout ? (
          <ProfileHeader />
        ) : (
          <StackScreenHeader title="Meu perfil" />
        )}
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
        {/* Perfil compacto quando em stack */}
        {!inTabLayout && user && (
          <Animated.View
            entering={FadeInUp.duration(400).delay(50).springify().damping(18)}
            style={{ marginHorizontal: 16, marginBottom: 20 }}
          >
            <HStack
              space="md"
              className="items-center p-4 rounded-2xl"
              style={{
                backgroundColor: colors.background.secondary,
                borderWidth: 1,
                borderColor: colors.background.tertiary,
              }}
            >
              <Box
                className="w-14 h-14 rounded-full overflow-hidden items-center justify-center"
                style={{ backgroundColor: colors.accentMuted }}
              >
                {user.avatarUrl ? (
                  <Image
                    source={{ uri: getDisplayImageUrl(user.avatarUrl) ?? user.avatarUrl }}
                    className="w-full h-full"
                    resizeMode="cover"
                  />
                ) : (
                  <Text size="xl" className="text-typography-950 font-bold">
                    {user.name?.split(' ').map((n) => n[0]).slice(0, 2).join('').toUpperCase() ?? '?'}
                  </Text>
                )}
              </Box>
              <VStack space="2xs" className="flex-1">
                <Text size="md" className="text-typography-950 font-bold">
                  {user.name ?? 'Usuário'}
                </Text>
                <Text size="sm" className="text-typography-500">
                  {user.email}
                </Text>
              </VStack>
            </HStack>
          </Animated.View>
        )}

        <Animated.View
          entering={FadeInUp.duration(400).delay(inTabLayout ? 80 : 120).springify().damping(18)}
          style={{ marginHorizontal: 16, marginTop: inTabLayout ? 0 : 0 }}
        >
          {/* Card de configurações */}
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
              className="flex-row items-center justify-between px-5 py-4"
              style={{ borderBottomWidth: 1, borderBottomColor: colors.background.tertiary }}
            >
              <HStack space="md" className="items-center flex-1">
                <Box
                  className="w-11 h-11 rounded-2xl items-center justify-center"
                  style={{ backgroundColor: colors.accentMuted }}
                >
                  <Pencil size={22} color={colors.accent} strokeWidth={2} />
                </Box>
                <VStack space="2xs">
                  <Text size="md" className="text-typography-950 font-bold">
                    Editar perfil
                  </Text>
                  <Text size="xs" className="text-typography-500">
                    Nome, e-mail e foto
                  </Text>
                </VStack>
              </HStack>
              <ChevronRight size={22} color={colors.text.secondary} strokeWidth={2} />
            </Pressable>

            {/* E-mail */}
            <View
              className="flex-row items-center px-5 py-4"
              style={{ borderBottomWidth: 1, borderBottomColor: colors.background.tertiary }}
            >
              <Box
                className="w-11 h-11 rounded-2xl items-center justify-center mr-4"
                style={{ backgroundColor: colors.accentMuted }}
              >
                <Mail size={22} color={colors.accent} strokeWidth={2} />
              </Box>
              <VStack className="flex-1 min-w-0" space="2xs">
                <Text size="xs" className="text-typography-500">
                  E-mail
                </Text>
                <Text size="md" className="text-typography-950" numberOfLines={1}>
                  {user?.email ?? '-'}
                </Text>
              </VStack>
            </View>

            {/* Telefone */}
            <View
              className="flex-row items-center px-5 py-4"
              style={{ borderBottomWidth: 1, borderBottomColor: colors.background.tertiary }}
            >
              <Box
                className="w-11 h-11 rounded-2xl items-center justify-center mr-4"
                style={{ backgroundColor: colors.accentMuted }}
              >
                <Phone size={22} color={colors.accent} strokeWidth={2} />
              </Box>
              <VStack className="flex-1" space="2xs">
                <Text size="xs" className="text-typography-500">
                  Telefone
                </Text>
                <Text size="md" className="text-typography-950">
                  {user?.phone ?? 'Não informado'}
                </Text>
              </VStack>
            </View>

            {/* Tema */}
            <View className="px-5 py-4">
              <HStack space="md" className="items-center mb-4">
                <Box
                  className="w-11 h-11 rounded-2xl items-center justify-center"
                  style={{ backgroundColor: colors.accentMuted }}
                >
                  <Sun size={22} color={colors.accent} strokeWidth={2} />
                </Box>
                <Text size="md" className="text-typography-950 font-bold">
                  Aparência
                </Text>
              </HStack>
              <HStack space="sm" className="flex-wrap" style={{ gap: 10 }}>
                {THEME_OPTIONS.map(({ value, label, Icon }) => (
                  <Pressable
                    key={value}
                    onPress={() => setMode(value)}
                    className="flex-1 min-w-[95px] py-3 rounded-2xl items-center"
                    style={{
                      backgroundColor: mode === value ? colors.accent : colors.background.tertiary,
                      borderWidth: mode === value ? 0 : 1,
                      borderColor: colors.background.tertiary,
                    }}
                  >
                    <Icon
                      size={20}
                      color={mode === value ? colors.white : colors.text.secondary}
                      strokeWidth={2}
                    />
                    <Text
                      size="xs"
                      className="font-semibold mt-1.5"
                      style={{ color: mode === value ? colors.white : colors.text.secondary }}
                    >
                      {label}
                    </Text>
                  </Pressable>
                ))}
              </HStack>
            </View>
          </Box>

          {/* Logout */}
          <Pressable
            onPress={handleLogout}
            className="flex-row items-center justify-center py-4 rounded-2xl mt-4"
            style={{
              backgroundColor: 'rgba(239, 68, 68, 0.08)',
              borderWidth: 1,
              borderColor: 'rgba(239, 68, 68, 0.25)',
            }}
          >
            <LogOut size={22} color={colors.error} strokeWidth={2} />
            <Text size="md" className="text-error-500 font-bold ml-2">
              Sair da conta
            </Text>
          </Pressable>
        </Animated.View>
      </ScrollView>
    </SafeAreaView>
  );
}
