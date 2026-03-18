import React, { useMemo, useState } from 'react';
import { ScrollView, View, KeyboardAvoidingView, Platform } from 'react-native';
import { Box } from '@/shared/components/ui/box';
import { Text } from '@/shared/components/ui/text';
import { VStack } from '@/shared/components/ui/vstack';
import { HStack } from '@/shared/components/ui/hstack';
import { Pressable } from '@/shared/components/ui/pressable';
import { Input, InputField, InputSlot } from '@/shared/components/ui/input';
import {
  Select,
  SelectTrigger,
  SelectInput,
  SelectIcon,
  SelectPortal,
  SelectBackdrop,
  SelectContent,
  SelectItem,
} from '@/shared/components/ui/select';
import {
  RadioGroup,
  Radio,
  RadioIndicator,
  RadioLabel,
  RadioIcon,
} from '@/shared/components/ui/radio';
import {
  Checkbox,
  CheckboxIndicator,
  CheckboxLabel,
  CheckboxIcon,
} from '@/shared/components/ui/checkbox';
import { MultiImageUpload } from '@/shared/components/ui/multi-image-upload';
import { ChevronDown, MapPin, Search, Car, DollarSign, FileText } from 'lucide-react-native';
import { maskMoney } from '@/shared/utils/masks';
import { useColors } from '@/shared/theme';
import { Spinner } from '@/shared/components/ui/spinner';
import { CAR_BRANDS, CAR_FEATURES } from '../data/carFormOptions';

export interface CreateCarFormValues {
  imageUrls: string[];
  title: string;
  condition: 'new' | 'used';
  year: string;
  brand: string;
  model: string;
  features: string[];
  location: string;
  price: string;
  mileage: string;
  color: string;
  description: string;
}

interface CreateCarFormProps {
  form: CreateCarFormValues;
  onChange: (values: Partial<CreateCarFormValues>) => void;
  onSubmit: () => void;
  isSubmitting: boolean;
  isValid: boolean;
}


export function CreateCarForm({
  form,
  onChange,
  onSubmit,
  isSubmitting,
  isValid,
}: CreateCarFormProps) {
  const colors = useColors();
  const [featureSearch, setFeatureSearch] = useState('');

  const filteredFeatures = useMemo(() => {
    if (!featureSearch.trim()) return [...CAR_FEATURES];
    const q = featureSearch.toLowerCase();
    return CAR_FEATURES.filter((f) => f.toLowerCase().includes(q));
  }, [featureSearch]);

  const toggleFeature = (feature: string) => {
    const next = form.features.includes(feature)
      ? form.features.filter((f) => f !== feature)
      : [...form.features, feature];
    onChange({ features: next });
  };

  const cardStyle = {
    backgroundColor: colors.background.secondary,
    borderWidth: 1,
    borderColor: colors.background.tertiary,
  };

  const inputBg = { backgroundColor: colors.background.tertiary };

  const rowStyle = {
    borderBottomWidth: 1,
    borderBottomColor: colors.background.tertiary,
  };

  return (
    <KeyboardAvoidingView
      className="flex-1"
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}
    >
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 120 }}
        keyboardShouldPersistTaps="handled"
      >
        {/* Seção: Fotos (primeiro item) */}
        <Text size="sm" className="text-typography-500 font-medium mb-3 mt-4 px-1">
          Fotos do veículo
        </Text>
        <Box className="rounded-3xl overflow-hidden" style={cardStyle}>
          <View className="px-5 py-4">
            <MultiImageUpload
              value={form.imageUrls}
              onChange={(v) => onChange({ imageUrls: v })}
              placeholder="Adicionar fotos do carro"
              maxCount={10}
            />
          </View>
        </Box>

        {/* Seção: Informações básicas */}
        <Text size="sm" className="text-typography-500 font-medium mb-3 mt-6 px-1">
          Informações básicas
        </Text>
        <Box className="rounded-3xl overflow-hidden" style={cardStyle}>
          <View className="px-5 py-4" style={rowStyle}>
            <Text size="xs" className="text-typography-500 mb-2">Título do anúncio</Text>
            <Input size="lg" variant="outline" className="rounded-xl border-0" style={inputBg}>
              <InputSlot className="pl-3">
                <Car size={20} color={colors.text.secondary} strokeWidth={2} />
              </InputSlot>
              <InputField
                placeholder="Ex: Honda Civic 2020 completo"
                value={form.title}
                onChangeText={(v) => onChange({ title: v })}
                placeholderTextColor={colors.text.placeholder}
              />
            </Input>
          </View>
          <View className="px-5 py-4" style={rowStyle}>
            <Text size="xs" className="text-typography-500 mb-2">Condição</Text>
            <RadioGroup
              value={form.condition}
              onChange={(v) => onChange({ condition: (v || 'used') as 'new' | 'used' })}
              className="flex-row gap-6"
            >
              <Radio value="new" size="md">
                <RadioIndicator>
                  <RadioIcon />
                </RadioIndicator>
                <RadioLabel>Novo</RadioLabel>
              </Radio>
              <Radio value="used" size="md">
                <RadioIndicator>
                  <RadioIcon />
                </RadioIndicator>
                <RadioLabel>Usado</RadioLabel>
              </Radio>
            </RadioGroup>
          </View>
          <View className="px-5 py-4">
            <Text size="xs" className="text-typography-500 mb-2">Ano</Text>
            <Input size="lg" variant="outline" className="rounded-xl border-0" style={inputBg}>
              <InputField
                placeholder="Ex: 2024"
                value={form.year}
                onChangeText={(v) => onChange({ year: v.replace(/\D/g, '').slice(0, 4) })}
                keyboardType="number-pad"
                placeholderTextColor={colors.text.placeholder}
              />
            </Input>
          </View>
        </Box>

        {/* Seção: Dados do veículo */}
        <Text size="sm" className="text-typography-500 font-medium mb-3 mt-6 px-1">
          Dados do veículo
        </Text>
        <Box className="rounded-3xl overflow-hidden" style={cardStyle}>
          <View className="px-5 py-4" style={rowStyle}>
            <Text size="xs" className="text-typography-500 mb-2">Marca</Text>
            <Select
              selectedValue={form.brand}
              onValueChange={(v) => onChange({ brand: v ?? '' })}
            >
              <SelectTrigger
                size="lg"
                className="rounded-xl min-h-12 border-0"
                style={inputBg}
              >
                <SelectInput
                  placeholder="Selecione a marca"
                  placeholderTextColor={colors.text.placeholder}
                />
                <SelectIcon as={ChevronDown} />
              </SelectTrigger>
              <SelectPortal>
                <SelectBackdrop />
                <SelectContent>
                  {CAR_BRANDS.map((b) => (
                    <SelectItem key={b} label={b} value={b} />
                  ))}
                </SelectContent>
              </SelectPortal>
            </Select>
          </View>
          <View className="px-5 py-4" style={rowStyle}>
            <Text size="xs" className="text-typography-500 mb-2">Modelo</Text>
            <Input size="lg" variant="outline" className="rounded-xl border-0" style={inputBg}>
              <InputField
                placeholder="Ex: Civic"
                value={form.model}
                onChangeText={(v) => onChange({ model: v })}
                placeholderTextColor={colors.text.placeholder}
              />
            </Input>
          </View>
          <View className="px-5 py-4" style={rowStyle}>
            <Text size="xs" className="text-typography-500 mb-2">Quilometragem (km)</Text>
            <Input size="lg" variant="outline" className="rounded-xl border-0" style={inputBg}>
              <InputField
                placeholder="Ex: 50000"
                value={form.mileage}
                onChangeText={(v) => onChange({ mileage: v.replace(/\D/g, '') })}
                keyboardType="number-pad"
                placeholderTextColor={colors.text.placeholder}
              />
            </Input>
          </View>
          <View className="px-5 py-4">
            <Text size="xs" className="text-typography-500 mb-2">Cor</Text>
            <Input size="lg" variant="outline" className="rounded-xl border-0" style={inputBg}>
              <InputField
                placeholder="Ex: Preto"
                value={form.color}
                onChangeText={(v) => onChange({ color: v })}
                placeholderTextColor={colors.text.placeholder}
              />
            </Input>
          </View>
        </Box>

        {/* Seção: Características */}
        <Text size="sm" className="text-typography-500 font-medium mb-3 mt-6 px-1">
          Características (opcional)
        </Text>
        <Box className="rounded-3xl overflow-hidden" style={cardStyle}>
          <View className="px-5 py-4" style={rowStyle}>
            <Input size="lg" variant="outline" className="rounded-xl border-0" style={inputBg}>
              <InputSlot className="pl-3">
                <Search size={18} color={colors.text.secondary} strokeWidth={2} />
              </InputSlot>
              <InputField
                placeholder="Buscar características"
                value={featureSearch}
                onChangeText={setFeatureSearch}
                placeholderTextColor={colors.text.placeholder}
                className="pl-3"
              />
            </Input>
          </View>
          <View className="px-5 py-4">
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
              {filteredFeatures.map((f) => (
                <Checkbox
                  key={f}
                  value={f}
                  isChecked={form.features.includes(f)}
                  onChange={() => toggleFeature(f)}
                  size="md"
                  className="w-[47%]"
                >
                  <CheckboxIndicator>
                    <CheckboxIcon />
                  </CheckboxIndicator>
                  <CheckboxLabel>{f}</CheckboxLabel>
                </Checkbox>
              ))}
            </View>
          </View>
        </Box>

        {/* Seção: Localização e preço */}
        <Text size="sm" className="text-typography-500 font-medium mb-3 mt-6 px-1">
          Localização e preço
        </Text>
        <Box className="rounded-3xl overflow-hidden" style={cardStyle}>
          <View className="px-5 py-4" style={rowStyle}>
            <Text size="xs" className="text-typography-500 mb-2">Localização</Text>
            <Input size="lg" variant="outline" className="rounded-xl border-0" style={inputBg}>
              <InputSlot className="pl-3">
                <MapPin size={18} color={colors.text.secondary} strokeWidth={2} />
              </InputSlot>
              <InputField
                placeholder="Cidade ou região"
                value={form.location}
                onChangeText={(v) => onChange({ location: v })}
                placeholderTextColor={colors.text.placeholder}
                className="pl-3"
              />
            </Input>
          </View>
          <View className="px-5 py-4">
            <Text size="xs" className="text-typography-500 mb-2">Preço (R$)</Text>
            <Input size="lg" variant="outline" className="rounded-xl border-0" style={inputBg}>
              <InputSlot className="pl-3">
                <DollarSign size={18} color={colors.text.secondary} strokeWidth={2} />
              </InputSlot>
              <InputField
                placeholder="Ex: 85.000"
                value={form.price}
                onChangeText={(v) => onChange({ price: maskMoney(v) })}
                keyboardType="numeric"
                placeholderTextColor={colors.text.placeholder}
                className="pl-3"
              />
            </Input>
          </View>
        </Box>

        {/* Seção: Descrição */}
        <Text size="sm" className="text-typography-500 font-medium mb-3 mt-6 px-1">
          Descrição (opcional)
        </Text>
        <Box className="rounded-3xl overflow-hidden" style={cardStyle}>
          <View className="px-5 py-4">
            <Input size="lg" variant="outline" className="rounded-xl border-0" style={inputBg}>
              <InputSlot className="pl-3 self-start pt-3">
                <FileText size={18} color={colors.text.secondary} strokeWidth={2} />
              </InputSlot>
              <InputField
                placeholder="Descreva o veículo, histórico de manutenção, etc."
                value={form.description}
                onChangeText={(v) => onChange({ description: v })}
                multiline
                numberOfLines={4}
                placeholderTextColor={colors.text.placeholder}
                className="min-h-[100px] py-3 pl-3"
              />
            </Input>
          </View>
        </Box>

        {/* CTA */}
        <Pressable
          onPress={onSubmit}
          disabled={!isValid || isSubmitting}
          className="mt-8 py-4 rounded-2xl items-center justify-center overflow-hidden"
          style={{
            backgroundColor: isValid ? colors.accent : colors.background.tertiary,
            shadowColor: isValid ? colors.accent : 'transparent',
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: isValid ? 0.3 : 0,
            shadowRadius: 8,
            elevation: isValid ? 6 : 0,
          }}
        >
          {isSubmitting ? (
            <HStack space="sm" className="items-center">
              <Spinner size="small" color={colors.white} />
              <Text size="md" className="font-bold text-white">
                Publicando...
              </Text>
            </HStack>
          ) : (
            <Text
              size="md"
              className="font-bold"
              style={{ color: isValid ? colors.white : colors.text.placeholder }}
            >
              Publicar anúncio
            </Text>
          )}
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
