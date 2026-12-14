import React, { useState } from 'react';
import { Residente } from '../../types';
import { ESTILO_CAMPO } from './Ventana';

interface Props {
  residentes: Residente[];
  elegidos: number[];
  onCambiar: (ids: number[]) => void;
}

/** Lista para elegir uno o varios residentes, con buscador y «Todos». */
export const ListaResidentes: React.FC<Props> = ({ residentes, elegidos, onCambiar }) => {
  const [busqueda, setBusqueda] = useState('');
  const q = busqueda.trim().toLowerCase();
  const visibles = residentes.filter(
    (r) => !q || r.nombreCompleto.toLowerCase().includes(q) || r.habitacion.toLowerCase().includes(q)
  );
  const todos = residentes.length > 0 && elegidos.length === residentes.length;

  return (
    <div className="space-y-2">
      <div className="flex gap-2">
        <input
          type="search"
          aria-label="Buscar residente"
          placeholder="Buscar por nombre o habitación"
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          className={ESTILO_CAMPO}
        />
        <button
          type="button"
          onClick={() => onCambiar(todos ? [] : residentes.map((r) => r.id))}
          className="min-h-[44px] px-4 rounded-xl border border-[var(--color-border)] text-sm font-bold text-[var(--color-primary-dark)] hover:bg-[var(--color-page-bg)] cursor-pointer whitespace-nowrap"
        >
          {todos ? 'Quitar todos' : 'Elegir todos'}
        </button>
      </div>
      <div className="max-h-52 overflow-y-auto rounded-xl border border-[var(--color-border)] divide-y divide-[var(--color-border)]">
        {visibles.map((r) => (
          <label key={r.id} className="min-h-[44px] px-3 py-2 flex items-center gap-3 text-sm cursor-pointer hover:bg-[var(--color-page-bg)]">
            <input
              type="checkbox"
              checked={elegidos.includes(r.id)}
              onChange={(e) => onCambiar(e.target.checked ? [...elegidos, r.id] : elegidos.filter((id) => id !== r.id))}
              className="w-5 h-5 shrink-0 accent-[var(--color-primary-dark)]"
            />
            <span className="flex-1 min-w-0 font-medium">{r.nombreCompleto}</span>
            <span className="text-[var(--color-text-sec)] shrink-0">Hab. {r.habitacion || 'sin dato'}</span>
          </label>
        ))}
        {visibles.length === 0 && (
          <p className="p-3 text-sm text-[var(--color-text-sec)]">No hay residentes con esa búsqueda.</p>
        )}
      </div>
      <p className="text-sm text-[var(--color-text-sec)]">
        {elegidos.length} {elegidos.length === 1 ? 'residente elegido' : 'residentes elegidos'}
      </p>
    </div>
  );
};
