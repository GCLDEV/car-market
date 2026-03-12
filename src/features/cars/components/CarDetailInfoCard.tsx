import React from 'react';
import { Box } from '@/shared/components/ui/box';
import { Text } from '@/shared/components/ui/text';
import { VStack } from '@/shared/components/ui/vstack';
import { HStack } from '@/shared/components/ui/hstack';
import { Pressable } from '@/shared/components/ui/pressable';
import { MapPin, Car, CreditCard, Check, MessageCircle } from 'lucide-react-native';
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
    <Box className="mx-4 mt-4 rounded-t-3xl bg-background-0 px-4 pt-6 pb-8 -mt-6">
      <HStack className="justify-between items-start mb-2">
        <VStack space="2xs" className="flex-1">
          <Text size="xl" className="text-typography-950 font-bold">
            {car.title}
          </Text>
          <Text size="md" className="text-typography-500">
            {formatPrice(car.price)}
          </Text>
        </VStack>
        <HStack space="xs" className="items-center">
          <Text size="sm" className="font-semibold" style={{ color: colors.onboarding.orange }}>
            4.5/5
          </Text>
          <Text size="sm" style={{ color: colors.onboarding.orange }}>★</Text>
        </HStack>
      </HStack>

      <Text size="sm" className="text-typography-400 leading-5 mb-4" numberOfLines={3}>
        {description}
      </Text>
      <Pressable className="self-start mb-4">
        <Text size="sm" className="font-semibold" style={{ color: colors.accent }}>
          Ler mais...
        </Text>
      </Pressable>

      <HStack space="sm" className="flex-wrap mb-4">
        {FEATURES.map((feature) => (
          <Box
            key={feature}
            className="flex-row items-center px-3 py-2 rounded-lg border"
            style={{
              backgroundColor: colors.onboarding.orange,
              borderColor: colors.onboarding.orange,
            }}
          >
            <Check size={16} color={colors.white} strokeWidth={2.5} />
            <Text size="sm" className="text-white font-semibold ml-2">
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

      <Box className="flex-row flex-wrap mb-6">
        <Pressable
          onPress={onContactDealer}
          className="w-1/2 items-center py-4"
        >
          <MessageCircle size={24} color={colors.text.primary} strokeWidth={2} />
          <Text size="xs" className="text-typography-500 mt-1 text-center">
            Contatar vendedor
          </Text>
        </Pressable>
        <Pressable onPress={onCarDetails} className="w-1/2 items-center py-4">
          <Car size={24} color={colors.text.primary} strokeWidth={2} />
          <Text size="xs" className="text-typography-500 mt-1 text-center">
            Detalhes do carro
          </Text>
        </Pressable>
        <Box className="w-1/2 items-center py-4">
          <MapPin size={24} color={colors.text.primary} strokeWidth={2} />
          <Text size="xs" className="text-typography-500 mt-1 text-center">
            Localização
          </Text>
        </Box>
        <Pressable onPress={onEmiLoan} className="w-1/2 items-center py-4">
          <CreditCard size={24} color={colors.text.primary} strokeWidth={2} />
          <Text size="xs" className="text-typography-500 mt-1 text-center">
            Financiamento
          </Text>
        </Pressable>
      </Box>

      {renderActions ?? (
        onBuy && (
          <Pressable
            onPress={onBuy}
            className="py-4 rounded-xl items-center justify-center"
            style={{ backgroundColor: colors.onboarding.orange }}
          >
            <Text size="md" className="text-white font-bold">
              Comprar agora
            </Text>
          </Pressable>
        )
      )}
    </Box>
  );
}
