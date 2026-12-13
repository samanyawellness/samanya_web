import { useState, useCallback } from 'react';

const viewStateMemoryStore = new Map<string, unknown>();

/**
 * Mantiene el estado de filtros, búsqueda, pestañas y modo de vista
 * al navegar entre secciones y regresar durante la sesión activa.
 */
export function usePersistedViewState<T>(
  key: string,
  initialValue: T
): [T, (value: T | ((prev: T) => T)) => void] {
  const [state, setState] = useState<T>(() => {
    if (viewStateMemoryStore.has(key)) {
      return viewStateMemoryStore.get(key) as T;
    }
    return initialValue;
  });

  const setPersistedState = useCallback(
    (value: T | ((prev: T) => T)) => {
      setState((prev) => {
        const next = typeof value === 'function' ? (value as (p: T) => T)(prev) : value;
        viewStateMemoryStore.set(key, next);
        return next;
      });
    },
    [key]
  );

  return [state, setPersistedState];
}
