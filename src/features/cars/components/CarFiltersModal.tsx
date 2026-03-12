import React from 'react';
import { Modal, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { Box } from '@/shared/components/ui/box';
import { Text } from '@/shared/components/ui/text';
import { VStack } from '@/shared/components/ui/vstack';
import { HStack } from '@/shared/components/ui/hstack';
import { Input, InputField, InputSlot } from '@/shared/components/ui/input';
import { Button, ButtonText } from '@/shared/components/ui/button';
import { Pressable } from '@/shared/components/ui/pressable';
import { X, Search, Calendar, DollarSign } from 'lucide-react-native';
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

export function CarFiltersModal({
  visible,
  onClose,
  filters,
  onApply,
}: CarFiltersModalProps) {
  const colors = useColors();
  const [brand, setBrand] = React.useState(filters.brand ?? '');
  const [model, setModel] = React.useState(filters.model ?? '');
  const [yearMin, setYearMin] = React.useState(
    filters.yearMin?.toString() ?? '',
  );
  const [yearMax, setYearMax] = React.useState(
    filters.yearMax?.toString() ?? '',
  );
  const [priceMin, setPriceMin] = React.useState(
    filters.priceMin ? maskMoney(String(filters.priceMin * 100)) : '',
  );
  const [priceMax, setPriceMax] = React.useState(
    filters.priceMax ? maskMoney(String(filters.priceMax * 100)) : '',
  );
  const [status, setStatus] = React.useState<CarFilters['status']>(
    filters.status,
  );

  React.useEffect(() => {
    if (visible) {
      setBrand(filters.brand ?? '');
      setModel(filters.model ?? '');
      setYearMin(filters.yearMin?.toString() ?? '');
      setYearMax(filters.yearMax?.toString() ?? '');
      setPriceMin(
        filters.priceMin ? maskMoney(String(filters.priceMin * 100)) : '',
      );
      setPriceMax(
        filters.priceMax ? maskMoney(String(filters.priceMax * 100)) : '',
      );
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
    onApply({ page: 1, limit: 20 });
    onClose();
  };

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
        <Box className="flex-1 bg-background-0">
          <HStack className="justify-between items-center px-4 py-4 border-b border-outline-100">
            <Text size="lg" className="text-typography-950 font-bold">
              Filtros avançados
            </Text>
            <Pressable onPress={onClose} className="p-2">
              <X size={24} color={colors.text.secondary} strokeWidth={2} />
            </Pressable>
          </HStack>

          <ScrollView
            className="flex-1"
            contentContainerStyle={{ padding: 16, paddingBottom: 32 }}
            keyboardShouldPersistTaps="handled"
          >
            <VStack space="lg">
              <VStack space="xs">
                <Text size="sm" className="text-typography-500 ml-1">
                  Marca
                </Text>
                <Input
                  size="xl"
                  variant="outline"
                  className="bg-background-50 border-outline-100 rounded-xl h-14"
                >
                  <InputSlot className="pl-4">
                    <Search size={18} color={colors.text.muted} strokeWidth={1.8} />
                  </InputSlot>
                  <InputField
                    placeholder="Ex: Honda, Toyota"
                    value={brand}
                    onChangeText={setBrand}
                    className="text-typography-900 pl-3"
                    placeholderTextColor={colors.text.placeholder}
                  />
                </Input>
              </VStack>

              <VStack space="xs">
                <Text size="sm" className="text-typography-500 ml-1">
                  Modelo
                </Text>
                <Input
                  size="xl"
                  variant="outline"
                  className="bg-background-50 border-outline-100 rounded-xl h-14"
                >
                  <InputSlot className="pl-4">
                    <Search size={18} color={colors.text.muted} strokeWidth={1.8} />
                  </InputSlot>
                  <InputField
                    placeholder="Ex: Civic, Corolla"
                    value={model}
                    onChangeText={setModel}
                    className="text-typography-900 pl-3"
                    placeholderTextColor={colors.text.placeholder}
                  />
                </Input>
              </VStack>

              <VStack space="xs">
                <Text size="sm" className="text-typography-500 ml-1">
                  Ano
                </Text>
                <HStack space="md">
                  <Input
                    size="xl"
                    variant="outline"
                    className="flex-1 bg-background-50 border-outline-100 rounded-xl h-14"
                  >
                    <InputSlot className="pl-4">
                      <Calendar size={18} color={colors.text.muted} strokeWidth={1.8} />
                    </InputSlot>
                    <InputField
                      placeholder="Mín (ex: 2018)"
                      value={yearMin}
                      onChangeText={(t) => setYearMin(t.replace(/\D/g, '').slice(0, 4))}
                      keyboardType="number-pad"
                      className="text-typography-900 pl-3"
                      placeholderTextColor={colors.text.placeholder}
                    />
                  </Input>
                  <Input
                    size="xl"
                    variant="outline"
                    className="flex-1 bg-background-50 border-outline-100 rounded-xl h-14"
                  >
                    <InputSlot className="pl-4">
                      <Calendar size={18} color={colors.text.muted} strokeWidth={1.8} />
                    </InputSlot>
                    <InputField
                      placeholder="Máx (ex: 2025)"
                      value={yearMax}
                      onChangeText={(t) => setYearMax(t.replace(/\D/g, '').slice(0, 4))}
                      keyboardType="number-pad"
                      className="text-typography-900 pl-3"
                      placeholderTextColor={colors.text.placeholder}
                    />
                  </Input>
                </HStack>
              </VStack>

              <VStack space="xs">
                <Text size="sm" className="text-typography-500 ml-1">
                  Preço
                </Text>
                <HStack space="md">
                  <Input
                    size="xl"
                    variant="outline"
                    className="flex-1 bg-background-50 border-outline-100 rounded-xl h-14"
                  >
                    <InputSlot className="pl-4">
                      <DollarSign size={18} color={colors.text.muted} strokeWidth={1.8} />
                    </InputSlot>
                    <InputField
                      placeholder="Mín"
                      value={priceMin}
                      onChangeText={(t) => setPriceMin(maskMoney(t))}
                      keyboardType="numeric"
                      className="text-typography-900 pl-3"
                      placeholderTextColor={colors.text.placeholder}
                    />
                  </Input>
                  <Input
                    size="xl"
                    variant="outline"
                    className="flex-1 bg-background-50 border-outline-100 rounded-xl h-14"
                  >
                    <InputSlot className="pl-4">
                      <DollarSign size={18} color={colors.text.muted} strokeWidth={1.8} />
                    </InputSlot>
                    <InputField
                      placeholder="Máx"
                      value={priceMax}
                      onChangeText={(t) => setPriceMax(maskMoney(t))}
                      keyboardType="numeric"
                      className="text-typography-900 pl-3"
                      placeholderTextColor={colors.text.placeholder}
                    />
                  </Input>
                </HStack>
              </VStack>

              <VStack space="xs">
                <Text size="sm" className="text-typography-500 ml-1">
                  Status
                </Text>
                <HStack space="sm" className="flex-wrap">
                  {STATUS_OPTIONS.map((opt) => (
                    <Pressable
                      key={opt.label}
                      onPress={() => setStatus(opt.value)}
                      className={`px-4 py-2 rounded-full ${
                        status === opt.value
                          ? 'bg-primary-500'
                          : 'bg-background-100'
                      }`}
                    >
                      <Text
                        size="sm"
                        className={
                          status === opt.value
                            ? 'text-typography-0 font-bold'
                            : 'text-typography-600'
                        }
                      >
                        {opt.label}
                      </Text>
                    </Pressable>
                  ))}
                </HStack>
              </VStack>
            </VStack>
          </ScrollView>

          <HStack
            space="md"
            className="px-4 py-4 border-t border-outline-100 bg-background-0"
          >
            <Button
              size="lg"
              variant="outline"
              onPress={handleClear}
              className="flex-1 rounded-xl h-14"
            >
              <ButtonText>Limpar</ButtonText>
            </Button>
            <Button
              size="lg"
              onPress={handleApply}
              className="flex-1 rounded-xl h-14"
              style={{ backgroundColor: colors.accent }}
            >
              <ButtonText className="text-white font-bold">Aplicar</ButtonText>
            </Button>
          </HStack>
        </Box>
      </KeyboardAvoidingView>
    </Modal>
  );
}
