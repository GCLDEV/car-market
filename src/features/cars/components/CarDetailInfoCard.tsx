import React from 'react';
import { View } from 'react-native';
import { Box } from '@/shared/components/ui/box';
import { Text } from '@/shared/components/ui/text';
import { VStack } from '@/shared/components/ui/vstack';
import { HStack } from '@/shared/components/ui/hstack';
import { Pressable } from '@/shared/components/ui/pressable';
import { MapPin, Car, CreditCard, Check, MessageCircle, Star } from 'lucide-react-native';
import { formatPrice } from '@/shared/utils/formatPrice';
import { useColors } from '@/shared/theme';
import type { Car as CarType } from '../types';

interface CarDetailInfoCardProps {
  car: CarType;
  onBuy?: () => void;
  onContactDealer?: () => void;
  onCarDetails?: () => void;
  onEmiLoan?: () => void;
  /** Conteúdo customizado no lugar do botão Comprar (ex: ações do dono) */
  renderActions?: React.ReactNode;
}

const FEATURES = ['Autopilot', 'Câmera 360°'];

export function CarDetailInfoCard({
  car,
  onBuy,
  onContactDealer,
  onCarDetails,
  onEmiLoan,
  renderActions,
}: CarDetailInfoCardProps) {
  const colors = useColors();

  const description =
    car.description ||
    'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Maecenas diam nam eu nulla a. Vestibulum aliquet facilisi interdum nibh blandit.';

  return (
    <Box
      className="mx-4 mt-6 rounded-t-3xl overflow-hidden px-4 pt-6 pb-8 -mt-2"
      style={{
        backgroundColor: colors.background.secondary,
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        borderWidth: 1,
        borderBottomWidth: 0,
        borderColor: colors.background.tertiary,
      }}
    >
      <HStack className="justify-between items-start mb-3">
        <VStack space="xs" className="flex-1">
          <Text size="xl" className="text-typography-950 font-bold">
            {car.title}
          </Text>
          <Text size="lg" className="font-bold" style={{ color: colors.accent }}>
            {formatPrice(car.price)}
          </Text>
        </VStack>
        <HStack
          space="xs"
          className="items-center px-3 py-1.5 rounded-xl"
          style={{ backgroundColor: colors.accentMuted }}
        >
          <Star size={16} color={colors.accent} strokeWidth={2} fill={colors.accent} />
          <Text size="sm" className="font-semibold" style={{ color: colors.accent }}>
            4.5
          </Text>
        </HStack>
      </HStack>

      <Text size="sm" className="text-typography-400 leading-5 mb-3" numberOfLines={3}>
        {description}
      </Text>
      <Pressable className="self-start mb-5">
        <Text size="sm" className="font-semibold" style={{ color: colors.accent }}>
          Ler mais...
        </Text>
      </Pressable>

      <HStack space="sm" className="flex-wrap mb-6">
        {FEATURES.map((feature) => (
          <Box
            key={feature}
            className="flex-row items-center px-3 py-2 rounded-xl"
            style={{
              backgroundColor: colors.accentMuted,
              borderWidth: 1,
              borderColor: 'rgba(13, 166, 242, 0.25)',
            }}
          >
            <Check size={16} color={colors.accent} strokeWidth={2.5} />
            <Text size="sm" className="font-semibold ml-2" style={{ color: colors.accent }}>
              {feature}
            </Text>
          </Box>
        ))}
        <Pressable className="self-center ml-2">
          <Text size="sm" className="font-semibold" style={{ color: colors.accent }}>
            Ver todos
          </Text>
        </Pressable>
      </HStack>

      <Box
        className="rounded-2xl overflow-hidden mb-6"
        style={{
          backgroundColor: colors.background.tertiary,
          borderWidth: 1,
          borderColor: colors.background.tertiary,
        }}
      >
        <View className="flex-row flex-wrap">
          <Pressable
            onPress={onContactDealer}
            className="w-1/2 items-center py-4"
            style={{
              borderRightWidth: 1,
              borderBottomWidth: 1,
              borderColor: colors.background.secondary,
            }}
          >
            <Box
              className="w-10 h-10 rounded-xl items-center justify-center mb-2"
              style={{ backgroundColor: colors.accentMuted }}
            >
              <MessageCircle size={20} color={colors.accent} strokeWidth={2} />
            </Box>
            <Text size="xs" className="text-typography-500 text-center">
              Contatar vendedor
            </Text>
          </Pressable>
          <Pressable
            onPress={onCarDetails}
            className="w-1/2 items-center py-4"
            style={{ borderBottomWidth: 1, borderColor: colors.background.secondary }}
          >
            <Box
              className="w-10 h-10 rounded-xl items-center justify-center mb-2"
              style={{ backgroundColor: colors.accentMuted }}
            >
              <Car size={20} color={colors.accent} strokeWidth={2} />
            </Box>
            <Text size="xs" className="text-typography-500 text-center">
              Detalhes do carro
            </Text>
          </Pressable>
          <Box
            className="w-1/2 items-center py-4"
            style={{ borderRightWidth: 1, borderColor: colors.background.secondary }}
          >
            <Box
              className="w-10 h-10 rounded-xl items-center justify-center mb-2"
              style={{ backgroundColor: colors.accentMuted }}
            >
              <MapPin size={20} color={colors.accent} strokeWidth={2} />
            </Box>
            <Text size="xs" className="text-typography-500 text-center">
              Localização
            </Text>
          </Box>
          <Pressable onPress={onEmiLoan} className="w-1/2 items-center py-4">
            <Box
              className="w-10 h-10 rounded-xl items-center justify-center mb-2"
              style={{ backgroundColor: colors.accentMuted }}
            >
              <CreditCard size={20} color={colors.accent} strokeWidth={2} />
            </Box>
            <Text size="xs" className="text-typography-500 text-center">
              Financiamento
            </Text>
          </Pressable>
        </View>
      </Box>

      {renderActions ??
        (onBuy && (
          <Pressable
            onPress={onBuy}
            className="py-4 rounded-2xl items-center justify-center overflow-hidden"
            style={{
              backgroundColor: colors.accent,
              shadowColor: colors.accent,
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.3,
              shadowRadius: 8,
              elevation: 6,
            }}
          >
            <Text size="md" className="text-white font-bold">
              Comprar agora
            </Text>
          </Pressable>
        ))}
    </Box>
  );
}
