import React, { useCallback } from 'react';
import { ScrollView, Image } from 'react-native';
import { useRouter } from 'expo-router';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import { Box } from '@/shared/components/ui/box';
import { Text } from '@/shared/components/ui/text';
import { Heading } from '@/shared/components/ui/heading';
import { VStack } from '@/shared/components/ui/vstack';
import { HStack } from '@/shared/components/ui/hstack';
import { Pressable } from '@/shared/components/ui/pressable';
import { SafeAreaView } from '@/shared/components/ui/safe-area-view';
import { ArrowLeft, Mail, Phone, LogOut, Pencil } from 'lucide-react-native';
import { useAuthStore } from '@/features/auth/stores/authStore';
import { getDisplayImageUrl } from '@/shared/utils/imageUrl';

const ROLE_LABELS: Record<string, string> = {
  ADMIN: 'Administrador',
  SELLER: 'Vendedor',
  BUYER: 'Comprador',
};

export function ProfileScreen() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);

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
          <Pressable onPress={() => router.back()} className="p-2 mr-2">
            <ArrowLeft size={24} color="#A3A3A3" strokeWidth={2} />
          </Pressable>
          <Text size="md" className="text-typography-950 font-semibold">
            Meu perfil
          </Text>
        </HStack>
      </Animated.View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ padding: 24, paddingBottom: 32 }}
      >
        <Animated.View
          entering={FadeInUp.duration(400).delay(100).springify().damping(18)}
        >
          <VStack space="xl">
            {/* Avatar */}
            <Box className="items-center">
              <Box
                className="w-24 h-24 rounded-full overflow-hidden items-center justify-center"
                style={{ backgroundColor: user?.avatarUrl ? 'transparent' : '#0DA6F2' }}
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
              style={{ backgroundColor: '#0DA6F2' }}
            >
              <Pencil size={18} color="#fff" strokeWidth={2} />
              <Text size="md" className="text-white font-bold ml-2">
                Editar perfil
              </Text>
            </Pressable>

            {/* Info */}
            <VStack space="md">
              <HStack
                space="sm"
                className="items-center p-4 rounded-xl bg-background-50 border border-outline-100"
              >
                <Box
                  className="w-10 h-10 rounded-full items-center justify-center"
                  style={{ backgroundColor: 'rgba(13, 166, 242, 0.2)' }}
                >
                  <Mail size={20} color="#0DA6F2" strokeWidth={2} />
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
                  style={{ backgroundColor: 'rgba(13, 166, 242, 0.2)' }}
                >
                  <Phone size={20} color="#0DA6F2" strokeWidth={2} />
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
              <LogOut size={20} color="#A3A3A3" strokeWidth={2} />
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
