import React from 'react';
import { Box } from '@/shared/components/ui/box';
import { Input, InputField, InputSlot } from '@/shared/components/ui/input';
import { Search } from 'lucide-react-native';
import { useColors } from '@/shared/theme';

interface SellerSearchBarProps {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
}

export function SellerSearchBar({
  value,
  onChangeText,
  placeholder = 'Buscar nos seus anúncios...',
}: SellerSearchBarProps) {
  const colors = useColors();

  return (
    <Box
      className="mx-4 py-3 px-4 rounded-2xl -mt-3"
      style={{
        backgroundColor: colors.background.primary,
        shadowColor: colors.black,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.12,
        shadowRadius: 12,
        elevation: 8,
        borderWidth: 1,
        borderColor: colors.background.tertiary,
        marginTop: -30,
      }}
    >
      <Input
        size="lg"
        variant="outline"
        className="rounded-xl h-11 border-0"
        style={{ backgroundColor: colors.background.secondary }}
      >
        <InputSlot className="pl-3">
          <Search size={20} color={colors.accent} strokeWidth={2} />
        </InputSlot>
        <InputField
          placeholder={placeholder}
          value={value}
          onChangeText={onChangeText}
          returnKeyType="search"
          className="text-typography-950 pl-3"
          placeholderTextColor={colors.text.placeholder}
        />
      </Input>
    </Box>
  );
}
