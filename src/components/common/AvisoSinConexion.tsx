import React from 'react';
import { Info } from 'lucide-react';
import { CONEXION } from '../../data/conexion';

/** Avisa que una parte todavía no guarda en la base de datos. Desaparece al activarla en conexion.ts */
export const AvisoSinConexion: React.FC<{
  parte: keyof typeof CONEXION;
  detalle?: string;
  className?: string;
}> = ({
  parte,
  detalle,
  className = ''
}) => {
  if (CONEXION[parte]) return null;
  return (
    <p
      className={`flex items-start gap-2 text-sm text-[var(--color-text-sec)] ${className}`}
    >
      <Info className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
      <span>
        Se guarda solo en este equipo.
        {detalle ? ` ${detalle}` : ''}
      </span>
    </p>
  );
};
