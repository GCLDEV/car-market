import React, { useEffect, useState } from 'react';
import { ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import { Box } from '@/shared/components/ui/box';
import { Text } from '@/shared/components/ui/text';
import { VStack } from '@/shared/components/ui/vstack';
import { HStack } from '@/shared/components/ui/hstack';
import { Pressable } from '@/shared/components/ui/pressable';
import { Input, InputField } from '@/shared/components/ui/input';
import { SafeAreaView } from '@/shared/components/ui/safe-area-view';
import { ArrowLeft } from 'lucide-react-native';
import { useAuthStore } from '@/features/auth/stores/authStore';
import { authService } from '@/features/auth/services/authService';

export function EditProfileScreen() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const setUser = useAuthStore((s) => s.setUser);
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    avatarUrl: '',
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setForm({
      name: user?.name ?? '',
      email: user?.email ?? '',
      phone: user?.phone ?? '',
      avatarUrl: user?.avatarUrl ?? '',
    });
  }, [user]);

  const handleSubmit = async () => {
    if (!user?.id || !form.name.trim() || !form.email.trim()) return;
    setIsLoading(true);
    setError(null);
    try {
      const { data } = await authService.updateProfile(user.id, {
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim() || undefined,
        avatarUrl: form.avatarUrl.trim() || undefined,
      });
      if (data?.data) {
        setUser(data.data);
      }
      router.back();
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string | string[] } } })?.response?.data?.message;
      setError(Array.isArray(msg) ? msg.join('; ') : msg ?? 'Erro ao salvar');
    } finally {
      setIsLoading(false);
    }
  };

  const update = (key: keyof typeof form) => (value: string) =>
    setForm((p) => ({ ...p, [key]: value }));

  const isValid = form.name.trim() && form.email.trim();

  return (
    <SafeAreaView className="flex-1 bg-background-0">
      <Animated.View entering={FadeInDown.duration(400).springify().damping(18)}>
        <HStack className="items-center px-4 py-4 border-b border-outline-100">
          <Pressable onPress={() => router.back()} className="p-2 mr-2">
            <ArrowLeft size={24} color="#A3A3A3" strokeWidth={2} />
          </Pressable>
          <Text size="md" className="text-typography-950 font-semibold">
            Editar perfil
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
          <VStack space="md">
            <VStack space="xs">
              <Text size="sm" className="text-typography-500 ml-1">
                Nome
              </Text>
              <Input size="lg" variant="outline" className="rounded-xl">
                <InputField
                  placeholder="Seu nome"
                  value={form.name}
                  onChangeText={update('name')}
                  placeholderTextColor="#525252"
                />
              </Input>
            </VStack>

            <VStack space="xs">
              <Text size="sm" className="text-typography-500 ml-1">
                E-mail
              </Text>
              <Input size="lg" variant="outline" className="rounded-xl">
                <InputField
                  placeholder="seu@email.com"
                  value={form.email}
                  onChangeText={update('email')}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  placeholderTextColor="#525252"
                />
              </Input>
            </VStack>

            <VStack space="xs">
              <Text size="sm" className="text-typography-500 ml-1">
                Telefone
              </Text>
              <Input size="lg" variant="outline" className="rounded-xl">
                <InputField
                  placeholder="(11) 99999-9999"
                  value={form.phone}
                  onChangeText={update('phone')}
                  keyboardType="phone-pad"
                  placeholderTextColor="#525252"
                />
              </Input>
            </VStack>

            <VStack space="xs">
              <Text size="sm" className="text-typography-500 ml-1">
                URL do avatar
              </Text>
              <Input size="lg" variant="outline" className="rounded-xl">
                <InputField
                  placeholder="https://exemplo.com/foto.jpg"
                  value={form.avatarUrl}
                  onChangeText={update('avatarUrl')}
                  keyboardType="url"
                  autoCapitalize="none"
                  placeholderTextColor="#525252"
                />
              </Input>
            </VStack>

            {error && (
              <Text size="sm" className="text-error-500 text-center">
                {error}
              </Text>
            )}

            <Pressable
              onPress={handleSubmit}
              disabled={!isValid || isLoading}
              className="py-4 rounded-xl items-center mt-4"
              style={{
                backgroundColor: isValid ? '#0DA6F2' : '#27272a',
              }}
            >
              <Text
                size="md"
                className="font-bold"
                style={{ color: isValid ? '#fff' : '#525252' }}
              >
                {isLoading ? 'Salvando...' : 'Salvar alterações'}
              </Text>
            </Pressable>
          </VStack>
        </Animated.View>
      </ScrollView>
    </SafeAreaView>
  );
}
