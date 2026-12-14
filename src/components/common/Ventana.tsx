import React, { useEffect, useId, useRef } from 'react';
import { X } from 'lucide-react';

interface VentanaProps {
  titulo: string;
  subtitulo?: string;
  onCerrar: () => void;
  children: React.ReactNode;
  /** Botones fijos en la parte inferior */
  pie?: React.ReactNode;
  ancha?: boolean;
}

/** Ventana única para pantallas nuevas: título, cierre con Esc o clic fuera y foco atrapado. */
export const Ventana: React.FC<VentanaProps> = ({ titulo, subtitulo, onCerrar, children, pie, ancha }) => {
  const idTitulo = useId();
  const caja = useRef<HTMLDivElement>(null);
  const cerrar = useRef(onCerrar);
  cerrar.current = onCerrar;

  useEffect(() => {
    const anterior = document.activeElement as HTMLElement | null;
    const enfocables = () =>
      Array.from(
        caja.current?.querySelectorAll<HTMLElement>(
          'button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), a[href]'
        ) || []
      );
    caja.current?.focus();

    const alPulsar = (e: KeyboardEvent) => {
      // Si hay un mensaje de confirmación encima, la tecla es para él
      const dialogos = document.querySelectorAll('[role="dialog"], [role="alertdialog"]');
      if (dialogos[dialogos.length - 1] !== caja.current) return;
      if (e.key === 'Escape') cerrar.current();
      if (e.key !== 'Tab') return;
      const lista = enfocables();
      if (lista.length === 0) return;
      const primero = lista[0];
      const ultimo = lista[lista.length - 1];
      if (e.shiftKey && (document.activeElement === primero || document.activeElement === caja.current)) {
        e.preventDefault();
        ultimo.focus();
      } else if (!e.shiftKey && document.activeElement === ultimo) {
        e.preventDefault();
        primero.focus();
      }
    };
    document.addEventListener('keydown', alPulsar);
    return () => {
      document.removeEventListener('keydown', alPulsar);
      anterior?.focus?.();
    };
  }, []);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 modal-backdrop"
      onMouseDown={(e) => e.target === e.currentTarget && onCerrar()}
    >
      <div
        ref={caja}
        role="dialog"
        aria-modal="true"
        aria-labelledby={idTitulo}
        tabIndex={-1}
        className={`bg-white rounded-2xl w-full ${ancha ? 'max-w-3xl' : 'max-w-xl'} max-h-[90vh] flex flex-col overflow-hidden border border-[var(--color-border)] focus:outline-none`}
      >
        <div className="px-5 py-4 border-b border-[var(--color-border)] flex items-center justify-between gap-3 shrink-0">
          <div className="min-w-0">
            <h3 id={idTitulo} className="font-serif text-lg font-bold text-[var(--color-text-main)]">
              {titulo}
            </h3>
            {subtitulo && <p className="text-sm text-[var(--color-text-sec)]">{subtitulo}</p>}
          </div>
          <button
            type="button"
            onClick={onCerrar}
            aria-label="Cerrar"
            className="w-11 h-11 rounded-full hover:bg-[var(--color-page-bg)] text-[var(--color-text-sec)] flex items-center justify-center cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-5 space-y-5">{children}</div>
        {pie && (
          <div className="px-5 py-4 border-t border-[var(--color-border)] flex flex-wrap items-center justify-end gap-3 shrink-0">
            {pie}
          </div>
        )}
      </div>
    </div>
  );
};

export const ESTILO_CAMPO =
  'w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-page-bg)] text-sm text-[var(--color-text-main)] focus:outline-none focus:border-[var(--color-primary)]';

export const BOTON_PRINCIPAL =
  'min-h-[44px] px-5 py-2.5 rounded-xl bg-[var(--color-primary-dark)] hover:bg-[var(--color-primary)] text-white text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed';

export const BOTON_SECUNDARIO =
  'min-h-[44px] px-4 py-2.5 rounded-xl bg-[var(--color-page-bg)] hover:bg-[var(--color-surface-subtle)] border border-[var(--color-border)] text-[var(--color-text-main)] text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-50';

interface CampoProps {
  etiqueta: string;
  ayuda?: string;
  className?: string;
  children: (id: string) => React.ReactNode;
}

/** Etiqueta unida a su campo. */
export const Campo: React.FC<CampoProps> = ({ etiqueta, ayuda, className = '', children }) => {
  const id = useId();
  return (
    <div className={className}>
      <label htmlFor={id} className="block text-sm font-bold text-[var(--color-text-main)] mb-1.5">
        {etiqueta}
      </label>
      {children(id)}
      {ayuda && <p className="text-xs text-[var(--color-text-sec)] mt-1">{ayuda}</p>}
    </div>
  );
};
