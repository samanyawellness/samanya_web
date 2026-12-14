import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export interface Seccion<T extends string> {
  id: T;
  texto: string;
  /** Cantidad que se muestra al lado; si es 0 no aparece. */
  total?: number;
  /** El número pide acción urgente: se pinta en rojo. */
  urgente?: boolean;
}

/** Separador de secciones de toda la web: una sola línea que se desliza si no cabe. */
export function Separador<T extends string>({
  secciones,
  activa,
  onCambiar,
  etiqueta,
  className = ''
}: {
  secciones: Array<Seccion<T>>;
  activa: T;
  onCambiar: (id: T) => void;
  etiqueta: string;
  className?: string;
}) {
  const barra = useRef<HTMLDivElement>(null);
  const [hay, setHay] = useState({ izq: false, der: false });

  const medir = useCallback(() => {
    const b = barra.current;
    if (!b) return;
    const izq = b.scrollLeft > 4;
    const der = b.scrollLeft + b.clientWidth < b.scrollWidth - 4;
    setHay((h) => (h.izq === izq && h.der === der ? h : { izq, der }));
  }, []);

  useEffect(() => {
    const b = barra.current;
    if (!b) return;
    const observador = new ResizeObserver(medir);
    observador.observe(b);
    return () => observador.disconnect();
  }, [medir]);

  // La sección elegida siempre queda a la vista
  useEffect(() => {
    const b = barra.current;
    const boton = b?.querySelector<HTMLElement>('[aria-selected="true"]');
    if (b && boton) b.scrollLeft = boton.offsetLeft - (b.clientWidth - boton.offsetWidth) / 2;
    medir();
  }, [activa, secciones.length, medir]);

  const deslizar = (sentido: 1 | -1) =>
    barra.current?.scrollBy({ left: sentido * barra.current.clientWidth * 0.6, behavior: 'smooth' });

  const flecha =
    'absolute inset-y-0 z-10 w-9 flex items-center justify-center bg-[var(--color-page-bg)] text-[var(--color-text-sec)] hover:text-[var(--color-text-main)] cursor-pointer';

  return (
    <div className={`relative border-b border-[var(--color-border)] shrink-0 ${className}`}>
      {hay.izq && (
        <button type="button" onClick={() => deslizar(-1)} aria-label="Ver secciones anteriores" className={`${flecha} left-0`}>
          <ChevronLeft className="w-5 h-5" />
        </button>
      )}
      <div
        ref={barra}
        role="tablist"
        aria-label={etiqueta}
        onScroll={medir}
        className="relative flex items-center gap-1 overflow-x-auto sin-barra"
      >
        {secciones.map((s) => (
          <button
            key={s.id}
            type="button"
            role="tab"
            aria-selected={activa === s.id}
            onClick={() => onCambiar(s.id)}
            className={`min-h-[48px] px-4 text-sm font-bold flex items-center gap-2 border-b-2 whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
              activa === s.id
                ? 'border-[var(--color-primary)] text-[var(--color-text-main)]'
                : 'border-transparent text-[var(--color-text-sec)] hover:text-[var(--color-text-main)]'
            }`}
          >
            {s.texto}
            {Boolean(s.total) && (
              <span
                className={`text-xs font-semibold px-2 py-0.5 rounded-lg ${
                  s.urgente
                    ? 'bg-[var(--color-alert-bg)] text-[var(--color-alert-text)]'
                    : 'bg-[var(--color-surface-hover)] text-[var(--color-text-sec)]'
                }`}
              >
                {s.total}
              </span>
            )}
          </button>
        ))}
      </div>
      {hay.der && (
        <button type="button" onClick={() => deslizar(1)} aria-label="Ver más secciones" className={`${flecha} right-0`}>
          <ChevronRight className="w-5 h-5" />
        </button>
      )}
    </div>
  );
}
