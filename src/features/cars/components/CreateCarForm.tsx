import React, { useMemo, useState } from 'react';
import { ScrollView, View } from 'react-native';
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
import { ImageUpload } from '@/shared/components/ui/image-upload';
import { ChevronDown, MapPin, Search } from 'lucide-react-native';
import { maskMoney } from '@/shared/utils/masks';
import { useColors } from '@/shared/theme';
import { CAR_BRANDS, CAR_FEATURES } from '../data/carFormOptions';

export interface CreateCarFormValues {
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
  imageUrl: string;
}

interface CreateCarFormProps {
  form: CreateCarFormValues;
  onChange: (values: Partial<CreateCarFormValues>) => void;
  onSubmit: () => void;
  isSubmitting: boolean;
  isValid: boolean;
}

function FormLabel({ children }: { children: string }) {
  return (
    <Text size="sm" className="text-typography-950 font-bold mb-2">
      {children}
    </Text>
  );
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

  const inputBg = { backgroundColor: colors.background.tertiary };

  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ padding: 24, paddingBottom: 100 }}
    >
      <VStack space="lg">
        {/* Title */}
        <VStack space="xs">
          <FormLabel>Título</FormLabel>
          <Input
            size="lg"
            variant="outline"
            className="rounded-xl"
            style={inputBg}
          >
            <InputField
              placeholder="Digite o título"
              value={form.title}
              onChangeText={(v) => onChange({ title: v })}
              placeholderTextColor={colors.text.placeholder}
            />
          </Input>
        </VStack>

        {/* Condition + Year */}
        <HStack space="md" className="items-end">
          <VStack space="xs" className="flex-1">
            <FormLabel>Condição</FormLabel>
            <RadioGroup
              value={form.condition}
              onChange={(v) => onChange({ condition: (v || 'used') as 'new' | 'used' })}
              className="flex-row gap-4"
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
          </VStack>
          <VStack space="xs" className="flex-1">
            <FormLabel>Ano</FormLabel>
            <Input size="lg" variant="outline" className="rounded-xl" style={inputBg}>
              <InputField
                placeholder="Digite o ano"
                value={form.year}
                onChangeText={(v) => onChange({ year: v.replace(/\D/g, '').slice(0, 4) })}
                keyboardType="number-pad"
                placeholderTextColor={colors.text.placeholder}
              />
            </Input>
          </VStack>
        </HStack>

        {/* Brand + Model */}
        <HStack space="md">
          <VStack space="xs" className="flex-1">
            <FormLabel>Marca</FormLabel>
            <Select
              selectedValue={form.brand}
              onValueChange={(v) => onChange({ brand: v ?? '' })}
            >
              <SelectTrigger
                size="lg"
                className="rounded-xl min-h-12"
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
          </VStack>
          <VStack space="xs" className="flex-1">
            <FormLabel>Modelo</FormLabel>
            <Input size="lg" variant="outline" className="rounded-xl" style={inputBg}>
              <InputField
                placeholder="Selecione o modelo"
                value={form.model}
                onChangeText={(v) => onChange({ model: v })}
                placeholderTextColor={colors.text.placeholder}
              />
            </Input>
          </VStack>
        </HStack>

        {/* Features */}
        <VStack space="xs">
          <FormLabel>Características</FormLabel>
          <Input size="lg" variant="outline" className="rounded-xl" style={inputBg}>
            <InputSlot className="pl-4">
              <Search size={18} color={colors.text.placeholder} strokeWidth={2} />
            </InputSlot>
            <InputField
              placeholder="Buscar"
              value={featureSearch}
              onChangeText={setFeatureSearch}
              placeholderTextColor={colors.text.placeholder}
              className="pl-3"
            />
          </Input>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginTop: 8 }}>
            {filteredFeatures.map((f) => (
              <Checkbox
                key={f}
                value={f}
                isChecked={form.features.includes(f)}
                onChange={() => toggleFeature(f)}
                size="md"
                className="w-[48%]"
              >
                <CheckboxIndicator>
                  <CheckboxIcon />
                </CheckboxIndicator>
                <CheckboxLabel>{f}</CheckboxLabel>
              </Checkbox>
            ))}
          </View>
        </VStack>

        {/* Location + Price */}
        <HStack space="md">
          <VStack space="xs" className="flex-1">
            <FormLabel>Localização</FormLabel>
            <Input size="lg" variant="outline" className="rounded-xl" style={inputBg}>
              <InputSlot className="pl-4">
                <MapPin size={18} color={colors.text.placeholder} strokeWidth={2} />
              </InputSlot>
              <InputField
                placeholder="Buscar localização"
                value={form.location}
                onChangeText={(v) => onChange({ location: v })}
                placeholderTextColor={colors.text.placeholder}
                className="pl-3"
              />
            </Input>
          </VStack>
          <VStack space="xs" className="flex-1">
            <FormLabel>Preço</FormLabel>
            <Input size="lg" variant="outline" className="rounded-xl" style={inputBg}>
              <InputField
                placeholder="Digite o preço"
                value={form.price}
                onChangeText={(v) => onChange({ price: maskMoney(v) })}
                keyboardType="numeric"
                placeholderTextColor={colors.text.placeholder}
              />
            </Input>
          </VStack>
        </HStack>

        {/* Mileage + Color (API required) */}
        <HStack space="md">
          <VStack space="xs" className="flex-1">
            <FormLabel>Quilometragem</FormLabel>
            <Input size="lg" variant="outline" className="rounded-xl" style={inputBg}>
              <InputField
                placeholder="Ex: 50000"
                value={form.mileage}
                onChangeText={(v) => onChange({ mileage: v.replace(/\D/g, '') })}
                keyboardType="number-pad"
                placeholderTextColor={colors.text.placeholder}
              />
            </Input>
          </VStack>
          <VStack space="xs" className="flex-1">
            <FormLabel>Cor</FormLabel>
            <Input size="lg" variant="outline" className="rounded-xl" style={inputBg}>
              <InputField
                placeholder="Ex: Preto"
                value={form.color}
                onChangeText={(v) => onChange({ color: v })}
                placeholderTextColor={colors.text.placeholder}
              />
            </Input>
          </VStack>
        </HStack>

        {/* Description */}
        <VStack space="xs">
          <FormLabel>Descrição</FormLabel>
          <Input size="lg" variant="outline" className="rounded-xl" style={inputBg}>
            <InputField
              placeholder="Escreva a descrição do seu carro"
              value={form.description}
              onChangeText={(v) => onChange({ description: v })}
              multiline
              numberOfLines={4}
              placeholderTextColor={colors.text.placeholder}
              className="min-h-[100px] py-3"
            />
          </Input>
        </VStack>

        {/* Upload */}
        <VStack space="xs">
          <FormLabel>Imagens</FormLabel>
          <ImageUpload
            value={form.imageUrl}
            onChange={(v) => onChange({ imageUrl: v ?? '' })}
            placeholder="Upload de imagens/vídeo"
            size="md"
            shape="rounded"
          />
        </VStack>

        {/* CTA Button */}
        <Pressable
          onPress={onSubmit}
          disabled={!isValid || isSubmitting}
          className="py-4 rounded-xl items-center mt-2"
          style={{
            backgroundColor: isValid ? '#FF5C00' : colors.background.tertiary,
          }}
        >
          <Text
            size="lg"
            className="font-bold"
            style={{ color: isValid ? colors.white : colors.text.placeholder }}
          >
            {isSubmitting ? 'Salvando...' : 'Vender seu carro'}
          </Text>
        </Pressable>
      </VStack>
    </ScrollView>
  );
}
