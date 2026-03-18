import React, { useCallback } from 'react';
import { ScrollView, Alert, RefreshControl } from 'react-native';
import Animated, { FadeInDown, FadeIn, FadeInUp } from 'react-native-reanimated';
import { HStack } from '@/shared/components/ui/hstack';
import { VStack } from '@/shared/components/ui/vstack';
import { Pressable } from '@/shared/components/ui/pressable';
import { SafeAreaView } from '@/shared/components/ui/safe-area-view';
import { Spinner } from '@/shared/components/ui/spinner';
import { Text } from '@/shared/components/ui/text';
import { Box } from '@/shared/components/ui/box';
import { Pencil, Pause, Play, Trash2, MessageCircle, Share2, Heart, Bell } from 'lucide-react-native';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { carsService } from '../services/carsService';
import { useAuthStore } from '@/features/auth/stores/authStore';
import { useFavoritesStore } from '@/features/favorites/stores/favoritesStore';
import { useCar } from '../hooks/useCar';
import { useColors } from '@/shared/theme';
import { StackScreenHeader } from '@/shared/components/StackScreenHeader';
import { CarDetailImageGallery } from './CarDetailImageGallery';
import { CarDetailInfoCard } from './CarDetailInfoCard';

interface CarDetailScreenProps {
  carId: string | undefined;
  onBack: () => void;
  onBuy: (carId: string) => void;
  onChat: (carId: string) => void;
  onPlayVideo?: (carId: string) => void;
  onConversations?: () => void;
  onEdit?: (carId: string) => void;
}

export function CarDetailScreen({
  carId,
  onBack,
  onBuy,
  onChat,
  onPlayVideo,
  onConversations,
  onEdit,
}: CarDetailScreenProps) {
  const colors = useColors();
  const user = useAuthStore((s) => s.user);
  const isFavorite = useFavoritesStore((s) => (carId ? s.isFavorite(carId) : false));
  const toggleFavorite = useFavoritesStore((s) => s.toggleFavorite);
  const queryClient = useQueryClient();
  const { data: car, isLoading, isError, refetch, isRefetching } = useCar(carId);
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
        { text: 'Excluir', style: 'destructive', onPress: () => deleteMutation.mutate() },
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

  const anim = {
    header: FadeInDown.duration(400).springify().damping(18),
    image: FadeIn.duration(500).delay(80),
    info: FadeInUp.duration(450).delay(150).springify().damping(18),
  };

  const ownerActions = isOwner ? (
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
            car.status === 'ACTIVE' ? pauseMutation.mutate() : activateMutation.mutate()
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
          className="py-3 rounded-xl items-center justify-center"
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
  ) : undefined;

  return (
    <SafeAreaView className="flex-1 bg-background-0">
      <Animated.View entering={anim.header}>
        <StackScreenHeader
          title={car.title}
          rightSlot={
            <HStack space="xs" className="items-center">
              {carId && (
                <Pressable onPress={() => toggleFavorite(carId)} className="p-2">
                  <Heart
                    size={22}
                    color={isFavorite ? colors.error : colors.text.secondary}
                    strokeWidth={2}
                    fill={isFavorite ? colors.error : 'transparent'}
                  />
                </Pressable>
              )}
              <Pressable onPress={() => {}} className="p-2">
                <Share2 size={22} color={colors.text.secondary} strokeWidth={2} />
              </Pressable>
              <Pressable onPress={() => {}} className="p-2">
                <Bell size={22} color={colors.text.secondary} strokeWidth={2} />
              </Pressable>
            </HStack>
          }
        />
      </Animated.View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 32 }}
        refreshControl={
          <RefreshControl
            refreshing={isRefetching && !isLoading}
            onRefresh={refetch}
            tintColor={colors.accent}
          />
        }
      >
        <Animated.View entering={anim.image}>
          <CarDetailImageGallery car={car} onPlayPress={onPlayVideo ? () => onPlayVideo(car.id) : undefined} />
        </Animated.View>

        <Animated.View entering={anim.info}>
          <CarDetailInfoCard
            car={car}
            onBuy={isOwner ? undefined : () => onBuy(car.id)}
            onContactDealer={!isOwner ? () => onChat(car.id) : undefined}
            onCarDetails={() => {}}
            onEmiLoan={() => onBuy(car.id)}
            renderActions={ownerActions}
          />
        </Animated.View>
      </ScrollView>
    </SafeAreaView>
  );
}
