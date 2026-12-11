import React from 'react';
import {
  Modal,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  View,
  TouchableOpacity,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Box } from '@/shared/components/ui/box';
import { Text } from '@/shared/components/ui/text';
import { HStack } from '@/shared/components/ui/hstack';
import { Input, InputField, InputSlot } from '@/shared/components/ui/input';
import { Pressable } from '@/shared/components/ui/pressable';
import { X, Search, Calendar, DollarSign, SlidersHorizontal, Tag } from 'lucide-react-native';
import { maskMoney } from '@/shared/utils/masks';
import { parsePriceToNumber } from '@/shared/utils/formatPrice';
import { useColors } from '@/shared/theme';
import type { CarFilters } from '../types';

const STATUS_OPTIONS: { value: CarFilters['status']; label: string }[] = [
  { value: undefined, label: 'Todos' },
  { value: 'ACTIVE', label: 'Ativo' },
  { value: 'PAUSED', label: 'Pausado' },
  { value: 'SOLD', label: 'Vendido' },
  { value: 'INACTIVE', label: 'Inativo' },
];

const CURRENT_YEAR = new Date().getFullYear();

interface CarFiltersModalProps {
  visible: boolean;
  onClose: () => void;
  filters: CarFilters;
  onApply: (filters: CarFilters) => void;
}

export function CarFiltersModal({ visible, onClose, filters, onApply }: CarFiltersModalProps) {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const [brand, setBrand] = React.useState(filters.brand ?? '');
  const [model, setModel] = React.useState(filters.model ?? '');
  const [yearMin, setYearMin] = React.useState(filters.yearMin?.toString() ?? '');
  const [yearMax, setYearMax] = React.useState(filters.yearMax?.toString() ?? '');
  const [priceMin, setPriceMin] = React.useState(
    filters.priceMin ? maskMoney(String(filters.priceMin * 100)) : '',
  );
  const [priceMax, setPriceMax] = React.useState(
    filters.priceMax ? maskMoney(String(filters.priceMax * 100)) : '',
  );
  const [status, setStatus] = React.useState<CarFilters['status']>(filters.status);

  React.useEffect(() => {
    if (visible) {
      setBrand(filters.brand ?? '');
      setModel(filters.model ?? '');
      setYearMin(filters.yearMin?.toString() ?? '');
      setYearMax(filters.yearMax?.toString() ?? '');
      setPriceMin(filters.priceMin ? maskMoney(String(filters.priceMin * 100)) : '');
      setPriceMax(filters.priceMax ? maskMoney(String(filters.priceMax * 100)) : '');
      setStatus(filters.status);
    }
  }, [visible, filters]);

  const handleApply = () => {
    const yearMinNum = yearMin ? parseInt(yearMin, 10) : undefined;
    const yearMaxNum = yearMax ? parseInt(yearMax, 10) : undefined;

    onApply({
      brand: brand.trim() || undefined,
      model: model.trim() || undefined,
      yearMin: yearMinNum && !isNaN(yearMinNum) ? yearMinNum : undefined,
      yearMax: yearMaxNum && !isNaN(yearMaxNum) ? yearMaxNum : undefined,
      priceMin: priceMin ? Math.round(parsePriceToNumber(priceMin)) : undefined,
      priceMax: priceMax ? Math.round(parsePriceToNumber(priceMax)) : undefined,
      status,
      page: 1,
      limit: 20,
    });
    onClose();
  };

  const handleClear = () => {
    setBrand('');
    setModel('');
    setYearMin('');
    setYearMax('');
    setPriceMin('');
    setPriceMax('');
    setStatus(undefined);
    onApply({
      brand: undefined,
      model: undefined,
      yearMin: undefined,
      yearMax: undefined,
      priceMin: undefined,
      priceMax: undefined,
      status: undefined,
      page: 1,
      limit: 20,
    });
    onClose();
  };

  const cardStyle = {
    backgroundColor: colors.background.secondary,
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: colors.background.tertiary,
  };

  const inputStyle = {
    backgroundColor: colors.background.tertiary,
    borderRadius: 14,
    borderWidth: 0,
  };

  function SectionHeader({
    icon: Icon,
    title,
    subtitle,
    first,
  }: {
    icon: React.ElementType;
    title: string;
    subtitle?: string;
    first?: boolean;
  }) {
    return (
      <View style={{ marginTop: first ? 20 : 24, marginBottom: 16 }}>
        <HStack className="items-center" style={{ gap: 12 }}>
          <Box
            style={{
              width: 40,
              height: 40,
              borderRadius: 14,
              backgroundColor: colors.accentMuted,
              borderWidth: 1,
              borderColor: colors.background.tertiary,
              alignItems: 'center',
              justifyContent: 'center',
            }}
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

  function FormField({ label, children }: { label: string; children: React.ReactNode }) {
    return (
      <View style={{ marginBottom: 20 }}>
        <Text size="xs" className="font-medium mb-2" style={{ color: colors.text.muted }}>
          {label}
        </Text>
        {children}
      </View>
    );
  }

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1, backgroundColor: colors.background.primary }}
      >
        <View style={{ flex: 1, backgroundColor: colors.background.primary }}>
          {/* Header com gradiente */}
          <Box className="overflow-hidden">
            <LinearGradient
              colors={[colors.accent, '#0a8cd4', '#0873a8']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={{ paddingBottom: 24 }}
            >
              <HStack className="items-center justify-between px-4 py-4">
                <HStack className="items-center flex-1" style={{ gap: 12 }}>
                  <Box
                    style={{
                      width: 40,
                      height: 40,
                      borderRadius: 14,
                      backgroundColor: 'rgba(255,255,255,0.2)',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <SlidersHorizontal size={22} color="white" strokeWidth={2} />
                  </Box>
                  <Box>
                    <Text size="xl" className="text-white font-bold">
                      Filtros avançados
                    </Text>
                    <Text size="sm" className="text-white/80 mt-0.5">
                      Refine sua busca
                    </Text>
                  </Box>
                </HStack>
                <Pressable onPress={onClose} className="p-2 -mr-2" testID="close-filters">
                  <X size={24} color="rgba(255,255,255,0.9)" strokeWidth={2} />
                </Pressable>
              </HStack>
            </LinearGradient>
          </Box>

          <ScrollView
            style={{ flex: 1 }}
            contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 24, flexGrow: 1 }}
            keyboardShouldPersistTaps="handled"
          >
            {/* Marca e Modelo */}
            <SectionHeader
              icon={Search}
              title="Marca e modelo"
              subtitle="Filtre por fabricante e modelo"
              first
            />
            <Box style={cardStyle}>
              <FormField label="Marca">
                <Input
                  size="lg"
                  variant="outline"
                  className="rounded-2xl h-12 border-0"
                  style={inputStyle}
                >
                  <InputSlot className="pl-4">
                    <Search size={20} color={colors.accent} strokeWidth={2} />
                  </InputSlot>
                  <InputField
                    placeholder="Ex: Honda, Toyota"
                    value={brand}
                    onChangeText={setBrand}
                    placeholderTextColor={colors.text.placeholder}
                  />
                </Input>
              </FormField>
              <FormField label="Modelo">
                <Input
                  size="lg"
                  variant="outline"
                  className="rounded-2xl h-12 border-0"
                  style={inputStyle}
                >
                  <InputSlot className="pl-4">
                    <Search size={20} color={colors.accent} strokeWidth={2} />
                  </InputSlot>
                  <InputField
                    placeholder="Ex: Civic, Corolla"
                    value={model}
                    onChangeText={setModel}
                    placeholderTextColor={colors.text.placeholder}
                  />
                </Input>
              </FormField>
            </Box>

            {/* Ano */}
            <SectionHeader icon={Calendar} title="Ano" subtitle="Intervalo de fabricação" />
            <Box style={cardStyle}>
              <View style={{ flexDirection: 'row', gap: 12 }}>
                <View style={{ flex: 1 }}>
                  <FormField label="Ano mínimo">
                    <Input
                      size="lg"
                      variant="outline"
                      className="rounded-2xl h-12 border-0"
                      style={inputStyle}
                    >
                      <InputSlot className="pl-4">
                        <Calendar size={20} color={colors.accent} strokeWidth={2} />
                      </InputSlot>
                      <InputField
                        placeholder="Ex: 2018"
                        value={yearMin}
                        onChangeText={(t) => setYearMin(t.replace(/\D/g, '').slice(0, 4))}
                        keyboardType="number-pad"
                        placeholderTextColor={colors.text.placeholder}
                      />
                    </Input>
                  </FormField>
                </View>
                <View style={{ flex: 1 }}>
                  <FormField label="Ano máximo">
                    <Input
                      size="lg"
                      variant="outline"
                      className="rounded-2xl h-12 border-0"
                      style={inputStyle}
                    >
                      <InputSlot className="pl-4">
                        <Calendar size={20} color={colors.accent} strokeWidth={2} />
                      </InputSlot>
                      <InputField
                        placeholder="Ex: 2025"
                        value={yearMax}
                        onChangeText={(t) => setYearMax(t.replace(/\D/g, '').slice(0, 4))}
                        keyboardType="number-pad"
                        placeholderTextColor={colors.text.placeholder}
                      />
                    </Input>
                  </FormField>
                </View>
              </View>
            </Box>

            {/* Preço */}
            <SectionHeader icon={DollarSign} title="Preço" subtitle="Faixa de preço em reais" />
            <Box style={cardStyle}>
              <View style={{ flexDirection: 'row', gap: 12 }}>
                <View style={{ flex: 1 }}>
                  <FormField label="Preço mínimo">
                    <Input
                      size="lg"
                      variant="outline"
                      className="rounded-2xl h-12 border-0"
                      style={inputStyle}
                    >
                      <InputSlot className="pl-4">
                        <DollarSign size={20} color={colors.accent} strokeWidth={2} />
                      </InputSlot>
                      <InputField
                        placeholder="Mín"
                        value={priceMin}
                        onChangeText={(t) => setPriceMin(maskMoney(t))}
                        keyboardType="numeric"
                        placeholderTextColor={colors.text.placeholder}
                      />
                    </Input>
                  </FormField>
                </View>
                <View style={{ flex: 1 }}>
                  <FormField label="Preço máximo">
                    <Input
                      size="lg"
                      variant="outline"
                      className="rounded-2xl h-12 border-0"
                      style={inputStyle}
                    >
                      <InputSlot className="pl-4">
                        <DollarSign size={20} color={colors.accent} strokeWidth={2} />
                      </InputSlot>
                      <InputField
                        placeholder="Máx"
                        value={priceMax}
                        onChangeText={(t) => setPriceMax(maskMoney(t))}
                        keyboardType="numeric"
                        placeholderTextColor={colors.text.placeholder}
                      />
                    </Input>
                  </FormField>
                </View>
              </View>
            </Box>

            {/* Status */}
            <SectionHeader icon={Tag} title="Status" subtitle="Situação do anúncio" />
            <Box style={cardStyle}>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
                {STATUS_OPTIONS.map((opt) => {
                  const isSelected = status === opt.value;
                  return (
                    <Pressable
                      key={opt.label}
                      onPress={() => setStatus(opt.value)}
                      style={({ pressed }) => ({
                        paddingHorizontal: 18,
                        paddingVertical: 12,
                        borderRadius: 20,
                        backgroundColor: isSelected
                          ? colors.accentMuted
                          : colors.background.tertiary,
                        borderWidth: 2,
                        borderColor: isSelected ? colors.accent : colors.background.tertiary,
                        opacity: pressed ? 0.95 : 1,
                      })}
                    >
                      <Text
                        size="sm"
                        className="font-semibold"
                        style={{ color: isSelected ? colors.accent : colors.text.secondary }}
                      >
                        {opt.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </Box>
          </ScrollView>

          {/* Footer */}
          <View
            style={{
              flexDirection: 'row',
              flexShrink: 0,
              paddingHorizontal: 20,
              paddingTop: 16,
              paddingBottom: Math.max(16, insets.bottom),
              borderTopWidth: 1,
              borderTopColor: colors.background.tertiary,
              backgroundColor: colors.background.primary,
            }}
          >
            <View style={{ flex: 1, minWidth: 0, marginRight: 6 }}>
              <TouchableOpacity
                onPress={handleClear}
                activeOpacity={0.95}
                style={{
                  paddingVertical: 16,
                  borderRadius: 20,
                  backgroundColor: colors.background.tertiary,
                  borderWidth: 1,
                  borderColor: colors.background.tertiary,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Text size="md" className="font-bold" style={{ color: colors.text.secondary }}>
                  Limpar
                </Text>
              </TouchableOpacity>
            </View>
            <View style={{ flex: 1, minWidth: 0, marginLeft: 6 }}>
              <TouchableOpacity
                onPress={handleApply}
                activeOpacity={0.95}
                style={{
                  paddingVertical: 16,
                  borderRadius: 20,
                  backgroundColor: colors.accent,
                  borderWidth: 1,
                  borderColor: colors.accent,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Text size="md" className="font-bold text-white">
                  Filtrar
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
