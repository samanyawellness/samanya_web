import React, { useEffect, useState } from 'react';
import { BookOpen, CheckCircle2, Plus, Search } from 'lucide-react';
import { useAdmin } from '../../context/AdminContext';
import { usePersistedViewState } from '../../hooks/usePersistedViewState';
import { ESTADOS_INCIDENTE, EstadoIncidente, SEVERIDADES_INCIDENTE, colorEstado } from '../../data/catalogos';
import { IncidenteOperativo } from '../../types';
import { AvisoSinConexion } from '../common/AvisoSinConexion';
import { PaginadorTabla } from '../common/PaginadorTabla';
import { BOTON_SECUNDARIO, ESTILO_CAMPO } from '../common/Ventana';

const POR_PAGINA = 5;

export const IncidentesView: React.FC = () => {
  const {
    incidentes,
    residentes,
    activeSede,
    setIsRegisterIncidentOpen,
    actualizarEstadoIncidente,
    setSelectedResidente,
    setTabInicialResidenteDetail,
    setIsResidenteDetailOpen
  } = useAdmin();

  const [busqueda, setBusqueda] = usePersistedViewState('incidentes.busqueda', '');
  const [severidad, setSeveridad] = usePersistedViewState('incidentes.severidad', 'Todas');
  const [estado, setEstado] = usePersistedViewState('incidentes.estado', 'Todos');
  const [pagina, setPagina] = useState(1);

  useEffect(() => setPagina(1), [busqueda, severidad, estado, activeSede.id]);

  const deSede = incidentes.filter((i) => i.idCentro === activeSede.id);
  const haySeveridadAlta = deSede.some((i) => i.severidad === 'Alta');
  const q = busqueda.trim().toLowerCase();
  const filtrados = deSede
    .filter((i) => severidad === 'Todas' || i.severidad === severidad)
    .filter((i) => estado === 'Todos' || i.estado === estado)
    .filter(
      (i) =>
        !q ||
        `${i.nombreResidente} ${i.habitacion} ${i.descripcion} ${i.accionesTomadas} ${i.reportadoPor} ${i.tipo}`
          .toLowerCase()
          .includes(q)
    );
  const totalPaginas = Math.max(1, Math.ceil(filtrados.length / POR_PAGINA));
  const visibles = filtrados.slice((pagina - 1) * POR_PAGINA, pagina * POR_PAGINA);
  const hayFiltros = Boolean(q || severidad !== 'Todas' || estado !== 'Todos');

  const verBitacora = (i: IncidenteOperativo) => {
    const r = residentes.find((x) => x.id === i.idResidente);
    if (!r) return;
    setSelectedResidente(r);
    setTabInicialResidenteDetail('bitacora');
    setIsResidenteDetailOpen(true);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-serif text-2xl font-bold text-[var(--color-text-main)]">Incidentes</h1>
        <button
          type="button"
          onClick={() => setIsRegisterIncidentOpen(true)}
          className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[var(--color-alert-text)] hover:opacity-90 text-white text-sm font-bold inline-flex items-center gap-2 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Reportar Incidente
        </button>
      </div>

      <AvisoSinConexion parte="incidentes" detalle="La nota de bitácora visible para la familia sí se envía." />

      <div className="admin-card p-4 space-y-3">
        <div className="flex gap-1.5 overflow-x-auto" role="group" aria-label="Estado">
          {['Todos', ...ESTADOS_INCIDENTE].map((e) => (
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
              {e} ({e === 'Todos' ? deSede.length : deSede.filter((i) => i.estado === e).length})
            </button>
          ))}
        </div>
        <div className="grid sm:grid-cols-[2fr_1fr] gap-3">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--color-text-sec)]" aria-hidden="true" />
            <input
              type="search"
              aria-label="Buscar incidente"
              placeholder="Buscar por residente, habitación, descripción o quién reportó"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              className={`${ESTILO_CAMPO} pl-10`}
            />
          </div>
          <select
            aria-label="Severidad"
            value={severidad}
            onChange={(e) => setSeveridad(e.target.value)}
            className={ESTILO_CAMPO}
          >
            <option value="Todas">Todas las severidades</option>
            {SEVERIDADES_INCIDENTE.map((s) => (
              <option key={s}>{s}</option>
            ))}
            {haySeveridadAlta && <option>Alta</option>}
          </select>
        </div>
      </div>

      {visibles.map((i) => (
        <article key={i.id} className="admin-card p-5 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <h2 className="font-serif text-lg font-bold text-[var(--color-text-main)]">
                {i.tipo}: {i.nombreResidente}
              </h2>
              <p className="text-sm text-[var(--color-text-sec)]">
                Habitación {i.habitacion} · {i.fechaHora} · Reportó {i.reportadoPor}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className={`px-2.5 py-1 rounded-lg text-xs font-bold ${colorEstado(i.severidad)}`}>{i.severidad}</span>
              <select
                aria-label={`Estado del incidente de ${i.nombreResidente}`}
                value={i.estado}
                onChange={(e) => actualizarEstadoIncidente(i.id, e.target.value as EstadoIncidente)}
                className={`min-h-[44px] px-3 rounded-xl text-sm font-bold cursor-pointer ${colorEstado(i.estado)}`}
              >
                {ESTADOS_INCIDENTE.map((e) => (
                  <option key={e}>{e}</option>
                ))}
              </select>
            </div>
          </div>

          <div className={`grid gap-4 text-sm ${i.fotoUrl ? 'md:grid-cols-[1fr_1fr_160px]' : 'md:grid-cols-2'}`}>
            <div>
              <h3 className="font-bold mb-1">Qué ocurrió</h3>
              <p>{i.descripcion}</p>
            </div>
            <div>
              <h3 className="font-bold mb-1">Acciones tomadas</h3>
              <p>{i.accionesTomadas}</p>
            </div>
            {i.fotoUrl && (
              <a href={i.fotoUrl} download={`incidente-${i.id}.jpg`}>
                <img
                  src={i.fotoUrl}
                  alt={`Foto del incidente de ${i.nombreResidente}`}
                  className="w-full max-h-40 object-cover rounded-xl border border-[var(--color-border)]"
                />
              </a>
            )}
          </div>

          <div className="pt-3 border-t border-[var(--color-border)] flex flex-wrap items-center justify-between gap-3 text-sm">
            <p className="text-[var(--color-text-sec)]">
              {i.notificadoFamiliar ? 'Acudiente notificado' : 'Acudiente sin notificar'} ·{' '}
              {i.visibleAcudiente === false ? 'No visible para la familia' : 'Visible para la familia'}
            </p>
            {residentes.some((r) => r.id === i.idResidente) && (
              <button type="button" onClick={() => verBitacora(i)} className={BOTON_SECUNDARIO}>
                <BookOpen className="w-4 h-4" />
                Ver bitácora del residente
              </button>
            )}
          </div>
        </article>
      ))}

      {filtrados.length === 0 && (
        <div className="admin-card p-10 text-center">
          <CheckCircle2 className="w-9 h-9 mx-auto mb-3 text-[var(--color-success-text)]" aria-hidden="true" />
          <p className="font-bold">No hay incidentes para mostrar</p>
          <p className="text-sm text-[var(--color-text-sec)] mt-1">
            {hayFiltros ? 'Ninguno coincide con los filtros.' : 'Esta sede no tiene incidentes registrados.'}
          </p>
          {hayFiltros && (
            <button
              type="button"
              onClick={() => {
                setBusqueda('');
                setSeveridad('Todas');
                setEstado('Todos');
              }}
              className={`${BOTON_SECUNDARIO} mt-4`}
            >
              Limpiar filtros
            </button>
          )}
        </div>
      )}

      <PaginadorTabla
        paginaActual={pagina}
        totalPaginas={totalPaginas}
        totalItems={filtrados.length}
        itemsPorPagina={POR_PAGINA}
        itemLabel="incidentes"
        onCambiarPagina={setPagina}
        className="rounded-2xl border border-[var(--color-border)]"
      />
    </div>
  );
};
