import React, { useCallback } from 'react';
import { ScrollView, Image, Alert } from 'react-native';
import Animated, { FadeIn, FadeInDown, FadeInUp } from 'react-native-reanimated';
import { Box } from '@/shared/components/ui/box';
import { Text } from '@/shared/components/ui/text';
import { Heading } from '@/shared/components/ui/heading';
import { VStack } from '@/shared/components/ui/vstack';
import { HStack } from '@/shared/components/ui/hstack';
import { Pressable } from '@/shared/components/ui/pressable';
import { SafeAreaView } from '@/shared/components/ui/safe-area-view';
import { Spinner } from '@/shared/components/ui/spinner';
import { ArrowLeft, Car, MessageCircle, User, Pencil, Pause, Play, Trash2, Heart } from 'lucide-react-native';
import { useFavoritesStore } from '@/features/favorites/stores/favoritesStore';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { carsService } from '../services/carsService';
import { formatPrice } from '@/shared/utils/formatPrice';
import { getDisplayImageUrl } from '@/shared/utils/imageUrl';
import { useAuthStore } from '@/features/auth/stores/authStore';
import { useCar } from '../hooks/useCar';
import { useColors } from '@/shared/theme';

interface CarDetailScreenProps {
  carId: string | undefined;
  onBack: () => void;
  onBuy: (carId: string) => void;
  onChat: (carId: string) => void;
  onConversations?: () => void;
  onEdit?: (carId: string) => void;
}

export function CarDetailScreen({
  carId,
  onBack,
  onBuy,
  onChat,
  onConversations,
  onEdit,
}: CarDetailScreenProps) {
  const colors = useColors();
  const user = useAuthStore((s) => s.user);
  const isFavorite = useFavoritesStore((s) => carId ? s.isFavorite(carId) : false);
  const toggleFavorite = useFavoritesStore((s) => s.toggleFavorite);
  const queryClient = useQueryClient();
  const { data: car, isLoading, isError, refetch } = useCar(carId);
  const isOwner = car && user && car.userId === user.id;

  const pauseMutation = useMutation({
    mutationFn: () => carsService.update(car!.id, { status: 'PAUSED' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cars'] });
      refetch();
    },
  });

  const activateMutation = useMutation({
    mutationFn: () => carsService.update(car!.id, { status: 'ACTIVE' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cars'] });
      refetch();
    },
  });

  const markSoldMutation = useMutation({
    mutationFn: () => carsService.update(car!.id, { status: 'SOLD' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cars'] });
      refetch();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: () => carsService.delete(car!.id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cars'] });
      onBack();
    },
  });

  const handleDelete = useCallback(() => {
    Alert.alert(
      'Excluir anúncio',
      'Tem certeza que deseja excluir este anúncio? Esta ação não pode ser desfeita.',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: () => deleteMutation.mutate(),
        },
      ]
    );
  }, [deleteMutation]);

  if (isLoading || !car) {
    return (
      <SafeAreaView className="flex-1 bg-background-0">
        <Box className="flex-1 items-center justify-center">
          <Spinner size="large" color={colors.accent} />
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
              <ArrowLeft size={24} color={colors.text.secondary} strokeWidth={2} />
            </Pressable>
            <Text size="sm" className="text-typography-400 flex-1">
              Detalhes do anúncio
            </Text>
            {carId && (
              <Pressable onPress={() => toggleFavorite(carId)} className="p-2">
                <Heart
                  size={24}
                  color={isFavorite ? colors.error : colors.text.secondary}
                  strokeWidth={2}
                  fill={isFavorite ? colors.error : 'transparent'}
                />
              </Pressable>
            )}
          </HStack>
        </Animated.View>

        {/* Imagem */}
        <Animated.View entering={anim.image}>
          <Box className="h-56 w-full bg-background-200 items-center justify-center overflow-hidden">
            {car.imageUrl ? (
              <Image
                key={getDisplayImageUrl(car.imageUrl) ?? car.imageUrl}
                source={{ uri: getDisplayImageUrl(car.imageUrl) ?? car.imageUrl }}
                style={{ width: '100%', height: '100%' }}
                resizeMode="cover"
              />
            ) : (
              <Car size={64} color={colors.text.placeholder} strokeWidth={1.5} />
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
              <Text size="2xl" className="font-bold" style={{ color: colors.accent }}>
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
                style={{ backgroundColor: colors.accent }}
              >
                <User size={20} color={colors.white} strokeWidth={2} />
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
              <VStack space="sm">
                {onEdit && (
                  <Pressable
                    onPress={() => onEdit(car.id)}
                    className="py-3 rounded-xl items-center flex-row justify-center border border-outline-200"
                  >
                    <Pencil size={20} color={colors.accent} strokeWidth={2} />
                    <Text size="md" className="text-typography-600 font-bold ml-2">
                      Editar anúncio
                    </Text>
                  </Pressable>
                )}
                {(car.status === 'ACTIVE' || car.status === 'PAUSED') && (
                  <Pressable
                    onPress={() =>
                      car.status === 'ACTIVE'
                        ? pauseMutation.mutate()
                        : activateMutation.mutate()
                    }
                    disabled={pauseMutation.isPending || activateMutation.isPending}
                    className="py-3 rounded-xl items-center flex-row justify-center border border-outline-200"
                  >
                    {car.status === 'ACTIVE' ? (
                      <>
                        <Pause size={20} color={colors.accent} strokeWidth={2} />
                        <Text size="md" className="text-typography-600 font-bold ml-2">
                          Pausar anúncio
                        </Text>
                      </>
                    ) : (
                      <>
                        <Play size={20} color={colors.accent} strokeWidth={2} />
                        <Text size="md" className="text-typography-600 font-bold ml-2">
                          Ativar anúncio
                        </Text>
                      </>
                    )}
                  </Pressable>
                )}
                {(car.status === 'ACTIVE' || car.status === 'PAUSED') && (
                  <Pressable
                    onPress={() => markSoldMutation.mutate()}
                    disabled={markSoldMutation.isPending}
                    className="py-3 rounded-xl items-center flex-row justify-center"
                    style={{ backgroundColor: colors.success }}
                  >
                    <Text size="md" className="text-white font-bold">
                      Marcar como vendido
                    </Text>
                  </Pressable>
                )}
                <Pressable
                  onPress={handleDelete}
                  disabled={deleteMutation.isPending}
                  className="py-3 rounded-xl items-center flex-row justify-center border border-error-500"
                >
                  <Trash2 size={20} color={colors.error} strokeWidth={2} />
                  <Text size="md" className="text-error-500 font-bold ml-2">
                    Excluir anúncio
                  </Text>
                </Pressable>
                {onConversations && (
                  <Pressable
                    onPress={onConversations}
                    className="py-3 rounded-xl items-center flex-row justify-center border border-outline-200"
                  >
                    <MessageCircle size={20} color={colors.accent} strokeWidth={2} />
                    <Text size="md" className="text-typography-600 font-bold ml-2">
                      Ver conversas
                    </Text>
                  </Pressable>
                )}
              </VStack>
            ) : (
              <>
                <Pressable
                  onPress={() => onBuy(car.id)}
                  className="py-4 rounded-xl items-center flex-row justify-center"
                  style={{ backgroundColor: colors.accent }}
                >
                  <Text size="md" className="text-white font-bold">
                    Comprar
                  </Text>
                </Pressable>
                <Pressable
                  onPress={() => onChat(car.id)}
                  className="py-3 rounded-xl items-center flex-row justify-center border border-outline-200"
                >
                  <MessageCircle size={20} color={colors.accent} strokeWidth={2} />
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
