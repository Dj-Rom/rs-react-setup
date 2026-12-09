import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useLocalStorage } from '../hooks/useLocalStorage';

const KEY = 'test-key';

beforeEach(() => {
  localStorage.clear();
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('useLocalStorage', () => {
  it('returns the initial value when storage is empty', () => {
    const { result } = renderHook(() => useLocalStorage(KEY, ['a']));

    expect(result.current[0]).toEqual(['a']);
  });

  it('writes the initial value to storage on mount', () => {
    renderHook(() => useLocalStorage(KEY, { n: 1 }));

    expect(localStorage.getItem(KEY)).toBe(JSON.stringify({ n: 1 }));
  });

  it('reads an existing value from storage', () => {
    localStorage.setItem(KEY, JSON.stringify({ n: 42 }));

    const { result } = renderHook(() => useLocalStorage(KEY, { n: 0 }));

    expect(result.current[0]).toEqual({ n: 42 });
  });

  it('falls back to the initial value on invalid JSON', () => {
    localStorage.setItem(KEY, '{not json');

    const { result } = renderHook(() => useLocalStorage(KEY, 'fallback'));

    expect(result.current[0]).toBe('fallback');
  });

  it('falls back to the initial value when getItem throws', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('denied');
    });

    const { result } = renderHook(() => useLocalStorage(KEY, 'fallback'));

    expect(result.current[0]).toBe('fallback');
  });

  it('persists updates made with a value', () => {
    const { result } = renderHook(() => useLocalStorage(KEY, 1));

    act(() => result.current[1](5));

    expect(result.current[0]).toBe(5);
    expect(localStorage.getItem(KEY)).toBe('5');
  });

  it('supports functional updates', () => {
    const { result } = renderHook(() => useLocalStorage<number[]>(KEY, [1]));

    act(() => result.current[1]((prev) => [...prev, 2]));
    act(() => result.current[1]((prev) => [...prev, 3]));

    expect(result.current[0]).toEqual([1, 2, 3]);
    expect(localStorage.getItem(KEY)).toBe('[1,2,3]');
  });

  it('keeps working in memory when setItem throws', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('quota exceeded');
    });

    const { result } = renderHook(() => useLocalStorage(KEY, 1));
    act(() => result.current[1](2));

    expect(result.current[0]).toBe(2);
  });

  it('writes to the new key when the key changes', () => {
    const { rerender } = renderHook(({ k }) => useLocalStorage(k, 'v'), {
      initialProps: { k: 'first' },
    });

    rerender({ k: 'second' });

    expect(localStorage.getItem('first')).toBe('"v"');
    expect(localStorage.getItem('second')).toBe('"v"');
  });

  describe('serialize / deserialize', () => {
    // объявлены вне хука: serialize входит в зависимости эффекта
    const serialize = (list: { id: number; tmp: string }[]) => list.map((x) => ({ id: x.id }));
    const deserialize = (raw: unknown) =>
      (raw as { id: number }[]).map((x) => ({ ...x, tmp: 'restored' }));

    it('stores the serialized shape', () => {
      renderHook(() => useLocalStorage(KEY, [{ id: 1, tmp: 'x' }], { serialize, deserialize }));

      expect(localStorage.getItem(KEY)).toBe(JSON.stringify([{ id: 1 }]));
    });

    it('restores state through deserialize', () => {
      localStorage.setItem(KEY, JSON.stringify([{ id: 7 }]));

      const { result } = renderHook(() =>
        useLocalStorage<{ id: number; tmp: string }[]>(KEY, [], { serialize, deserialize }),
      );

      expect(result.current[0]).toEqual([{ id: 7, tmp: 'restored' }]);
    });

    it('falls back to the initial value when deserialize throws', () => {
      localStorage.setItem(KEY, JSON.stringify([{ id: 1 }]));
      const broken = () => {
        throw new Error('bad shape');
      };

      const { result } = renderHook(() => useLocalStorage(KEY, ['init'], { deserialize: broken }));

      expect(result.current[0]).toEqual(['init']);
    });
  });
});
