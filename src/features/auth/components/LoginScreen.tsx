import React, { useState, useCallback } from 'react';
import {
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  TouchableWithoutFeedback,
  View,
} from 'react-native';
import Animated, {
  FadeIn,
  FadeInDown,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { LinearGradient } from 'expo-linear-gradient';
import { Box } from '@/shared/components/ui/box';
import { VStack } from '@/shared/components/ui/vstack';
import { HStack } from '@/shared/components/ui/hstack';
import { Text } from '@/shared/components/ui/text';
import { Input, InputField, InputSlot } from '@/shared/components/ui/input';
import { ButtonSpinner } from '@/shared/components/ui/button';
import { Pressable } from '@/shared/components/ui/pressable';
import { SafeAreaView } from '@/shared/components/ui/safe-area-view';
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
  const [emailFocused, setEmailFocused] = useState(false);
  const [passwordFocused, setPasswordFocused] = useState(false);
  const loginMutation = useLogin();

  const buttonScale = useSharedValue(1);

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

  const buttonAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: buttonScale.value }],
  }));

  const handlePressIn = useCallback(() => {
    buttonScale.value = withSpring(0.98, { damping: 15, stiffness: 400 });
  }, []);

  const handlePressOut = useCallback(() => {
    buttonScale.value = withSpring(1);
  }, []);

  const inputFocusBorder = (focused: boolean, hasError: boolean) => {
    if (hasError) return colors.error;
    if (focused) return colors.accent;
    return colors.background.tertiary;
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background.primary }}>
      <LinearGradient
        colors={[colors.background.primary, '#0d1117', '#0a0e14']}
        style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 }}
      />
      <SafeAreaView style={{ flex: 1 }}>
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={{ flex: 1 }}
          >
            <ScrollView
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{
                flexGrow: 1,
                justifyContent: 'center',
                paddingHorizontal: 24,
                paddingVertical: 48,
                paddingBottom: 60,
              }}
            >
              {/* Header / Branding - elegante e compacto */}
              <Animated.View entering={FadeIn.duration(400).delay(80)}>
                <VStack space="md" className="items-center mb-10">
                  <View
                    style={{
                      width: 56,
                      height: 56,
                      borderRadius: 16,
                      backgroundColor: 'rgba(13, 166, 242, 0.12)',
                      alignItems: 'center',
                      justifyContent: 'center',
                      borderWidth: 1,
                      borderColor: 'rgba(13, 166, 242, 0.2)',
                    }}
                  >
                    <Car size={26} color={colors.accent} strokeWidth={1.5} />
                  </View>
                  <VStack space="xs" className="items-center">
                    <Text size="2xl" className="font-bold" style={{ color: colors.text.primary }}>
                      Car Market
                    </Text>
                    <Text size="sm" style={{ color: colors.text.muted, opacity: 0.9 }}>
                      Entre na sua conta
                    </Text>
                  </VStack>
                </VStack>
              </Animated.View>

              {/* Card do formulário */}
              <Animated.View
                entering={FadeInDown.duration(450).delay(150)}
                style={{
                  borderRadius: 24,
                  backgroundColor: colors.background.secondary,
                  padding: 28,
                  borderWidth: 1,
                  borderColor: colors.background.tertiary,
                  shadowColor: '#000',
                  shadowOffset: { width: 0, height: 4 },
                  shadowOpacity: 0.12,
                  shadowRadius: 16,
                  elevation: 8,
                }}
              >
                <VStack space="xl">
                  {/* Email */}
                  <VStack space="sm">
                    <Text
                      size="sm"
                      className="font-medium"
                      style={{ color: colors.text.secondary }}
                    >
                      E-mail
                    </Text>
                    <Controller
                      control={control}
                      name="email"
                      render={({ field: { onChange, onBlur, value } }) => (
                        <View
                          style={{
                            borderRadius: 18,
                            backgroundColor: colors.background.tertiary,
                            borderWidth: 2,
                            borderColor: inputFocusBorder(emailFocused, !!errors.email),
                            overflow: 'hidden',
                          }}
                        >
                          <Input
                            size="xl"
                            variant="outline"
                            isInvalid={!!errors.email}
                            style={{
                              height: 56,
                              borderRadius: 18,
                              backgroundColor: 'transparent',
                              borderWidth: 0,
                            }}
                          >
                            <InputSlot className="pl-5">
                              <Mail
                                size={20}
                                color={colors.text.muted}
                                strokeWidth={1.5}
                                style={{ opacity: 0.7 }}
                              />
                            </InputSlot>
                            <InputField
                              testID="login-email"
                              placeholder="seu@email.com"
                              value={value}
                              onChangeText={onChange}
                              onBlur={() => {
                                onBlur();
                                setEmailFocused(false);
                              }}
                              onFocus={() => setEmailFocused(true)}
                              keyboardType="email-address"
                              autoCapitalize="none"
                              autoCorrect={false}
                              placeholderTextColor={colors.text.placeholder}
                              className="text-typography-900 pl-3"
                            />
                          </Input>
                        </View>
                      )}
                    />
                    {errors.email && (
                      <Text size="xs" style={{ color: colors.error, marginTop: 6 }}>
                        {errors.email.message}
                      </Text>
                    )}
                  </VStack>

                  {/* Senha */}
                  <VStack space="sm">
                    <Text
                      size="sm"
                      className="font-medium"
                      style={{ color: colors.text.secondary }}
                    >
                      Senha
                    </Text>
                    <Controller
                      control={control}
                      name="password"
                      render={({ field: { onChange, onBlur, value } }) => (
                        <View
                          style={{
                            borderRadius: 18,
                            backgroundColor: colors.background.tertiary,
                            borderWidth: 2,
                            borderColor: inputFocusBorder(passwordFocused, !!errors.password),
                            overflow: 'hidden',
                          }}
                        >
                          <Input
                            size="xl"
                            variant="outline"
                            isInvalid={!!errors.password}
                            style={{
                              height: 56,
                              borderRadius: 18,
                              backgroundColor: 'transparent',
                              borderWidth: 0,
                            }}
                          >
                            <InputSlot className="pl-5">
                              <Lock
                                size={20}
                                color={colors.text.muted}
                                strokeWidth={1.5}
                                style={{ opacity: 0.7 }}
                              />
                            </InputSlot>
                            <InputField
                              testID="login-password"
                              placeholder="Sua senha"
                              value={value}
                              onChangeText={onChange}
                              onBlur={() => {
                                onBlur();
                                setPasswordFocused(false);
                              }}
                              onFocus={() => setPasswordFocused(true)}
                              secureTextEntry={!showPassword}
                              placeholderTextColor={colors.text.placeholder}
                              className="text-typography-900 pl-3"
                            />
                            <InputSlot
                              className="pr-5 pl-3"
                              onPress={() => setShowPassword((prev) => !prev)}
                            >
                              {showPassword ? (
                                <EyeOff size={20} color={colors.text.muted} strokeWidth={1.5} />
                              ) : (
                                <Eye size={20} color={colors.text.muted} strokeWidth={1.5} />
                              )}
                            </InputSlot>
                          </Input>
                        </View>
                      )}
                    />
                    {errors.password && (
                      <Text size="xs" style={{ color: colors.error, marginTop: 6 }}>
                        {errors.password.message}
                      </Text>
                    )}
                  </VStack>

                  {/* Erro API */}
                  {apiError ? (
                    <Animated.View entering={FadeIn.duration(200)}>
                      <View
                        style={{
                          backgroundColor: 'rgba(239, 68, 68, 0.1)',
                          borderRadius: 16,
                          padding: 16,
                          borderWidth: 1,
                          borderColor: 'rgba(239, 68, 68, 0.25)',
                        }}
                      >
                        <Text size="sm" style={{ color: colors.error }}>
                          {apiError}
                        </Text>
                      </View>
                    </Animated.View>
                  ) : null}

                  {/* CTA Entrar */}
                  <Animated.View style={[{ marginTop: 8 }, buttonAnimatedStyle]}>
                    <Pressable
                      testID="login-submit"
                      onPress={() => handleSubmit(onSubmit)()}
                      onPressIn={handlePressIn}
                      onPressOut={handlePressOut}
                      disabled={loginMutation.isPending}
                    >
                      <LinearGradient
                        colors={[colors.accent, '#0891d4']}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 0 }}
                        style={{
                          height: 56,
                          borderRadius: 18,
                          alignItems: 'center',
                          justifyContent: 'center',
                          opacity: loginMutation.isPending ? 0.9 : 1,
                        }}
                      >
                        {loginMutation.isPending ? (
                          <ButtonSpinner color={colors.white} />
                        ) : (
                          <Text size="lg" className="font-bold" style={{ color: colors.white }}>
                            Entrar
                          </Text>
                        )}
                      </LinearGradient>
                    </Pressable>
                  </Animated.View>
                </VStack>
              </Animated.View>

              {/* Link Criar conta */}
              <Animated.View entering={FadeInDown.duration(400).delay(300)}>
                <HStack className="justify-center items-center mt-10" space="sm">
                  <Text size="sm" style={{ color: colors.text.muted }}>
                    Não tem uma conta?
                  </Text>
                  <Pressable
                    testID="login-go-register"
                    onPress={onGoToRegister}
                    style={({ pressed }) => ({
                      opacity: pressed ? 0.7 : 1,
                      paddingVertical: 4,
                      paddingHorizontal: 2,
                      borderBottomWidth: 2,
                      borderBottomColor: colors.accent,
                    })}
                  >
                    <Text size="sm" className="font-bold" style={{ color: colors.accent }}>
                      Criar conta
                    </Text>
                  </Pressable>
                </HStack>
              </Animated.View>
            </ScrollView>
          </KeyboardAvoidingView>
        </TouchableWithoutFeedback>
      </SafeAreaView>
    </View>
  );
}
