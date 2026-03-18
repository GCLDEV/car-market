import React from 'react';
import { ScrollView, Image, RefreshControl } from 'react-native';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import { Box } from '@/shared/components/ui/box';
import { Text } from '@/shared/components/ui/text';
import { Heading } from '@/shared/components/ui/heading';
import { VStack } from '@/shared/components/ui/vstack';
import { HStack } from '@/shared/components/ui/hstack';
import { Pressable } from '@/shared/components/ui/pressable';
import { SafeAreaView } from '@/shared/components/ui/safe-area-view';
import { Spinner } from '@/shared/components/ui/spinner';
import { ArrowLeft, Car, CheckCircle, User } from 'lucide-react-native';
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
        <Box className="flex-1 items-center justify-center px-8">
          <Text size="md" className="text-error-500 text-center">
            Erro ao carregar. Verifique sua conexão.
          </Text>
          <Pressable
            onPress={() => refetch()}
            className="mt-4 px-6 py-3 rounded-xl"
            style={{ backgroundColor: colors.accent }}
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
    summary: FadeInUp.duration(450).delay(100).springify().damping(18),
    seller: FadeInUp.duration(450).delay(200).springify().damping(18),
    payment: FadeInUp.duration(450).delay(300).springify().damping(18),
    button: FadeInUp.duration(450).delay(400).springify().damping(18),
  };

  return (
    <SafeAreaView className="flex-1 bg-background-0">
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefetching && !isLoading}
            onRefresh={refetch}
            tintColor={colors.accent}
          />
        }
      >
        {/* Header */}
        <Animated.View entering={anim.header}>
          <HStack className="items-center px-4 py-4 border-b border-outline-100">
            <Pressable onPress={onBack} className="p-2 mr-2">
              <ArrowLeft size={24} color={colors.text.secondary} strokeWidth={2} />
            </Pressable>
            <Text size="sm" className="text-typography-400 flex-1">
              Finalizar compra
            </Text>
          </HStack>
        </Animated.View>

        {/* Resumo do veículo */}
        <Animated.View entering={anim.summary}>
          <Box className="p-4">
            <Text size="xs" className="text-typography-500 uppercase tracking-wide mb-3">
              Resumo da compra
            </Text>
            <Box className="flex-row bg-background-50 rounded-xl overflow-hidden border border-outline-100">
              <Box className="w-24 h-24 bg-background-200 items-center justify-center">
                {car.imageUrl ? (
                  <Image
                    source={{ uri: getDisplayImageUrl(car.imageUrl) ?? car.imageUrl }}
                    className="w-full h-full"
                    resizeMode="cover"
                  />
                ) : (
                  <Car size={32} color={colors.text.placeholder} strokeWidth={1.5} />
                )}
              </Box>
              <VStack className="flex-1 p-3 justify-center" space="xs">
                <Text size="md" className="text-typography-950 font-semibold" numberOfLines={2}>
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
          <Box className="px-4 pb-4">
            <HStack space="sm" className="items-center p-3 rounded-xl bg-background-50 border border-outline-100">
              <Box
                className="w-10 h-10 rounded-full items-center justify-center"
                style={{ backgroundColor: colors.accent }}
              >
                <User size={20} color={colors.white} strokeWidth={2} />
              </Box>
              <VStack space="xs">
                <Text size="xs" className="text-typography-500">
                  Vendedor
                </Text>
                <Text size="md" className="text-typography-950 font-semibold">
                  {seller?.name ?? 'Anônimo'}
                </Text>
              </VStack>
            </HStack>
          </Box>
        </Animated.View>

        {/* Info pagamento */}
        <Animated.View entering={anim.payment}>
          <Box className="px-4 pb-4">
            <Text size="xs" className="text-typography-500 mb-2">
              Forma de pagamento
            </Text>
            <Text size="sm" className="text-typography-400">
              Integração com Stripe em breve. Por enquanto, entre em contato com o vendedor para combinar a negociação.
            </Text>
          </Box>
        </Animated.View>

        {/* Botão confirmar */}
        <Animated.View entering={anim.button}>
          <Box className="px-4 pb-8">
            <Pressable
              onPress={handleConfirmPurchase}
              className="py-4 rounded-xl items-center flex-row justify-center"
              style={{ backgroundColor: colors.accent }}
            >
              <CheckCircle size={22} color={colors.white} strokeWidth={2} />
              <Text size="md" className="text-white font-bold ml-2">
                Confirmar interesse na compra
              </Text>
            </Pressable>
            <Text size="xs" className="text-typography-500 text-center mt-3">
              O vendedor será notificado e entrará em contato para finalizar.
            </Text>
          </Box>
        </Animated.View>
      </ScrollView>
    </SafeAreaView>
  );
}
