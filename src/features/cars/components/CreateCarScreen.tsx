import React, { useState, useCallback } from 'react';
import { Box } from '@/shared/components/ui/box';
import { SafeAreaView } from '@/shared/components/ui/safe-area-view';
import { Text } from '@/shared/components/ui/text';
import { CreateCarHeader } from './CreateCarHeader';
import { useAuthStore } from '@/features/auth/stores/authStore';
import { carsService } from '../services/carsService';
import { useMutation, useQueryClient } from '@tanstack/react-query';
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
  imageUrls: [],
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
};

export function CreateCarScreen({ onSuccess, onBack }: CreateCarScreenProps) {
  const queryClient = useQueryClient();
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
        imageUrl: form.imageUrls[0]?.trim() || undefined,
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
      <CreateCarHeader onBack={onBack} />

      <Box className="flex-1">
        {createMutation.isError && (
          <Box
            className="mx-4 mt-4 px-5 py-4 rounded-2xl"
            style={{
              backgroundColor: 'rgba(239, 68, 68, 0.08)',
              borderWidth: 1,
              borderColor: 'rgba(239, 68, 68, 0.2)',
            }}
          >
            <Text size="sm" className="text-error-500 text-center">
              Erro ao publicar. Tente novamente.
            </Text>
          </Box>
        )}
        <CreateCarForm
          form={form}
          onChange={handleChange}
          onSubmit={handleSubmit}
          isSubmitting={createMutation.isPending}
          isValid={!!isValid}
        />
      </Box>
    </SafeAreaView>
  );
}
