import React, { useState, useCallback } from 'react';
import {
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  TouchableWithoutFeedback,
} from 'react-native';
import Animated, {
  FadeInDown,
  FadeInLeft,
  FadeInRight,
  FadeOutLeft,
  FadeOutRight,
} from 'react-native-reanimated';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Box } from '@/shared/components/ui/box';
import { VStack } from '@/shared/components/ui/vstack';
import { HStack } from '@/shared/components/ui/hstack';
import { Text } from '@/shared/components/ui/text';
import { Heading } from '@/shared/components/ui/heading';
import { Input, InputField, InputSlot } from '@/shared/components/ui/input';
import { Button, ButtonText, ButtonSpinner } from '@/shared/components/ui/button';
import { Pressable } from '@/shared/components/ui/pressable';
import {
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  Phone,
  ArrowLeft,
  ArrowRight,
  CheckCircle,
} from 'lucide-react-native';
import { useRegister } from '../hooks/useRegister';
import { parseApiError } from '../hooks/useLogin';
import { maskPhone } from '@/shared/utils/masks';
import {
  registerSchema,
  stepFields,
  TOTAL_STEPS,
  type RegisterFormData,
} from '../schemas/registerSchema';
import { RegisterStepIndicator } from './RegisterStepIndicator';
import { colors as staticColors, useColors } from '@/shared/theme';

const STEP_META = [
  {
    title: 'Quem é você?',
    subtitle: 'Seu nome e e-mail para começar',
    icon: User,
    color: staticColors.onboarding.blue,
  },
  {
    title: 'Crie sua senha',
    subtitle: 'Proteja sua conta com uma senha forte',
    icon: Lock,
    color: staticColors.onboarding.orange,
  },
  {
    title: 'Quase lá!',
    subtitle: 'Adicione um telefone se quiser',
    icon: Phone,
    color: staticColors.onboarding.green,
  },
];

interface RegisterScreenProps {
  onSuccess: () => void;
  onGoToLogin: () => void;
}

export function RegisterScreen({ onSuccess, onGoToLogin }: RegisterScreenProps) {
  const colors = useColors();
  const [step, setStep] = useState(0);
  const [direction, setDirection] = useState<'forward' | 'back'>('forward');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [apiError, setApiError] = useState('');
  const registerMutation = useRegister();

  const {
    control,
    handleSubmit,
    trigger,
    formState: { errors },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: '', email: '', password: '', confirmPassword: '', phone: '' },
    mode: 'onBlur',
  });

  const goNext = useCallback(async () => {
    const fieldsToValidate = stepFields[step];
    const valid = await trigger(fieldsToValidate);
    if (!valid) return;

    Keyboard.dismiss();
    setDirection('forward');
    setStep((prev) => Math.min(prev + 1, TOTAL_STEPS - 1));
  }, [step, trigger]);

  const goBack = useCallback(() => {
    Keyboard.dismiss();
    setDirection('back');
    setStep((prev) => Math.max(prev - 1, 0));
  }, []);

  const onSubmit = useCallback(
    (data: RegisterFormData) => {
      Keyboard.dismiss();
      setApiError('');

      registerMutation.mutate(
        {
          name: data.name.trim(),
          email: data.email.trim().toLowerCase(),
          password: data.password,
          phone: data.phone?.trim() || undefined,
        },
        {
          onSuccess: () => onSuccess(),
          onError: (error) => setApiError(parseApiError(error)),
        },
      );
    },
    [registerMutation, onSuccess],
  );

  const meta = STEP_META[step];
  const StepIcon = meta.icon;
  const isLast = step === TOTAL_STEPS - 1;

  const entering = direction === 'forward'
    ? FadeInRight.duration(350).springify()
    : FadeInLeft.duration(350).springify();

  const exiting = direction === 'forward'
    ? FadeOutLeft.duration(250)
    : FadeOutRight.duration(250);

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
      <Box className="flex-1 bg-background-0">
        <RegisterStepIndicator currentStep={step} />

        {step > 0 && (
          <Pressable
            onPress={goBack}
            className="absolute top-14 left-4 z-10 p-3"
            accessibilityRole="button"
            accessibilityLabel="Voltar para a etapa anterior"
            testID="register-back"
          >
            <ArrowLeft size={22} color={colors.text.secondary} strokeWidth={2} />
          </Pressable>
        )}

        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={{ flex: 1 }}
        >
          <Box className="flex-1 justify-center px-8">
            <Animated.View key={`header-${step}`} entering={entering} exiting={exiting}>
              <VStack space="xs" className="items-center mb-10">
                <Box
                  className="items-center justify-center rounded-full mb-4"
                  style={{
                    width: 72,
                    height: 72,
                    backgroundColor: `${meta.color}1A`,
                  }}
                >
                  <StepIcon size={36} color={meta.color} strokeWidth={1.8} />
                </Box>
                <Heading size="2xl" className="text-typography-950 font-bold">
                  {meta.title}
                </Heading>
                <Text size="sm" className="text-typography-400">
                  {meta.subtitle}
                </Text>
              </VStack>
            </Animated.View>

            <Animated.View key={`form-${step}`} entering={entering} exiting={exiting}>
              <VStack space="lg">
                {step === 0 && (
                  <>
                    <FieldWrapper label="Nome completo" error={errors.name?.message}>
                      <Controller
                        control={control}
                        name="name"
                        render={({ field: { onChange, onBlur, value } }) => (
                          <Input
                            size="xl"
                            variant="outline"
                            isInvalid={!!errors.name}
                            className="bg-background-50 border-outline-100 rounded-xl h-14"
                          >
                            <InputSlot className="pl-4">
                              <User size={18} color={colors.text.muted} strokeWidth={1.8} />
                            </InputSlot>
                            <InputField
                              testID="register-name"
                              placeholder="João Silva"
                              value={value}
                              onChangeText={onChange}
                              onBlur={onBlur}
                              autoCapitalize="words"
                              className="text-typography-900 pl-3"
                              placeholderTextColor={colors.text.placeholder}
                            />
                          </Input>
                        )}
                      />
                    </FieldWrapper>

                    <FieldWrapper label="E-mail" error={errors.email?.message}>
                      <Controller
                        control={control}
                        name="email"
                        render={({ field: { onChange, onBlur, value } }) => (
                          <Input
                            size="xl"
                            variant="outline"
                            isInvalid={!!errors.email}
                            className="bg-background-50 border-outline-100 rounded-xl h-14"
                          >
                            <InputSlot className="pl-4">
                              <Mail size={18} color={colors.text.muted} strokeWidth={1.8} />
                            </InputSlot>
                            <InputField
                              testID="register-email"
                              placeholder="seu@email.com"
                              value={value}
                              onChangeText={onChange}
                              onBlur={onBlur}
                              keyboardType="email-address"
                              autoCapitalize="none"
                              autoCorrect={false}
                              className="text-typography-900 pl-3"
                              placeholderTextColor={colors.text.placeholder}
                            />
                          </Input>
                        )}
                      />
                    </FieldWrapper>
                  </>
                )}

                {step === 1 && (
                  <>
                    <FieldWrapper label="Senha" error={errors.password?.message}>
                      <Controller
                        control={control}
                        name="password"
                        render={({ field: { onChange, onBlur, value } }) => (
                          <Input
                            size="xl"
                            variant="outline"
                            isInvalid={!!errors.password}
                            className="bg-background-50 border-outline-100 rounded-xl h-14"
                          >
                            <InputSlot className="pl-4">
                              <Lock size={18} color={colors.text.muted} strokeWidth={1.8} />
                            </InputSlot>
                            <InputField
                              testID="register-password"
                              placeholder="Mínimo 8 caracteres"
                              value={value}
                              onChangeText={onChange}
                              onBlur={onBlur}
                              secureTextEntry={!showPassword}
                              className="text-typography-900 pl-3"
                              placeholderTextColor={colors.text.placeholder}
                            />
                            <InputSlot
                              className="pr-4"
                              onPress={() => setShowPassword((p) => !p)}
                            >
                              {showPassword ? (
                                <EyeOff size={18} color={colors.text.muted} strokeWidth={1.8} />
                              ) : (
                                <Eye size={18} color={colors.text.muted} strokeWidth={1.8} />
                              )}
                            </InputSlot>
                          </Input>
                        )}
                      />
                    </FieldWrapper>

                    <FieldWrapper label="Confirmar senha" error={errors.confirmPassword?.message}>
                      <Controller
                        control={control}
                        name="confirmPassword"
                        render={({ field: { onChange, onBlur, value } }) => (
                          <Input
                            size="xl"
                            variant="outline"
                            isInvalid={!!errors.confirmPassword}
                            className="bg-background-50 border-outline-100 rounded-xl h-14"
                          >
                            <InputSlot className="pl-4">
                              <Lock size={18} color={colors.text.muted} strokeWidth={1.8} />
                            </InputSlot>
                            <InputField
                              testID="register-confirm-password"
                              placeholder="Repita a senha"
                              value={value}
                              onChangeText={onChange}
                              onBlur={onBlur}
                              secureTextEntry={!showConfirm}
                              className="text-typography-900 pl-3"
                              placeholderTextColor={colors.text.placeholder}
                            />
                            <InputSlot
                              className="pr-4"
                              onPress={() => setShowConfirm((p) => !p)}
                            >
                              {showConfirm ? (
                                <EyeOff size={18} color={colors.text.muted} strokeWidth={1.8} />
                              ) : (
                                <Eye size={18} color={colors.text.muted} strokeWidth={1.8} />
                              )}
                            </InputSlot>
                          </Input>
                        )}
                      />
                    </FieldWrapper>
                  </>
                )}

                {step === 2 && (
                  <>
                    <FieldWrapper label="Telefone" hint="(opcional)">
                      <Controller
                        control={control}
                        name="phone"
                        render={({ field: { onChange, onBlur, value } }) => (
                          <Input
                            size="xl"
                            variant="outline"
                            className="bg-background-50 border-outline-100 rounded-xl h-14"
                          >
                            <InputSlot className="pl-4">
                              <Phone size={18} color={colors.text.muted} strokeWidth={1.8} />
                            </InputSlot>
                            <InputField
                              testID="register-phone"
                              placeholder="(11) 99999-9999"
                              value={value}
                              onChangeText={(text) => onChange(maskPhone(text))}
                              onBlur={onBlur}
                              keyboardType="phone-pad"
                              className="text-typography-900 pl-3"
                              placeholderTextColor={colors.text.placeholder}
                            />
                          </Input>
                        )}
                      />
                    </FieldWrapper>

                    <Box className="bg-background-50 rounded-xl px-4 py-4">
                      <HStack space="sm" className="items-start">
                        <CheckCircle size={18} color={colors.onboarding.green} strokeWidth={1.8} style={{ marginTop: 2 }} />
                        <VStack space="xs" className="flex-1">
                          <Text size="sm" className="text-typography-700">
                            Ao criar sua conta, você concorda com os Termos de Uso e Política de Privacidade.
                          </Text>
                        </VStack>
                      </HStack>
                    </Box>
                  </>
                )}

                {apiError ? (
                  <Animated.View entering={FadeInDown.duration(300)}>
                    <Box className="bg-error-0 rounded-lg px-4 py-3">
                      <Text size="sm" className="text-error-500">
                        {apiError}
                      </Text>
                    </Box>
                  </Animated.View>
                ) : null}
              </VStack>
            </Animated.View>
          </Box>

          {/* Bottom Actions */}
          <Box className="px-8 pb-10">
            {isLast ? (
              <Button
                size="xl"
                testID="register-submit"
                onPress={() => handleSubmit(onSubmit)()}
                disabled={registerMutation.isPending}
                className="rounded-xl h-14"
                style={{ backgroundColor: colors.onboarding.green }}
              >
                {registerMutation.isPending ? (
                  <ButtonSpinner color={colors.white} />
                ) : (
                  <HStack space="sm" className="items-center">
                    <ButtonText className="text-white font-bold text-lg">
                      Criar conta
                    </ButtonText>
                    <CheckCircle size={20} color={colors.white} strokeWidth={2} />
                  </HStack>
                )}
              </Button>
            ) : (
              <Button
                size="xl"
                testID="register-continue"
                onPress={goNext}
                className="rounded-xl h-14"
                style={{ backgroundColor: colors.onboarding.blue }}
              >
                <HStack space="sm" className="items-center">
                  <ButtonText className="text-white font-bold text-lg">
                    Continuar
                  </ButtonText>
                  <ArrowRight size={20} color={colors.white} strokeWidth={2} />
                </HStack>
              </Button>
            )}

            <HStack className="justify-center mt-6" space="xs">
              <Text size="sm" className="text-typography-400">
                Já tem uma conta?
              </Text>
              <Pressable testID="register-go-login" onPress={onGoToLogin}>
                <Text size="sm" className="font-bold" style={{ color: colors.accent }}>
                  Entrar
                </Text>
              </Pressable>
            </HStack>
          </Box>
        </KeyboardAvoidingView>
      </Box>
    </TouchableWithoutFeedback>
  );
}

function FieldWrapper({
  label,
  hint,
  error,
  children,
}: {
  label: string;
  hint?: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <VStack space="xs">
      <HStack space="xs" className="ml-1">
        <Text size="sm" className="text-typography-500">
          {label}
        </Text>
        {hint && (
          <Text size="sm" className="text-typography-300">
            {hint}
          </Text>
        )}
      </HStack>
      {children}
      {error && (
        <Text size="xs" className="text-error-500 ml-1">
          {error}
        </Text>
      )}
    </VStack>
  );
}
