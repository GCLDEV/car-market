import React, { useState } from 'react';
import { ScrollView } from 'react-native';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import { Box } from '@/shared/components/ui/box';
import { Text } from '@/shared/components/ui/text';
import { VStack } from '@/shared/components/ui/vstack';
import { HStack } from '@/shared/components/ui/hstack';
import { Pressable } from '@/shared/components/ui/pressable';
import { Input, InputField } from '@/shared/components/ui/input';
import { SafeAreaView } from '@/shared/components/ui/safe-area-view';
import { ArrowLeft } from 'lucide-react-native';
import { useAuthStore } from '@/features/auth/stores/authStore';
import { carsService } from '../services/carsService';
import { ImageUpload } from '@/shared/components/ui/image-upload';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useColors } from '@/shared/theme';

interface CreateCarScreenProps {
  onSuccess: () => void;
  onBack: () => void;
}

export function CreateCarScreen({ onSuccess, onBack }: CreateCarScreenProps) {
  const queryClient = useQueryClient();
  const colors = useColors();
  const user = useAuthStore((s) => s.user);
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

  const createMutation = useMutation({
    mutationFn: async () => {
      if (!user?.id) throw new Error('Usuário não autenticado');
      const { data } = await carsService.create({
        title: form.title.trim(),
        brand: form.brand.trim(),
        model: form.model.trim(),
        year: parseInt(form.year, 10),
        price:
          parseFloat(
            form.price.replace(/\./g, '').replace(',', '.') || '0'
          ) || 0,
        mileage: parseInt(form.mileage, 10) || 0,
        color: form.color.trim(),
        description: form.description.trim() || undefined,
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

  const handleSubmit = () => {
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
  };

  const update = (key: keyof typeof form) => (value: string) =>
    setForm((p) => ({ ...p, [key]: value }));

  const isValid =
    form.title.trim() &&
    form.brand.trim() &&
    form.model.trim() &&
    form.year &&
    (parseFloat(
      form.price.replace(/\./g, '').replace(',', '.') || '0'
    ) || 0) > 0 &&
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
            Novo anúncio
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
              disabled={!isValid || createMutation.isPending}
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
                {createMutation.isPending ? 'Salvando...' : 'Publicar anúncio'}
              </Text>
            </Pressable>
            {createMutation.isError && (
              <Text size="sm" className="text-error-500 text-center">
                Erro ao publicar. Tente novamente.
              </Text>
            )}
          </VStack>
        </Animated.View>
      </ScrollView>
    </SafeAreaView>
  );
}
