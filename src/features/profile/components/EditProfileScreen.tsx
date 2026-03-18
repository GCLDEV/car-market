import React, { useEffect, useState } from 'react';
import { ScrollView, View, KeyboardAvoidingView, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import { Box } from '@/shared/components/ui/box';
import { Text } from '@/shared/components/ui/text';
import { VStack } from '@/shared/components/ui/vstack';
import { HStack } from '@/shared/components/ui/hstack';
import { Pressable } from '@/shared/components/ui/pressable';
import { Input, InputField, InputSlot } from '@/shared/components/ui/input';
import { SafeAreaView } from '@/shared/components/ui/safe-area-view';
import { StackScreenHeader } from '@/shared/components/StackScreenHeader';
import { useAuthStore } from '@/features/auth/stores/authStore';
import { authService } from '@/features/auth/services/authService';
import { ImageUpload } from '@/shared/components/ui/image-upload';
import { useColors } from '@/shared/theme';
import { User, Mail, Phone } from 'lucide-react-native';
import { Spinner } from '@/shared/components/ui/spinner';

export function EditProfileScreen() {
  const router = useRouter();
  const colors = useColors();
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
        <StackScreenHeader title="Editar perfil" />
      </Animated.View>

      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 40 }}
          keyboardShouldPersistTaps="handled"
        >
          {/* Hero com avatar */}
          <Box style={{ height: 120 }}>
            <LinearGradient
              colors={[colors.accent, '#0a8cd4', '#0873a8']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={{ flex: 1, width: '100%' }}
            />
          </Box>

          <Animated.View
            entering={FadeInDown.duration(400).delay(50).springify().damping(18)}
            style={{ marginTop: -56, alignItems: 'center', marginBottom: 24 }}
          >
            <ImageUpload
              value={form.avatarUrl}
              onChange={update('avatarUrl')}
              placeholder="Foto do perfil"
              size="lg"
              shape="circle"
            />
          </Animated.View>

          {/* Card do formulário */}
          <Animated.View
            entering={FadeInUp.duration(400).delay(100).springify().damping(18)}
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
              {/* Nome */}
              <View
                className="px-4 py-3"
                style={{ borderBottomWidth: 1, borderBottomColor: colors.background.tertiary }}
              >
                <Text size="xs" className="text-typography-500 mb-2">
                  Nome
                </Text>
                <Input size="lg" variant="outline" className="rounded-xl border-0 bg-background-tertiary">
                  <InputSlot className="pl-3">
                    <User size={20} color={colors.text.secondary} strokeWidth={2} />
                  </InputSlot>
                  <InputField
                    placeholder="Seu nome"
                    value={form.name}
                    onChangeText={update('name')}
                    placeholderTextColor={colors.text.placeholder}
                  />
                </Input>
              </View>

              {/* E-mail */}
              <View
                className="px-4 py-3"
                style={{ borderBottomWidth: 1, borderBottomColor: colors.background.tertiary }}
              >
                <Text size="xs" className="text-typography-500 mb-2">
                  E-mail
                </Text>
                <Input size="lg" variant="outline" className="rounded-xl border-0 bg-background-tertiary">
                  <InputSlot className="pl-3">
                    <Mail size={20} color={colors.text.secondary} strokeWidth={2} />
                  </InputSlot>
                  <InputField
                    placeholder="seu@email.com"
                    value={form.email}
                    onChangeText={update('email')}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    placeholderTextColor={colors.text.placeholder}
                  />
                </Input>
              </View>

              {/* Telefone */}
              <View className="px-4 py-3">
                <Text size="xs" className="text-typography-500 mb-2">
                  Telefone
                </Text>
                <Input size="lg" variant="outline" className="rounded-xl border-0 bg-background-tertiary">
                  <InputSlot className="pl-3">
                    <Phone size={20} color={colors.text.secondary} strokeWidth={2} />
                  </InputSlot>
                  <InputField
                    placeholder="(11) 99999-9999"
                    value={form.phone}
                    onChangeText={update('phone')}
                    keyboardType="phone-pad"
                    placeholderTextColor={colors.text.placeholder}
                  />
                </Input>
              </View>
            </Box>

            {error && (
              <Box className="mt-4 px-4 py-3 rounded-xl" style={{ backgroundColor: 'rgba(239, 68, 68, 0.1)' }}>
                <Text size="sm" className="text-error-500 text-center">
                  {error}
                </Text>
              </Box>
            )}

            <Pressable
              onPress={handleSubmit}
              disabled={!isValid || isLoading}
              className="mt-6 py-4 rounded-2xl items-center justify-center overflow-hidden"
              style={{
                backgroundColor: isValid ? colors.accent : colors.background.tertiary,
              }}
            >
              {isLoading ? (
                <HStack space="sm" className="items-center">
                  <Spinner size="small" color={colors.white} />
                  <Text size="md" className="font-bold text-white">
                    Salvando...
                  </Text>
                </HStack>
              ) : (
                <Text
                  size="md"
                  className="font-bold"
                  style={{ color: isValid ? colors.white : colors.text.placeholder }}
                >
                  Salvar alterações
                </Text>
              )}
            </Pressable>
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
