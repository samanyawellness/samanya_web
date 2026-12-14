import React, { createContext, useContext, useEffect, useState } from 'react';
import { Consentimiento, SignoVital, Suministro, Tarea } from '../types/operacion';
import { useAdmin } from './AdminContext';

/**
 * Tareas, consentimientos, signos vitales y gastos de la familia.
 *
 * Todavía no tienen servicio para la web (ver src/data/conexion.ts): se guardan en este
 * navegador y no se borran al cerrar sesión, porque no hay otra copia. Al conectarlos,
 * reemplazar `useListaLocal` por las llamadas a adminApi; las pantallas no cambian.
 */

type Ventana = 'tarea' | 'consentimiento' | null;

interface OperacionContextType {
  tareas: Tarea[];
  crearTareas: (nuevas: Omit<Tarea, 'id'>[]) => void;
  actualizarTarea: (id: number, cambio: Partial<Tarea>) => void;
  eliminarTarea: (id: number) => void;

  consentimientos: Consentimiento[];
  crearConsentimiento: (nuevo: Omit<Consentimiento, 'id'>) => void;
  eliminarConsentimiento: (id: number) => void;

  signosVitales: SignoVital[];
  registrarSignoVital: (nuevo: Omit<SignoVital, 'id'>) => void;

  suministros: Suministro[];
  registrarSuministro: (nuevo: Omit<Suministro, 'id'>) => void;
  marcarPagado: (id: number, pagadoPor: string, fechaPago: string) => void;

  /** Ventana abierta (se puede abrir desde el encabezado, el resumen o la ficha) */
  ventana: Ventana;
  tareaEnEdicion: Tarea | null;
  abrirTarea: (tarea?: Tarea) => void;
  abrirConsentimiento: () => void;
  cerrarVentana: () => void;
}

const OperacionContext = createContext<OperacionContextType | undefined>(undefined);

function useListaLocal<T>(clave: string, alFallar: () => void) {
  const [lista, setLista] = useState<T[]>(() => {
    try {
      const guardado = JSON.parse(localStorage.getItem(clave) || '[]');
      return Array.isArray(guardado) ? guardado : [];
    } catch {
      return [];
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(clave, JSON.stringify(lista));
    } catch {
      alFallar();
    }
  }, [lista]);
  return [lista, setLista] as const;
}

export const OperacionProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { showAlert } = useAdmin();
  const sinEspacio = () =>
    showAlert('Este navegador ya no tiene espacio para guardar más información.', 'No se pudo guardar', 'alert');

  const [tareas, setTareas] = useListaLocal<Tarea>('samanya_operacion_tareas', sinEspacio);
  const [consentimientos, setConsentimientos] = useListaLocal<Consentimiento>(
    'samanya_operacion_consentimientos',
    sinEspacio
  );
  const [signosVitales, setSignosVitales] = useListaLocal<SignoVital>('samanya_operacion_signos', sinEspacio);
  const [suministros, setSuministros] = useListaLocal<Suministro>('samanya_operacion_suministros', sinEspacio);

  const [ventana, setVentana] = useState<Ventana>(null);
  const [tareaEnEdicion, setTareaEnEdicion] = useState<Tarea | null>(null);

  return (
    <OperacionContext.Provider
      value={{
        tareas,
        crearTareas: (nuevas) => {
          const base = Date.now();
          setTareas((prev) => [...nuevas.map((t, i) => ({ ...t, id: base + i })), ...prev]);
        },
        actualizarTarea: (id, cambio) =>
          setTareas((prev) => prev.map((t) => (t.id === id ? { ...t, ...cambio } : t))),
        eliminarTarea: (id) => setTareas((prev) => prev.filter((t) => t.id !== id)),

        consentimientos,
        crearConsentimiento: (nuevo) => setConsentimientos((prev) => [{ ...nuevo, id: Date.now() }, ...prev]),
        eliminarConsentimiento: (id) => setConsentimientos((prev) => prev.filter((c) => c.id !== id)),

        signosVitales,
        registrarSignoVital: (nuevo) => setSignosVitales((prev) => [{ ...nuevo, id: Date.now() }, ...prev]),

        suministros,
        registrarSuministro: (nuevo) => setSuministros((prev) => [{ ...nuevo, id: Date.now() }, ...prev]),
        marcarPagado: (id, pagadoPor, fechaPago) =>
          setSuministros((prev) =>
            prev.map((s) => (s.id === id ? { ...s, estadoPago: 'Pagado', pagadoPor, fechaPago } : s))
          ),

        ventana,
        tareaEnEdicion,
        abrirTarea: (tarea) => {
          setTareaEnEdicion(tarea || null);
          setVentana('tarea');
        },
        abrirConsentimiento: () => setVentana('consentimiento'),
        cerrarVentana: () => {
          setVentana(null);
          setTareaEnEdicion(null);
        }
      }}
    >
      {children}
    </OperacionContext.Provider>
  );
};

export function useOperacion(): OperacionContextType {
  const ctx = useContext(OperacionContext);
  if (!ctx) throw new Error('useOperacion debe usarse dentro de OperacionProvider');
  return ctx;
}
