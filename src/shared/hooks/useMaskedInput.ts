import { useCallback, useState } from 'react';

type MaskFn = (value: string) => string;

export function useMaskedInput(maskFn: MaskFn, initialValue = '') {
  const [display, setDisplay] = useState(() => maskFn(initialValue));

  const handleChange = useCallback(
    (text: string, onChange: (value: string) => void) => {
      const masked = maskFn(text);
      setDisplay(masked);
      onChange(masked);
    },
    [maskFn],
  );

  return { display, handleChange, setDisplay };
}
