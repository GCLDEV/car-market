import React from 'react';
import { ScrollView, Image, RefreshControl } from 'react-native';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import { Box } from '@/shared/components/ui/box';
import { Text } from '@/shared/components/ui/text';
import { VStack } from '@/shared/components/ui/vstack';
import { HStack } from '@/shared/components/ui/hstack';
import { Pressable } from '@/shared/components/ui/pressable';
import { SafeAreaView } from '@/shared/components/ui/safe-area-view';
import { Spinner } from '@/shared/components/ui/spinner';
import { Car, CheckCircle, CreditCard, User } from 'lucide-react-native';
import { BuyHeader } from './BuyHeader';
import { formatPrice } from '@/shared/utils/formatPrice';
import { getDisplayImageUrl } from '@/shared/utils/imageUrl';
import { useCar } from '../hooks/useCar';
import { useColors } from '@/shared/theme';

interface BuyScreenProps {
  carId: string | undefined;
  onBack: () => void;
}

export function BuyScreen({ carId, onBack }: BuyScreenProps) {
  const colors = useColors();
  const { data: car, isLoading, isError, refetch, isRefetching } = useCar(carId);

  const handleConfirmPurchase = () => {
    // TODO: integrar Stripe API para pagamento
    // Por enquanto: fluxo de confirmação visual
  };

  if (isLoading || !car) {
    return (
      <SafeAreaView className="flex-1 bg-background-0">
        <BuyHeader onBack={onBack} />
        <Box className="flex-1 items-center justify-center">
          <Spinner size="large" color={colors.accent} />
          <Text size="sm" className="text-typography-400 mt-4">
            Carregando...
          </Text>
        </Box>
      </SafeAreaView>
    );
  }

  if (isError) {
    return (
      <SafeAreaView className="flex-1 bg-background-0">
        <BuyHeader onBack={onBack} />
        <Box className="flex-1 items-center justify-center px-8">
          <Box
            className="w-16 h-16 rounded-2xl items-center justify-center mb-4"
            style={{ backgroundColor: 'rgba(239, 68, 68, 0.12)' }}
          >
            <CreditCard size={32} color={colors.error} strokeWidth={1.5} />
          </Box>
          <Text size="md" className="text-error-500 text-center">
            Erro ao carregar. Verifique sua conexão.
          </Text>
          <Pressable
            onPress={() => refetch()}
            className="mt-6 px-8 py-4 rounded-2xl"
            style={{
              backgroundColor: colors.accent,
              shadowColor: colors.accent,
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.25,
              shadowRadius: 6,
              elevation: 4,
            }}
          >
            <Text className="text-white font-bold">Tentar novamente</Text>
          </Pressable>
        </Box>
      </SafeAreaView>
    );
  }

  const seller = car.user;

  const anim = {
    header: FadeInDown.duration(400).springify().damping(18),
    summary: FadeInUp.duration(450).delay(80).springify().damping(18),
    seller: FadeInUp.duration(450).delay(160).springify().damping(18),
    payment: FadeInUp.duration(450).delay(240).springify().damping(18),
    button: FadeInUp.duration(450).delay(320).springify().damping(18),
  };

  return (
    <SafeAreaView className="flex-1 bg-background-0">
      <Animated.View entering={anim.header}>
        <BuyHeader onBack={onBack} />
      </Animated.View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 40 }}
        refreshControl={
          <RefreshControl
            refreshing={isRefetching && !isLoading}
            onRefresh={refetch}
            tintColor={colors.accent}
          />
        }
      >
        {/* Resumo do veículo */}
        <Animated.View entering={anim.summary}>
          <Box className="px-4 pt-6">
            <Text size="xs" className="text-typography-500 uppercase tracking-wide mb-3 px-1">
              Resumo da compra
            </Text>
            <Box
              className="flex-row rounded-2xl overflow-hidden"
              style={{
                backgroundColor: colors.background.secondary,
                borderWidth: 1,
                borderColor: colors.background.tertiary,
                shadowColor: colors.black,
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.06,
                shadowRadius: 8,
                elevation: 3,
              }}
            >
              <Box className="w-28 h-28 bg-background-200 items-center justify-center">
                {car.imageUrl ? (
                  <Image
                    source={{ uri: getDisplayImageUrl(car.imageUrl) ?? car.imageUrl }}
                    className="w-full h-full"
                    resizeMode="cover"
                  />
                ) : (
                  <Car size={36} color={colors.text.placeholder} strokeWidth={1.5} />
                )}
              </Box>
              <VStack className="flex-1 p-4 justify-center" space="xs">
                <Text size="md" className="text-typography-950 font-bold" numberOfLines={2}>
                  {car.title}
                </Text>
                <Text size="sm" className="text-typography-500">
                  {car.brand} {car.model} • {car.year}
                </Text>
                <Text size="lg" className="font-bold" style={{ color: colors.accent }}>
                  {formatPrice(car.price)}
                </Text>
              </VStack>
            </Box>
          </Box>
        </Animated.View>

        {/* Vendedor */}
        <Animated.View entering={anim.seller}>
          <Box className="px-4 pt-4">
            <HStack
              space="sm"
              className="items-center p-4 rounded-2xl"
              style={{
                backgroundColor: colors.background.secondary,
                borderWidth: 1,
                borderColor: colors.background.tertiary,
              }}
            >
              <Box
                className="w-12 h-12 rounded-xl items-center justify-center"
                style={{ backgroundColor: colors.accentMuted }}
              >
                <User size={24} color={colors.accent} strokeWidth={2} />
              </Box>
              <VStack space="xs" className="flex-1">
                <Text size="xs" className="text-typography-500">
                  Vendedor
                </Text>
                <Text size="md" className="text-typography-950 font-bold">
                  {seller?.name ?? 'Anônimo'}
                </Text>
              </VStack>
            </HStack>
          </Box>
        </Animated.View>

        {/* Info pagamento */}
        <Animated.View entering={anim.payment}>
          <Box className="px-4 pt-4">
            <Box
              className="p-4 rounded-2xl"
              style={{
                backgroundColor: colors.background.secondary,
                borderWidth: 1,
                borderColor: colors.background.tertiary,
              }}
            >
              <HStack space="sm" className="items-center mb-2">
                <Box
                  className="w-9 h-9 rounded-xl items-center justify-center"
                  style={{ backgroundColor: colors.accentMuted }}
                >
                  <CreditCard size={18} color={colors.accent} strokeWidth={2} />
                </Box>
                <Text size="sm" className="text-typography-950 font-semibold">
                  Forma de pagamento
                </Text>
              </HStack>
              <Text size="sm" className="text-typography-500 leading-5">
                Integração com Stripe em breve. Por enquanto, entre em contato com o vendedor para combinar a negociação.
              </Text>
            </Box>
          </Box>
        </Animated.View>

        {/* Botão confirmar */}
        <Animated.View entering={anim.button}>
          <Box className="px-4 pt-6 pb-8">
            <Pressable
              onPress={handleConfirmPurchase}
              className="py-4 rounded-2xl items-center flex-row justify-center overflow-hidden"
              style={{
                backgroundColor: colors.accent,
                shadowColor: colors.accent,
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.3,
                shadowRadius: 8,
                elevation: 6,
              }}
            >
              <CheckCircle size={22} color={colors.white} strokeWidth={2} />
              <Text size="md" className="text-white font-bold ml-2">
                Confirmar interesse na compra
              </Text>
            </Pressable>
            <Text size="xs" className="text-typography-500 text-center mt-4">
              O vendedor será notificado e entrará em contato para finalizar.
            </Text>
          </Box>
        </Animated.View>
      </ScrollView>
    </SafeAreaView>
  );
}
