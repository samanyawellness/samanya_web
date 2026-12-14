import React, { useEffect, useState } from 'react';
import { FileSignature, FileText, Plus, Search, Trash2 } from 'lucide-react';
import { useAdmin } from '../../context/AdminContext';
import { useOperacion } from '../../context/OperacionContext';
import { usePersistedViewState } from '../../hooks/usePersistedViewState';
import { ESTADOS_CONSENTIMIENTO, TIPOS_CONSENTIMIENTO, colorEstado } from '../../data/catalogos';
import { Consentimiento } from '../../types/operacion';
import { fechaCorta } from '../../utils/fechas';
import { AvisoSinConexion } from '../common/AvisoSinConexion';
import { PaginadorTabla } from '../common/PaginadorTabla';
import { BOTON_PRINCIPAL, BOTON_SECUNDARIO, ESTILO_CAMPO } from '../common/Ventana';

const POR_PAGINA = 8;

export const ConsentimientosView: React.FC = () => {
  const { residentes, activeSede, showConfirm } = useAdmin();
  const { consentimientos, abrirConsentimiento, eliminarConsentimiento } = useOperacion();

  const [estado, setEstado] = usePersistedViewState('consentimientos.estado', 'Todos');
  const [tipo, setTipo] = usePersistedViewState('consentimientos.tipo', 'Todos');
  const [busqueda, setBusqueda] = usePersistedViewState('consentimientos.busqueda', '');
  const [pagina, setPagina] = useState(1);

  useEffect(() => setPagina(1), [estado, tipo, busqueda, activeSede.id]);

  const deSede = consentimientos.filter((c) => c.idCentro === activeSede.id);
  const residenteDe = (c: Consentimiento) => residentes.find((r) => r.id === c.idResidente);
  const q = busqueda.trim().toLowerCase();
  const filtrados = deSede
    .filter((c) => estado === 'Todos' || c.estado === estado)
    .filter((c) => tipo === 'Todos' || c.tipo === tipo)
    .filter(
      (c) =>
        !q ||
        `${residenteDe(c)?.nombreCompleto || ''} ${c.descripcion} ${c.destinatarios.map((d) => d.nombre).join(' ')}`
          .toLowerCase()
          .includes(q)
    );
  const totalPaginas = Math.max(1, Math.ceil(filtrados.length / POR_PAGINA));
  const visibles = filtrados.slice((pagina - 1) * POR_PAGINA, pagina * POR_PAGINA);

  const eliminar = async (c: Consentimiento) => {
    const ok = await showConfirm({
      title: 'Eliminar consentimiento',
      message: 'Se eliminará esta solicitud pendiente. Esta acción no se puede deshacer.',
      type: 'danger',
      confirmText: 'Sí, eliminar',
      cancelText: 'Cancelar'
    });
    if (ok) eliminarConsentimiento(c.id);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-serif text-2xl font-bold text-[var(--color-text-main)]">Consentimientos</h1>
        </div>
        <button type="button" onClick={abrirConsentimiento} className={BOTON_PRINCIPAL}>
          <Plus className="w-4 h-4" />
          Nuevo Consentimiento
        </button>
      </div>

      <AvisoSinConexion parte="consentimientos" detalle="La familia todavía no los recibe." />

      <div className="admin-card p-4 space-y-3">
        <div className="flex gap-1.5 overflow-x-auto" role="group" aria-label="Estado">
          {['Todos', ...ESTADOS_CONSENTIMIENTO].map((e) => (
            <button
              key={e}
              type="button"
              aria-pressed={estado === e}
              onClick={() => setEstado(e)}
              className={`min-h-[44px] px-4 rounded-xl text-sm font-bold whitespace-nowrap cursor-pointer transition-colors ${
                estado === e
                  ? 'bg-[var(--color-special-bg)] text-[var(--color-special-text)]'
                  : 'text-[var(--color-text-sec)] hover:bg-[var(--color-page-bg)]'
              }`}
            >
              {e} ({e === 'Todos' ? deSede.length : deSede.filter((c) => c.estado === e).length})
            </button>
          ))}
        </div>
        <div className="grid sm:grid-cols-[2fr_1fr] gap-3">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--color-text-sec)]" aria-hidden="true" />
            <input
              type="search"
              aria-label="Buscar consentimiento"
              placeholder="Buscar por residente o acudiente"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              className={`${ESTILO_CAMPO} pl-10`}
            />
          </div>
          <select aria-label="Tipo" value={tipo} onChange={(e) => setTipo(e.target.value)} className={ESTILO_CAMPO}>
            <option value="Todos">Todos los tipos</option>
            {TIPOS_CONSENTIMIENTO.map((o) => (
              <option key={o}>{o}</option>
            ))}
          </select>
        </div>
      </div>

      {visibles.length === 0 ? (
        <div className="admin-card p-10 text-center">
          <FileSignature className="w-9 h-9 mx-auto mb-3 text-[var(--color-text-sec)]" aria-hidden="true" />
          <p className="font-bold">No hay consentimientos para mostrar</p>
          <p className="text-sm text-[var(--color-text-sec)] mt-1">Cree uno o cambie los filtros.</p>
        </div>
      ) : (
        <div className="admin-card overflow-hidden">
          <ul className="divide-y divide-[var(--color-border)]">
            {visibles.map((c) => {
              const r = residenteDe(c);
              return (
                <li key={c.id} className="p-4 sm:p-5 space-y-2">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <p className="font-bold text-[var(--color-text-main)]">{r?.nombreCompleto || 'Residente no disponible'}</p>
                      <p className="text-sm text-[var(--color-text-sec)]">
                        {r ? `Hab. ${r.habitacion} · ` : ''}
                        {c.tipo} · {fechaCorta(c.fechaEnvio)}
                      </p>
                    </div>
                    <span className={`px-2.5 py-1 rounded-lg text-xs font-bold ${colorEstado(c.estado)}`}>{c.estado}</span>
                  </div>
                  <p className="text-sm">{c.descripcion}</p>
                  <p className="text-sm text-[var(--color-text-sec)]">
                    Debe responder: {c.destinatarios.map((d) => `${d.nombre} (${d.parentesco})`).join(', ')}
                  </p>
                  {c.estado !== 'Pendiente' && (
                    <p className="text-sm">
                      {c.estado} por <strong>{c.respondidoPor || 'la familia'}</strong>
                      {c.fechaRespuesta ? `, ${fechaCorta(c.fechaRespuesta)}` : ''}
                    </p>
                  )}
                  {c.motivoRechazo && (
                    <p className="text-sm text-[var(--color-alert-text)]">Motivo del rechazo: {c.motivoRechazo}</p>
                  )}
                  {(c.nombreDocumento || c.estado === 'Pendiente') && (
                    <div className="flex flex-wrap gap-2 pt-1">
                      {c.nombreDocumento && c.documentoUrl && (
                        <a href={c.documentoUrl} download={c.nombreDocumento} className={BOTON_SECUNDARIO}>
                          <FileText className="w-4 h-4" />
                          {c.nombreDocumento}
                        </a>
                      )}
                      {c.estado === 'Pendiente' && (
                        <button type="button" onClick={() => eliminar(c)} className={BOTON_SECUNDARIO}>
                          <Trash2 className="w-4 h-4" />
                          Eliminar
                        </button>
                      )}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
          <PaginadorTabla
            paginaActual={pagina}
            totalPaginas={totalPaginas}
            totalItems={filtrados.length}
            itemsPorPagina={POR_PAGINA}
            itemLabel="consentimientos"
            onCambiarPagina={setPagina}
          />
        </div>
      )}
    </div>
  );
};
