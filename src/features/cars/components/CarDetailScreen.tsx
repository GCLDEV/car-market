import React from 'react';
import { ScrollView, Image } from 'react-native';
import Animated, { FadeIn, FadeInDown, FadeInUp } from 'react-native-reanimated';
import { Box } from '@/shared/components/ui/box';
import { Text } from '@/shared/components/ui/text';
import { Heading } from '@/shared/components/ui/heading';
import { VStack } from '@/shared/components/ui/vstack';
import { HStack } from '@/shared/components/ui/hstack';
import { Pressable } from '@/shared/components/ui/pressable';
import { SafeAreaView } from '@/shared/components/ui/safe-area-view';
import { Spinner } from '@/shared/components/ui/spinner';
import { ArrowLeft, Car, MessageCircle, User } from 'lucide-react-native';
import { formatPrice } from '@/shared/utils/formatPrice';
import { useAuthStore } from '@/features/auth/stores/authStore';
import { useCar } from '../hooks/useCar';

interface CarDetailScreenProps {
  carId: string | undefined;
  onBack: () => void;
  onBuy: (carId: string) => void;
  onChat: (carId: string) => void;
  onConversations?: () => void;
}

export function CarDetailScreen({
  carId,
  onBack,
  onBuy,
  onChat,
  onConversations,
}: CarDetailScreenProps) {
  const user = useAuthStore((s) => s.user);
  const { data: car, isLoading, isError, refetch } = useCar(carId);
  const isOwner = car && user && car.userId === user.id;

  if (isLoading || !car) {
    return (
      <SafeAreaView className="flex-1 bg-background-0">
        <Box className="flex-1 items-center justify-center">
          <Spinner size="large" color="#0DA6F2" />
          <Text size="sm" className="text-typography-400 mt-4">
            Carregando anúncio...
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
            Erro ao carregar anúncio. Verifique sua conexão.
          </Text>
          <Pressable
            onPress={() => refetch()}
            className="mt-4 px-6 py-3 rounded-xl"
            style={{ backgroundColor: '#0DA6F2' }}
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
    image: FadeIn.duration(500).delay(80),
    info: FadeInUp.duration(450).delay(150).springify().damping(18),
    seller: FadeInUp.duration(450).delay(250).springify().damping(18),
    buttons: FadeInUp.duration(450).delay(350).springify().damping(18),
  };

  return (
    <SafeAreaView className="flex-1 bg-background-0">
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <Animated.View entering={anim.header}>
          <HStack className="items-center px-4 py-4 border-b border-outline-100">
            <Pressable onPress={onBack} className="p-2 mr-2">
              <ArrowLeft size={24} color="#A3A3A3" strokeWidth={2} />
            </Pressable>
            <Text size="sm" className="text-typography-400 flex-1">
              Detalhes do anúncio
            </Text>
          </HStack>
        </Animated.View>

        {/* Imagem */}
        <Animated.View entering={anim.image}>
          <Box className="h-56 bg-background-200 items-center justify-center">
            {car.imageUrl ? (
              <Image
                source={{ uri: car.imageUrl }}
                className="w-full h-full"
                resizeMode="cover"
              />
            ) : (
              <Car size={64} color="#525252" strokeWidth={1.5} />
            )}
          </Box>
        </Animated.View>

        {/* Info do anúncio */}
        <Animated.View entering={anim.info}>
          <VStack space="md" className="p-4">
            <VStack space="xs">
              <Heading size="xl" className="text-typography-950">
                {car.title}
              </Heading>
              <Text size="md" className="text-typography-500">
                {car.brand} {car.model} • {car.year}
              </Text>
              <Text size="2xl" className="font-bold" style={{ color: '#0DA6F2' }}>
                {formatPrice(car.price)}
              </Text>
            </VStack>

            <HStack space="lg" className="flex-wrap">
              <HStack space="xs" className="items-center">
                <Text size="sm" className="text-typography-400">
                  {car.mileage.toLocaleString('pt-BR')} km
                </Text>
              </HStack>
              <HStack space="xs" className="items-center">
                <Text size="sm" className="text-typography-400">
                  Cor: {car.color}
                </Text>
              </HStack>
            </HStack>

            {car.description ? (
              <VStack space="xs">
                <Text size="md" className="text-typography-950 font-semibold">
                  Descrição
                </Text>
                <Text size="sm" className="text-typography-400 leading-5">
                  {car.description}
                </Text>
              </VStack>
            ) : null}
          </VStack>
        </Animated.View>

        {/* Vendedor */}
        <Animated.View entering={anim.seller}>
          <Box className="mx-4 mb-4 p-4 rounded-xl bg-background-50 border border-outline-100">
            <HStack space="sm" className="items-center mb-3">
              <Box
                className="w-10 h-10 rounded-full items-center justify-center"
                style={{ backgroundColor: '#0DA6F2' }}
              >
                <User size={20} color="#fff" strokeWidth={2} />
              </Box>
              <VStack space="2xs">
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

        {/* Botões de ação */}
        <Animated.View entering={anim.buttons}>
          <VStack space="sm" className="px-4 pb-8">
            {isOwner ? (
              onConversations && (
                <Pressable
                  onPress={onConversations}
                  className="py-4 rounded-xl items-center flex-row justify-center border border-outline-200"
                >
                  <MessageCircle size={20} color="#0DA6F2" strokeWidth={2} />
                  <Text size="md" className="text-typography-600 font-bold ml-2">
                    Ver conversas
                  </Text>
                </Pressable>
              )
            ) : (
              <>
                <Pressable
                  onPress={() => onBuy(car.id)}
                  className="py-4 rounded-xl items-center flex-row justify-center"
                  style={{ backgroundColor: '#0DA6F2' }}
                >
                  <Text size="md" className="text-white font-bold">
                    Comprar
                  </Text>
                </Pressable>
                <Pressable
                  onPress={() => onChat(car.id)}
                  className="py-3 rounded-xl items-center flex-row justify-center border border-outline-200"
                >
                  <MessageCircle size={20} color="#0DA6F2" strokeWidth={2} />
                  <Text size="sm" className="text-typography-600 ml-2">
                    Tirar dúvidas com o vendedor
                  </Text>
                </Pressable>
              </>
            )}
          </VStack>
        </Animated.View>
      </ScrollView>
    </SafeAreaView>
  );
}
