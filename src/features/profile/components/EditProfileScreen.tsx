import React, { useEffect, useState } from 'react';
import {
  ScrollView,
  View,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Box } from '@/shared/components/ui/box';
import { Text } from '@/shared/components/ui/text';
import { HStack } from '@/shared/components/ui/hstack';
import { Pressable } from '@/shared/components/ui/pressable';
import { Input, InputField, InputSlot } from '@/shared/components/ui/input';
import { SafeAreaView } from '@/shared/components/ui/safe-area-view';
import { EditProfileHeader } from './EditProfileHeader';
import { useAuthStore } from '@/features/auth/stores/authStore';
import { authService } from '@/features/auth/services/authService';
import { ImageUpload } from '@/shared/components/ui/image-upload';
import { useColors } from '@/shared/theme';
import { User, Mail, Phone, Camera, ImageIcon } from 'lucide-react-native';
import { Spinner } from '@/shared/components/ui/spinner';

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

function FormField({
  label,
  children,
  colors,
}: {
  label: string;
  children: React.ReactNode;
  colors: ReturnType<typeof useColors>;
}) {
  return (
    <View style={styles.field}>
      <Text size="xs" className="font-medium mb-2" style={{ color: colors.text.muted }}>
        {label}
      </Text>
      {children}
    </View>
  );
}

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

  const cardStyle = {
    backgroundColor: colors.background.secondary,
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: colors.background.tertiary,
  };

  const inputStyle = {
    backgroundColor: colors.background.tertiary,
    borderRadius: 14,
    borderWidth: 0,
  };

  return (
    <SafeAreaView className="flex-1 bg-background-0">
      <EditProfileHeader />

      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 60 }}
          keyboardShouldPersistTaps="handled"
        >
          {/* Foto */}
          <SectionHeader
            icon={ImageIcon}
            first
            title="Foto do perfil"
            subtitle="Toque para alterar"
            colors={colors}
          />
          <Box style={cardStyle}>
            <Box className="items-center">
              <Box className="relative">
                <ImageUpload
                  value={form.avatarUrl}
                  onChange={update('avatarUrl')}
                  placeholder="Foto do perfil"
                  size="lg"
                  shape="circle"
                />
                <Box
                  pointerEvents="none"
                  className="absolute bottom-0 right-0 w-11 h-11 rounded-full items-center justify-center"
                  style={{
                    backgroundColor: colors.accent,
                    borderWidth: 3,
                    borderColor: colors.background.primary,
                  }}
                >
                  <Camera size={20} color={colors.white} strokeWidth={2} />
                </Box>
              </Box>
            </Box>
          </Box>

          {/* Informações pessoais */}
          <SectionHeader
            icon={User}
            title="Informações pessoais"
            subtitle="Nome, e-mail e telefone"
            colors={colors}
          />
          <Box style={cardStyle}>
            <FormField label="Nome" colors={colors}>
              <Input size="lg" variant="outline" className="rounded-2xl h-12 border-0" style={inputStyle}>
                <InputSlot className="pl-4">
                  <User size={20} color={colors.accent} strokeWidth={2} />
                </InputSlot>
                <InputField
                  placeholder="Seu nome"
                  value={form.name}
                  onChangeText={update('name')}
                  placeholderTextColor={colors.text.placeholder}
                />
              </Input>
            </FormField>

            <FormField label="E-mail" colors={colors}>
              <Input size="lg" variant="outline" className="rounded-2xl h-12 border-0" style={inputStyle}>
                <InputSlot className="pl-4">
                  <Mail size={20} color={colors.accent} strokeWidth={2} />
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
            </FormField>

            <FormField label="Telefone" colors={colors}>
              <Input size="lg" variant="outline" className="rounded-2xl h-12 border-0" style={inputStyle}>
                <InputSlot className="pl-4">
                  <Phone size={20} color={colors.accent} strokeWidth={2} />
                </InputSlot>
                <InputField
                  placeholder="(11) 99999-9999"
                  value={form.phone}
                  onChangeText={update('phone')}
                  keyboardType="phone-pad"
                  placeholderTextColor={colors.text.placeholder}
                />
              </Input>
            </FormField>
          </Box>

          {error && (
            <Box
              className="mt-4 px-5 py-4 rounded-2xl"
              style={{
                backgroundColor: 'rgba(239, 68, 68, 0.08)',
                borderWidth: 1,
                borderColor: 'rgba(239, 68, 68, 0.2)',
              }}
            >
              <Text size="sm" className="text-error-500 text-center">{error}</Text>
            </Box>
          )}

          <Pressable
            onPress={handleSubmit}
            disabled={!isValid || isLoading}
            style={[
              styles.cta,
              {
                backgroundColor: isValid ? colors.accent : colors.background.tertiary,
                borderWidth: 1,
                borderColor: isValid ? colors.accent : colors.background.tertiary,
              },
            ]}
          >
            {isLoading ? (
              <HStack space="sm" className="items-center">
                <Spinner size="small" color={colors.white} />
                <Text size="md" className="font-bold text-white">Salvando...</Text>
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
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  sectionHeader: {
    marginBottom: 16,
  },
  field: {
    marginBottom: 20,
  },
  cta: {
    marginTop: 32,
    paddingVertical: 18,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
