import { useEffect, useState } from 'react';
import type { Dispatch, SetStateAction } from 'react';

interface Options<T> {
  serialize?: (value: T) => unknown;
  deserialize?: (raw: unknown) => T;
}

export function useLocalStorage<T>(
  key: string,
  initialValue: T,
  { serialize, deserialize }: Options<T> = {},
): [T, Dispatch<SetStateAction<T>>] {
  const [value, setValue] = useState<T>(() => {
    try {
      const saved = localStorage.getItem(key);
      if (saved === null) return initialValue;
      const raw: unknown = JSON.parse(saved);
      return deserialize ? deserialize(raw) : (raw as T);
    } catch {
      return initialValue;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(serialize ? serialize(value) : value));
    } catch {}
  }, [key, value, serialize]);

  return [value, setValue];
}
