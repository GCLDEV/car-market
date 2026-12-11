import React, { useCallback, useState } from 'react';
import { ScrollView, RefreshControl, View, Image, Platform, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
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
  User,
  Palette,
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

function SectionHeader({
  icon: Icon,
  title,
  subtitle,
  colors,
  first,
}: {
  icon: React.ElementType;
  title: string;
  subtitle?: string;
  colors: ReturnType<typeof useColors>;
  first?: boolean;
}) {
  return (
    <View style={[styles.sectionHeader, { marginTop: first ? 24 : 28 }]}>
      <HStack className="items-center" space="sm">
        <Box
          className="w-10 h-10 rounded-2xl items-center justify-center"
          style={{ backgroundColor: colors.accentMuted }}
        >
          <Icon size={20} color={colors.accent} strokeWidth={2} />
        </Box>
        <Box>
          <Text size="lg" className="font-bold" style={{ color: colors.text.primary }}>
            {title}
          </Text>
          {subtitle && (
            <Text size="xs" className="text-typography-500 mt-0.5">
              {subtitle}
            </Text>
          )}
        </Box>
      </HStack>
    </View>
  );
}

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

  const cardStyle = {
    backgroundColor: colors.background.secondary,
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: colors.background.tertiary,
  };

  const initials =
    user?.name
      ?.split(' ')
      .map((n) => n[0])
      .slice(0, 2)
      .join('')
      .toUpperCase() ?? '?';

  return (
    <SafeAreaView className="flex-1 bg-background-0">
      {inTabLayout ? <ProfileHeader /> : <StackScreenHeader title="Meu perfil" />}

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 140 }}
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
          <View style={[styles.compactProfile, cardStyle]}>
            <Box
              className="w-16 h-16 rounded-2xl overflow-hidden items-center justify-center"
              style={{ backgroundColor: colors.accentMuted }}
            >
              {user.avatarUrl ? (
                <Image
                  source={{ uri: getDisplayImageUrl(user.avatarUrl) ?? user.avatarUrl }}
                  style={{ width: 64, height: 64 }}
                  resizeMode="cover"
                />
              ) : (
                <Text size="2xl" className="font-bold" style={{ color: colors.accent }}>
                  {initials}
                </Text>
              )}
            </Box>
            <VStack space="xs" className="flex-1 ml-4">
              <Text size="lg" className="font-bold" style={{ color: colors.text.primary }}>
                {user.name ?? 'Usuário'}
              </Text>
              <Text size="sm" className="text-typography-500">
                {user.email}
              </Text>
            </VStack>
            <Pressable
              onPress={() => router.push('/profile/edit')}
              className="p-2 rounded-xl"
              style={{ backgroundColor: colors.accentMuted }}
            >
              <Pencil size={20} color={colors.accent} strokeWidth={2} />
            </Pressable>
          </View>
        )}

        {/* Seção: Conta */}
        <SectionHeader
          icon={User}
          title="Minha conta"
          subtitle="Informações e edição do perfil"
          colors={colors}
          first
        />
        <Box style={cardStyle}>
          <Pressable onPress={() => router.push('/profile/edit')} style={styles.menuRow}>
            <HStack space="md" className="items-center flex-1">
              <Box
                className="w-12 h-12 rounded-2xl items-center justify-center"
                style={{ backgroundColor: colors.accentMuted }}
              >
                <Pencil size={22} color={colors.accent} strokeWidth={2} />
              </Box>
              <VStack space="xs">
                <Text size="md" className="font-bold" style={{ color: colors.text.primary }}>
                  Editar perfil
                </Text>
                <Text size="xs" className="text-typography-500">
                  Nome, e-mail, telefone e foto
                </Text>
              </VStack>
            </HStack>
            <ChevronRight size={22} color={colors.text.secondary} strokeWidth={2} />
          </Pressable>

          <View
            style={[
              styles.menuRow,
              {
                borderTopWidth: 1,
                borderTopColor: colors.background.tertiary,
              },
            ]}
          >
            <Box
              className="w-12 h-12 rounded-2xl items-center justify-center"
              style={{ backgroundColor: colors.accentMuted }}
            >
              <Mail size={20} color={colors.accent} strokeWidth={2} />
            </Box>
            <VStack className="flex-1 min-w-0 ml-4" space="xs">
              <Text size="xs" className="text-typography-500">
                E-mail
              </Text>
              <Text
                size="md"
                className="font-medium"
                numberOfLines={1}
                style={{ color: colors.text.primary }}
              >
                {user?.email ?? '-'}
              </Text>
            </VStack>
          </View>

          <View
            style={[
              styles.menuRow,
              {
                borderTopWidth: 1,
                borderTopColor: colors.background.tertiary,
              },
            ]}
          >
            <Box
              className="w-12 h-12 rounded-2xl items-center justify-center"
              style={{ backgroundColor: colors.accentMuted }}
            >
              <Phone size={20} color={colors.accent} strokeWidth={2} />
            </Box>
            <VStack className="flex-1 min-w-0 ml-4" space="xs">
              <Text size="xs" className="text-typography-500">
                Telefone
              </Text>
              <Text size="md" className="font-medium" style={{ color: colors.text.primary }}>
                {user?.phone ?? 'Não informado'}
              </Text>
            </VStack>
          </View>
        </Box>

        {/* Seção: Aparência */}
        <SectionHeader
          icon={Palette}
          title="Aparência"
          subtitle="Tema do aplicativo"
          colors={colors}
        />
        <Box style={cardStyle}>
          <View style={{ flexDirection: 'row', gap: 10 }}>
            {THEME_OPTIONS.map(({ value, label, Icon }) => (
              <Pressable
                key={value}
                onPress={() => setMode(value)}
                style={[
                  styles.themeOption,
                  {
                    backgroundColor: mode === value ? colors.accent : colors.background.tertiary,
                  },
                ]}
              >
                <Icon
                  size={22}
                  color={mode === value ? colors.white : colors.text.secondary}
                  strokeWidth={2}
                />
                <Text
                  size="sm"
                  className="font-semibold mt-2"
                  style={{ color: mode === value ? colors.white : colors.text.secondary }}
                >
                  {label}
                </Text>
              </Pressable>
            ))}
          </View>
        </Box>

        {/* Logout */}
        <Pressable
          testID="logout-button"
          onPress={handleLogout}
          style={[
            styles.logoutButton,
            {
              backgroundColor: 'rgba(239, 68, 68, 0.08)',
              borderColor: 'rgba(239, 68, 68, 0.2)',
            },
          ]}
        >
          <LogOut size={22} color={colors.error} strokeWidth={2} />
          <Text size="md" className="font-bold ml-3" style={{ color: colors.error }}>
            Sair da conta
          </Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  sectionHeader: {
    marginBottom: 16,
  },
  compactProfile: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 8,
    padding: 16,
    borderRadius: 20,
    backgroundColor: 'transparent',
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
  },
  themeOption: {
    flex: 1,
    paddingVertical: 20,
    paddingHorizontal: 12,
    borderRadius: 16,
    alignItems: 'center',
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 18,
    marginTop: 24,
    borderRadius: 20,
    borderWidth: 1,
  },
});
