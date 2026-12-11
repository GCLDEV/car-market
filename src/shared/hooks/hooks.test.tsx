import { act, renderHook } from '@testing-library/react-native';
import { useDebounce } from './useDebounce';
import { useMaskedInput } from './useMaskedInput';
import { maskPhone } from '@/shared/utils/masks';

describe('useDebounce', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('returns the initial value immediately', async () => {
    const { result } = await renderHook(() => useDebounce('initial', 500));

    expect(result.current).toBe('initial');
  });

  it('updates only after the delay', async () => {
    const { result, rerender } = await renderHook(
      ({ value }: { value: string }) => useDebounce(value, 500),
      { initialProps: { value: 'a' } },
    );

    await rerender({ value: 'ab' });
    expect(result.current).toBe('a');

    await act(async () => {
      jest.advanceTimersByTime(499);
    });
    expect(result.current).toBe('a');

    await act(async () => {
      jest.advanceTimersByTime(1);
    });
    expect(result.current).toBe('ab');
  });

  it('cancels the pending update when the value changes again', async () => {
    const { result, rerender } = await renderHook(
      ({ value }: { value: string }) => useDebounce(value, 500),
      { initialProps: { value: 'a' } },
    );

    await rerender({ value: 'ab' });
    await act(async () => {
      jest.advanceTimersByTime(300);
    });
    await rerender({ value: 'abc' });
    await act(async () => {
      jest.advanceTimersByTime(500);
    });

    expect(result.current).toBe('abc');
  });
});

describe('useMaskedInput', () => {
  it('starts with the masked initial value', async () => {
    const { result } = await renderHook(() =>
      useMaskedInput(maskPhone, '11999999999'),
    );

    expect(result.current.display).toBe('(11) 99999-9999');
  });

  it('masks the typed text and calls onChange', async () => {
    const onChange = jest.fn();
    const { result } = await renderHook(() => useMaskedInput(maskPhone));

    await act(async () => {
      result.current.handleChange('11999998888', onChange);
    });

    expect(result.current.display).toBe('(11) 99999-8888');
    expect(onChange).toHaveBeenCalledWith('(11) 99999-8888');
  });

  it('allows replacing the display value', async () => {
    const { result } = await renderHook(() => useMaskedInput(maskPhone));

    await act(async () => {
      result.current.setDisplay('(11) 3333-4444');
    });

    expect(result.current.display).toBe('(11) 3333-4444');
  });
});
