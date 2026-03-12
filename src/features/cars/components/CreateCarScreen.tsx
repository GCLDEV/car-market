import React, { useState, useCallback } from 'react';
import { SafeAreaView } from '@/shared/components/ui/safe-area-view';
import { HStack } from '@/shared/components/ui/hstack';
import { Text } from '@/shared/components/ui/text';
import { Pressable } from '@/shared/components/ui/pressable';
import { ArrowLeft } from 'lucide-react-native';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import { useAuthStore } from '@/features/auth/stores/authStore';
import { carsService } from '../services/carsService';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useColors } from '@/shared/theme';
import { parsePriceToNumber } from '@/shared/utils/formatPrice';
import {
  CreateCarForm,
  type CreateCarFormValues,
} from './CreateCarForm';

interface CreateCarScreenProps {
  onSuccess: () => void;
  onBack: () => void;
}

const INITIAL_FORM: CreateCarFormValues = {
  title: '',
  condition: 'used',
  year: '',
  brand: '',
  model: '',
  features: [],
  location: '',
  price: '',
  mileage: '',
  color: '',
  description: '',
  imageUrl: '',
};

export function CreateCarScreen({ onSuccess, onBack }: CreateCarScreenProps) {
  const queryClient = useQueryClient();
  const colors = useColors();
  const user = useAuthStore((s) => s.user);
  const [form, setForm] = useState<CreateCarFormValues>(INITIAL_FORM);

  const createMutation = useMutation({
    mutationFn: async () => {
      if (!user?.id) throw new Error('Usuário não autenticado');
      const descriptionParts: string[] = [];
      if (form.condition) {
        descriptionParts.push(`Condição: ${form.condition === 'new' ? 'Novo' : 'Usado'}`);
      }
      if (form.location.trim()) {
        descriptionParts.push(`Localização: ${form.location.trim()}`);
      }
      if (form.features.length > 0) {
        descriptionParts.push(`Características: ${form.features.join(', ')}`);
      }
      if (form.description.trim()) {
        descriptionParts.push(form.description.trim());
      }
      const fullDescription = descriptionParts.join('. ');

      const { data } = await carsService.create({
        title: form.title.trim(),
        brand: form.brand.trim(),
        model: form.model.trim(),
        year: parseInt(form.year, 10),
        price: parsePriceToNumber(form.price) || 0,
        mileage: parseInt(form.mileage, 10) || 0,
        color: form.color.trim(),
        description: fullDescription || undefined,
        imageUrl: form.imageUrl.trim() || undefined,
        userId: user.id,
      });
      return data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cars', 'my'] });
      onSuccess();
    },
  });

  const handleSubmit = useCallback(() => {
    if (
      !form.title.trim() ||
      !form.brand.trim() ||
      !form.model.trim() ||
      !form.year ||
      !form.price ||
      !form.mileage ||
      !form.color.trim()
    ) {
      return;
    }
    createMutation.mutate();
  }, [form, createMutation]);

  const handleChange = useCallback((values: Partial<CreateCarFormValues>) => {
    setForm((p) => ({ ...p, ...values }));
  }, []);

  const isValid =
    form.title.trim() &&
    form.brand.trim() &&
    form.model.trim() &&
    form.year &&
    parsePriceToNumber(form.price) > 0 &&
    parseInt(form.mileage, 10) >= 0 &&
    form.color.trim();

  return (
    <SafeAreaView className="flex-1 bg-background-0">
      <Animated.View entering={FadeInDown.duration(400).springify().damping(18)}>
        <HStack className="items-center px-4 py-4 border-b border-outline-100">
          <Pressable onPress={onBack} className="p-2 mr-2">
            <ArrowLeft size={24} color={colors.text.secondary} strokeWidth={2} />
          </Pressable>
          <Text size="md" className="text-typography-950 font-semibold">
            Novo anúncio
          </Text>
        </HStack>
      </Animated.View>

      <Animated.View
        entering={FadeInUp.duration(400).delay(100).springify().damping(18)}
        className="flex-1"
      >
        <CreateCarForm
          form={form}
          onChange={handleChange}
          onSubmit={handleSubmit}
          isSubmitting={createMutation.isPending}
          isValid={!!isValid}
        />
      </Animated.View>

      {createMutation.isError && (
        <Text size="sm" className="text-error-500 text-center px-4 py-2">
          Erro ao publicar. Tente novamente.
        </Text>
      )}
    </SafeAreaView>
  );
}
