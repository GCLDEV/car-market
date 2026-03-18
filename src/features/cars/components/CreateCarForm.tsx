import React, { useMemo, useState } from 'react';
import {
  ScrollView,
  View,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
} from 'react-native';
import { Box } from '@/shared/components/ui/box';
import { Text } from '@/shared/components/ui/text';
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
import { MultiImageUpload } from '@/shared/components/ui/multi-image-upload';
import {
  ChevronDown,
  MapPin,
  Search,
  Car,
  DollarSign,
  FileText,
  Images,
  Info,
  Settings,
  Tag,
  MapPinned,
} from 'lucide-react-native';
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

function SectionHeader({
  icon: Icon,
  title,
  subtitle,
  colors,
  first,
}: {
  icon: React.ElementType;
  title: string;
  subtitle?: string;
  colors: ReturnType<typeof useColors>;
  first?: boolean;
}) {
  return (
    <View style={{ marginTop: first ? 20 : 24, marginBottom: 16 }}>
      <HStack className="items-center" space="sm">
      <Box
        className="w-10 h-10 rounded-2xl items-center justify-center"
        style={{ backgroundColor: colors.accentMuted }}
      >
        <Icon size={20} color={colors.accent} strokeWidth={2} />
      </Box>
      <Box>
        <Text size="lg" className="font-bold" style={{ color: colors.text.primary }}>
          {title}
        </Text>
        {subtitle && (
          <Text size="xs" className="text-typography-500 mt-0.5">
            {subtitle}
          </Text>
        )}
      </Box>
    </HStack>
    </View>
  );
}

function FormField({
  label,
  children,
  colors,
}: {
  label: string;
  children: React.ReactNode;
  colors: ReturnType<typeof useColors>;
}) {
  return (
    <View style={styles.field}>
      <Text size="xs" className="font-medium mb-2" style={{ color: colors.text.muted }}>
        {label}
      </Text>
      {children}
    </View>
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

  const cardStyle = {
    backgroundColor: colors.background.secondary,
    borderRadius: 20,
    padding: 20,
    ...Platform.select({
      ios: {
        shadowColor: colors.black,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.06,
        shadowRadius: 12,
      },
      android: { elevation: 4 },
    }),
    borderWidth: 1,
    borderColor: colors.background.tertiary,
  };

  const inputStyle = {
    backgroundColor: colors.background.tertiary,
    borderRadius: 14,
    borderWidth: 0,
  };

  return (
    <KeyboardAvoidingView
      className="flex-1"
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}
    >
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 140 }}
        keyboardShouldPersistTaps="handled"
      >
        {/* Fotos */}
        <SectionHeader
          icon={Images}
          title="Fotos do veículo"
          subtitle="A primeira foto será a capa do anúncio"
          colors={colors}
          first
        />
        <Box style={cardStyle}>
          <MultiImageUpload
            value={form.imageUrls}
            onChange={(v) => onChange({ imageUrls: v })}
            placeholder="Adicionar fotos"
            maxCount={10}
          />
        </Box>

        {/* Informações básicas */}
        <SectionHeader
          icon={Info}
          title="Informações básicas"
          subtitle="Título e condição do veículo"
          colors={colors}
        />
        <Box style={cardStyle}>
          <FormField label="Título do anúncio" colors={colors}>
            <Input size="lg" variant="outline" className="rounded-2xl h-12 border-0" style={inputStyle}>
              <InputSlot className="pl-4">
                <Car size={20} color={colors.accent} strokeWidth={2} />
              </InputSlot>
              <InputField
                placeholder="Ex: Honda Civic 2020 completo"
                value={form.title}
                onChangeText={(v) => onChange({ title: v })}
                placeholderTextColor={colors.text.placeholder}
              />
            </Input>
          </FormField>

          <FormField label="Condição" colors={colors}>
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <Pressable
                onPress={() => onChange({ condition: 'new' })}
                style={[
                  styles.segmentedButton,
                  {
                    backgroundColor:
                      form.condition === 'new' ? colors.accent : colors.background.tertiary,
                  },
                ]}
              >
                <Text
                  size="sm"
                  className="font-semibold"
                  style={{
                    color: form.condition === 'new' ? colors.white : colors.text.secondary,
                  }}
                >
                  Novo
                </Text>
              </Pressable>
              <Pressable
                onPress={() => onChange({ condition: 'used' })}
                style={[
                  styles.segmentedButton,
                  {
                    backgroundColor:
                      form.condition === 'used' ? colors.accent : colors.background.tertiary,
                  },
                ]}
              >
                <Text
                  size="sm"
                  className="font-semibold"
                  style={{
                    color: form.condition === 'used' ? colors.white : colors.text.secondary,
                  }}
                >
                  Usado
                </Text>
              </Pressable>
            </View>
          </FormField>

          <FormField label="Ano" colors={colors}>
            <Input size="lg" variant="outline" className="rounded-2xl h-12 border-0" style={inputStyle}>
              <InputField
                placeholder="Ex: 2024"
                value={form.year}
                onChangeText={(v) => onChange({ year: v.replace(/\D/g, '').slice(0, 4) })}
                keyboardType="number-pad"
                placeholderTextColor={colors.text.placeholder}
              />
            </Input>
          </FormField>
        </Box>

        {/* Dados do veículo */}
        <SectionHeader
          icon={Settings}
          title="Dados do veículo"
          subtitle="Marca, modelo e especificações"
          colors={colors}
        />
        <Box style={cardStyle}>
          <FormField label="Marca" colors={colors}>
            <Select
              selectedValue={form.brand}
              onValueChange={(v) => onChange({ brand: v ?? '' })}
            >
              <SelectTrigger
                size="lg"
                className="rounded-2xl min-h-12 border-0"
                style={inputStyle}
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
          </FormField>

          <FormField label="Modelo" colors={colors}>
            <Input size="lg" variant="outline" className="rounded-2xl h-12 border-0" style={inputStyle}>
              <InputField
                placeholder="Ex: Civic"
                value={form.model}
                onChangeText={(v) => onChange({ model: v })}
                placeholderTextColor={colors.text.placeholder}
              />
            </Input>
          </FormField>

          <View style={{ flexDirection: 'row', gap: 12 }}>
            <View style={{ flex: 1 }}>
              <FormField label="Quilometragem (km)" colors={colors}>
                <Input
                  size="lg"
                  variant="outline"
                  className="rounded-2xl h-12 border-0"
                  style={inputStyle}
                >
                  <InputField
                    placeholder="50.000"
                    value={form.mileage}
                    onChangeText={(v) => onChange({ mileage: v.replace(/\D/g, '') })}
                    keyboardType="number-pad"
                    placeholderTextColor={colors.text.placeholder}
                  />
                </Input>
              </FormField>
            </View>
            <View style={{ flex: 1 }}>
              <FormField label="Cor" colors={colors}>
                <Input
                  size="lg"
                  variant="outline"
                  className="rounded-2xl h-12 border-0"
                  style={inputStyle}
                >
                  <InputField
                    placeholder="Preto"
                    value={form.color}
                    onChangeText={(v) => onChange({ color: v })}
                    placeholderTextColor={colors.text.placeholder}
                  />
                </Input>
              </FormField>
            </View>
          </View>
        </Box>

        {/* Características */}
        <SectionHeader
          icon={Tag}
          title="Características"
          subtitle="Opcional • Selecione os itens de série"
          colors={colors}
        />
        <Box style={cardStyle}>
          <FormField label="Buscar" colors={colors}>
            <Input size="lg" variant="outline" className="rounded-2xl h-12 border-0" style={inputStyle}>
              <InputSlot className="pl-4">
                <Search size={18} color={colors.accent} strokeWidth={2} />
              </InputSlot>
              <InputField
                placeholder="Filtrar características..."
                value={featureSearch}
                onChangeText={setFeatureSearch}
                placeholderTextColor={colors.text.placeholder}
                className="pl-3"
              />
            </Input>
          </FormField>
          <View style={styles.chipGrid}>
            {filteredFeatures.map((f) => {
              const selected = form.features.includes(f);
              return (
                <Pressable
                  key={f}
                  onPress={() => toggleFeature(f)}
                  style={[
                    styles.chip,
                    {
                      backgroundColor: selected ? colors.accentMuted : colors.background.tertiary,
                      borderColor: selected ? colors.accent : colors.background.tertiary,
                      borderWidth: selected ? 1.5 : 1,
                    },
                  ]}
                >
                  <Text
                    size="sm"
                    className="font-medium"
                    style={{ color: selected ? colors.accent : colors.text.secondary }}
                  >
                    {f}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </Box>

        {/* Localização e preço */}
        <SectionHeader
          icon={MapPinned}
          title="Localização e preço"
          subtitle="Onde está e quanto custa"
          colors={colors}
        />
        <Box style={cardStyle}>
          <FormField label="Localização" colors={colors}>
            <Input size="lg" variant="outline" className="rounded-2xl h-12 border-0" style={inputStyle}>
              <InputSlot className="pl-4">
                <MapPin size={18} color={colors.accent} strokeWidth={2} />
              </InputSlot>
              <InputField
                placeholder="Cidade ou região"
                value={form.location}
                onChangeText={(v) => onChange({ location: v })}
                placeholderTextColor={colors.text.placeholder}
                className="pl-3"
              />
            </Input>
          </FormField>

          <FormField label="Preço (R$)" colors={colors}>
            <Input
              size="lg"
              variant="outline"
              className="rounded-2xl h-14 border-0"
              style={{
                ...inputStyle,
                borderWidth: 2,
                borderColor: form.price ? colors.accentMuted : 'transparent',
              }}
            >
              <InputSlot className="pl-4">
                <DollarSign size={22} color={colors.accent} strokeWidth={2} />
              </InputSlot>
              <InputField
                placeholder="85.000"
                value={form.price}
                onChangeText={(v) => onChange({ price: maskMoney(v) })}
                keyboardType="numeric"
                placeholderTextColor={colors.text.placeholder}
                className="pl-3 text-lg font-bold"
              />
            </Input>
          </FormField>
        </Box>

        {/* Descrição */}
        <SectionHeader
          icon={FileText}
          title="Descrição"
          subtitle="Opcional • Conte mais sobre o veículo"
          colors={colors}
        />
        <Box style={cardStyle}>
          <FormField label="Detalhes adicionais" colors={colors}>
            <Input size="lg" variant="outline" className="rounded-2xl border-0" style={inputStyle}>
              <InputSlot className="pl-4 self-start pt-4">
                <FileText size={18} color={colors.accent} strokeWidth={2} />
              </InputSlot>
              <InputField
                placeholder="Histórico de manutenção, itens inclusos, motivo da venda..."
                value={form.description}
                onChangeText={(v) => onChange({ description: v })}
                multiline
                numberOfLines={4}
                placeholderTextColor={colors.text.placeholder}
                className="min-h-[100px] py-4 pl-3"
              />
            </Input>
          </FormField>
        </Box>

        {/* CTA */}
        <Pressable
          onPress={onSubmit}
          disabled={!isValid || isSubmitting}
          style={[
            styles.cta,
            {
              backgroundColor: isValid ? colors.accent : colors.background.tertiary,
              ...Platform.select({
                ios: {
                  shadowColor: isValid ? colors.accent : 'transparent',
                  shadowOffset: { width: 0, height: 6 },
                  shadowOpacity: isValid ? 0.4 : 0,
                  shadowRadius: 12,
                },
                android: { elevation: isValid ? 8 : 2 },
              }),
            },
          ]}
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

const styles = StyleSheet.create({
  field: {
    marginBottom: 20,
  },
  segmentedButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 14,
    alignItems: 'center',
    backgroundColor: 'rgba(128,128,128,0.1)',
  },
  chip: {
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  chipGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginTop: 8,
  },
  cta: {
    marginTop: 32,
    paddingVertical: 18,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
