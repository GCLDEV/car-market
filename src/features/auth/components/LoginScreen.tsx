import React, { useState, useCallback } from 'react';
import { Keyboard, KeyboardAvoidingView, Platform, TouchableWithoutFeedback } from 'react-native';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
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
import { Mail, Lock, Eye, EyeOff, Car } from 'lucide-react-native';
import { useLogin, parseApiError } from '../hooks/useLogin';
import { loginSchema, type LoginFormData } from '../schemas/loginSchema';
import { useColors } from '@/shared/theme';

interface LoginScreenProps {
  onSuccess: () => void;
  onGoToRegister: () => void;
}

export function LoginScreen({ onSuccess, onGoToRegister }: LoginScreenProps) {
  const colors = useColors();
  const [showPassword, setShowPassword] = useState(false);
  const [apiError, setApiError] = useState('');
  const loginMutation = useLogin();

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = useCallback(
    (data: LoginFormData) => {
      Keyboard.dismiss();
      setApiError('');

      loginMutation.mutate(
        { email: data.email.trim().toLowerCase(), password: data.password },
        {
          onSuccess: () => onSuccess(),
          onError: (error) => setApiError(parseApiError(error)),
        },
      );
    },
    [loginMutation, onSuccess],
  );

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
      <Box className="flex-1 bg-background-0">
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={{ flex: 1 }}
        >
          <Box className="flex-1 justify-center px-8">
            <Animated.View entering={FadeInUp.duration(600).delay(100)}>
              <VStack space="xs" className="items-center mb-12">
                <Box
                  className="items-center justify-center rounded-full mb-4"
                  style={{
                    width: 72,
                    height: 72,
                    backgroundColor: colors.accentMuted,
                  }}
                >
                  <Car size={36} color={colors.accent} strokeWidth={1.8} />
                </Box>
                <Heading size="3xl" className="text-typography-950 font-bold">
                  Car Market
                </Heading>
                <Text size="sm" className="text-typography-400">
                  Entre na sua conta
                </Text>
              </VStack>
            </Animated.View>

            <Animated.View entering={FadeInDown.duration(600).delay(200)}>
              <VStack space="lg">
                <VStack space="xs">
                  <Text size="sm" className="text-typography-500 ml-1">
                    E-mail
                  </Text>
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
                  {errors.email && (
                    <Text size="xs" className="text-error-500 ml-1">
                      {errors.email.message}
                    </Text>
                  )}
                </VStack>

                <VStack space="xs">
                  <Text size="sm" className="text-typography-500 ml-1">
                    Senha
                  </Text>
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
                          placeholder="Sua senha"
                          value={value}
                          onChangeText={onChange}
                          onBlur={onBlur}
                          secureTextEntry={!showPassword}
                          className="text-typography-900 pl-3"
                          placeholderTextColor={colors.text.placeholder}
                        />
                        <InputSlot
                          className="pr-4"
                          onPress={() => setShowPassword((prev) => !prev)}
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
                  {errors.password && (
                    <Text size="xs" className="text-error-500 ml-1">
                      {errors.password.message}
                    </Text>
                  )}
                </VStack>

                {apiError ? (
                  <Animated.View entering={FadeInDown.duration(300)}>
                    <Box className="bg-error-0 rounded-lg px-4 py-3">
                      <Text size="sm" className="text-error-500">
                        {apiError}
                      </Text>
                    </Box>
                  </Animated.View>
                ) : null}

                <Button
                  size="xl"
                  onPress={handleSubmit(onSubmit)}
                  disabled={loginMutation.isPending}
                  className="rounded-xl h-14 mt-2"
                  style={{ backgroundColor: colors.accent }}
                >
                  {loginMutation.isPending ? (
                    <ButtonSpinner color={colors.white} />
                  ) : (
                    <ButtonText className="text-white font-bold text-lg">
                      Entrar
                    </ButtonText>
                  )}
                </Button>
              </VStack>
            </Animated.View>

            <Animated.View entering={FadeInDown.duration(600).delay(400)}>
              <HStack className="justify-center mt-8" space="xs">
                <Text size="sm" className="text-typography-400">
                  Não tem uma conta?
                </Text>
                <Pressable onPress={onGoToRegister}>
                  <Text size="sm" className="font-bold" style={{ color: colors.accent }}>
                    Criar conta
                  </Text>
                </Pressable>
              </HStack>
            </Animated.View>
          </Box>
        </KeyboardAvoidingView>
      </Box>
    </TouchableWithoutFeedback>
  );
}
