import { useState, useEffect } from 'react';

/**
 * Egyedi React hook a böngésző Local Storage API-jának típusbiztos kezeléséhez.
 * Automatikusan szinkronizálja az állapotot a megadott kulcs alá.
 *
 * @template T A tárolt adat típusa
 * @param key LocalStorage kulcs neve
 * @param initialValue Alapértelmezett érték, ha még nincs mentett adat
 * @returns Állapotérték és állapotfrissítő függvény párja
 */
export function useLocalStorage<T>(
  key: string,
  initialValue: T
): [T, (value: T | ((prev: T) => T)) => void] {
  const [storedValue, setStoredValue] = useState<T>(() => {
    try {
      const item = window.localStorage.getItem(key);
      return item ? (JSON.parse(item) as T) : initialValue;
    } catch {
      return initialValue;
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(storedValue));
    } catch {
      // Kvóta túllépés vagy privát böngészési korlátozás figyelmen kívül hagyása
    }
  }, [key, storedValue]);

  return [storedValue, setStoredValue];
}