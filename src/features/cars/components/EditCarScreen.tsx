import React, { useEffect, useState } from 'react';
import { ScrollView, Alert } from 'react-native';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import { Box } from '@/shared/components/ui/box';
import { Text } from '@/shared/components/ui/text';
import { VStack } from '@/shared/components/ui/vstack';
import { HStack } from '@/shared/components/ui/hstack';
import { Pressable } from '@/shared/components/ui/pressable';
import { Input, InputField } from '@/shared/components/ui/input';
import { SafeAreaView } from '@/shared/components/ui/safe-area-view';
import { ArrowLeft } from 'lucide-react-native';
import { carsService } from '../services/carsService';
import { ImageUpload } from '@/shared/components/ui/image-upload';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useColors } from '@/shared/theme';
import type { Car } from '../types';

interface EditCarScreenProps {
  car: Car;
  onSuccess: () => void;
  onBack: () => void;
}

export function EditCarScreen({ car, onSuccess, onBack }: EditCarScreenProps) {
  const queryClient = useQueryClient();
  const colors = useColors();
  const [form, setForm] = useState({
    title: '',
    brand: '',
    model: '',
    year: '',
    price: '',
    mileage: '',
    color: '',
    description: '',
    imageUrl: '',
  });

  useEffect(() => {
    const priceVal = car.price;
    const priceStr =
      typeof priceVal === 'number'
        ? String(priceVal)
        : typeof priceVal === 'string'
          ? priceVal
          : '';
    setForm({
      title: car.title ?? '',
      brand: car.brand ?? '',
      model: car.model ?? '',
      year: String(car.year ?? ''),
      price: priceStr,
      mileage: String(car.mileage ?? ''),
      color: car.color ?? '',
      description: car.description ?? '',
      imageUrl: car.imageUrl ?? '',
    });
  }, [car]);

  const parsePrice = (value: string): number => {
    const s = value.trim() || '0';
    if (/,/.test(s)) {
      return parseFloat(s.replace(/\./g, '').replace(',', '.')) || 0;
    }
    return parseFloat(s) || 0;
  };

  const updateMutation = useMutation({
    mutationFn: async () => {
      const payload = {
        title: form.title.trim(),
        brand: form.brand.trim(),
        model: form.model.trim(),
        year: parseInt(form.year, 10),
        price: parsePrice(form.price),
        mileage: parseInt(form.mileage, 10) || 0,
        color: form.color.trim(),
        description: form.description.trim() || undefined,
        imageUrl: form.imageUrl.trim() || undefined,
      };
      const { data } = await carsService.update(car.id, payload);
      return data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cars'] });
      onSuccess();
    },
  });

  const handleSubmit = () => {
    if (
      !form.title.trim() ||
      !form.brand.trim() ||
      !form.model.trim() ||
      !form.year ||
      !form.price ||
      form.mileage === '' ||
      form.mileage === undefined ||
      !form.color.trim()
    ) {
      return;
    }
    updateMutation.mutate();
  };

  const update = (key: keyof typeof form) => (value: string) =>
    setForm((p) => ({ ...p, [key]: value }));

  const isValid =
    form.title.trim() &&
    form.brand.trim() &&
    form.model.trim() &&
    form.year &&
    parsePrice(form.price) > 0 &&
    parseInt(form.mileage, 10) >= 0 &&
    form.color.trim();

  return (
    <SafeAreaView className="flex-1 bg-background-0">
      <Animated.View
        entering={FadeInDown.duration(400).springify().damping(18)}
      >
        <HStack className="items-center px-4 py-4 border-b border-outline-100">
          <Pressable onPress={onBack} className="p-2 mr-2">
            <ArrowLeft size={24} color={colors.text.secondary} strokeWidth={2} />
          </Pressable>
          <Text size="md" className="text-typography-950 font-semibold">
            Editar anúncio
          </Text>
        </HStack>
      </Animated.View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ padding: 16, paddingBottom: 32 }}
      >
        <Animated.View
          entering={FadeInUp.duration(400).delay(100).springify().damping(18)}
        >
          <VStack space="md">
            <Input size="lg" variant="outline" className="rounded-xl">
              <InputField
                placeholder="Título do anúncio"
                value={form.title}
                onChangeText={update('title')}
                placeholderTextColor={colors.text.placeholder}
              />
            </Input>
            <HStack space="sm">
              <Input size="lg" variant="outline" className="flex-1 rounded-xl">
                <InputField
                  placeholder="Marca"
                  value={form.brand}
                  onChangeText={update('brand')}
                  placeholderTextColor={colors.text.placeholder}
                />
              </Input>
              <Input size="lg" variant="outline" className="flex-1 rounded-xl">
                <InputField
                  placeholder="Modelo"
                  value={form.model}
                  onChangeText={update('model')}
                  placeholderTextColor={colors.text.placeholder}
                />
              </Input>
            </HStack>
            <HStack space="sm">
              <Input size="lg" variant="outline" className="flex-1 rounded-xl">
                <InputField
                  placeholder="Ano"
                  value={form.year}
                  onChangeText={update('year')}
                  keyboardType="number-pad"
                  placeholderTextColor={colors.text.placeholder}
                />
              </Input>
              <Input size="lg" variant="outline" className="flex-1 rounded-xl">
                <InputField
                  placeholder="Cor"
                  value={form.color}
                  onChangeText={update('color')}
                  placeholderTextColor={colors.text.placeholder}
                />
              </Input>
            </HStack>
            <HStack space="sm">
              <Input size="lg" variant="outline" className="flex-1 rounded-xl">
                <InputField
                  placeholder="Preço (R$)"
                  value={form.price}
                  onChangeText={update('price')}
                  keyboardType="decimal-pad"
                  placeholderTextColor={colors.text.placeholder}
                />
              </Input>
              <Input size="lg" variant="outline" className="flex-1 rounded-xl">
                <InputField
                  placeholder="Quilometragem"
                  value={form.mileage}
                  onChangeText={update('mileage')}
                  keyboardType="number-pad"
                  placeholderTextColor={colors.text.placeholder}
                />
              </Input>
            </HStack>
            <Input size="lg" variant="outline" className="rounded-xl">
              <InputField
                placeholder="Descrição (opcional)"
                value={form.description}
                onChangeText={update('description')}
                multiline
                numberOfLines={3}
                placeholderTextColor={colors.text.placeholder}
              />
            </Input>
            <VStack space="xs">
              <Text size="sm" className="text-typography-500 ml-1">
                Imagem do carro (opcional)
              </Text>
              <ImageUpload
                value={form.imageUrl}
                onChange={update('imageUrl')}
                placeholder="Adicionar foto do carro"
                size="md"
                shape="rounded"
              />
            </VStack>

            <Pressable
              onPress={handleSubmit}
              disabled={!isValid || updateMutation.isPending}
              className="py-4 rounded-xl items-center mt-4"
              style={{
                backgroundColor: isValid ? colors.accent : colors.background.tertiary,
              }}
            >
              <Text
                size="md"
                className="font-bold"
                style={{ color: isValid ? colors.white : colors.text.placeholder }}
              >
                {updateMutation.isPending ? 'Salvando...' : 'Salvar alterações'}
              </Text>
            </Pressable>
            {updateMutation.isError && (
              <Text size="sm" className="text-error-500 text-center">
                {(() => {
                  const err = updateMutation.error as { response?: { data?: { message?: string | string[] } }; message?: string };
                  const msg = err?.response?.data?.message ?? err?.message;
                  return msg ? (Array.isArray(msg) ? msg.join('; ') : String(msg)) : 'Erro ao salvar. Tente novamente.';
                })()}
              </Text>
            )}
          </VStack>
        </Animated.View>
      </ScrollView>
    </SafeAreaView>
  );
}
