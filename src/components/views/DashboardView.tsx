import React from 'react';
import { useAdmin } from '../../context/AdminContext';
import {
  Clock,
  AlertTriangle,
  Building2,
  FileCheck2,
  ArrowRight,
  ShieldAlert,
  Edit3,
  Search,
  X
} from 'lucide-react';
import { resolverAvatarUrl, DEFAULT_AVATAR } from '../../utils/avatarUtils';
import { ResidentAvatar } from '../common/ResidentAvatar';

export const DashboardView: React.FC = () => {
  const {
    activeSede,
    metrics,
    turnos,
    trabajadores,
    residentes,
    incidentes,
    permisos,
    searchQuery,
    setSearchQuery,
    setActiveTab,
    setIsEditSedeOpen,
    setSelectedResidente,
    setIsResidenteDetailOpen
  } = useAdmin();

  const activeShift = turnos.find((t) => t.idCentro === activeSede.id && t.estado === 'Activo') || turnos[0];
  const sedeResidentes = residentes.filter((r) => r.idCentro === activeSede.id);
  const pendingLeaves = permisos.filter((p) => p.estado === 'Pendiente');
  const activeIncidents = incidentes.filter((i) => i.idCentro === activeSede.id && i.estado !== 'Cerrado');

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* 1. Título de Resumen General */}
      <div>
        <h2 className="font-serif text-[22px] font-bold text-[var(--color-text-main)]">
          Resumen general del día
        </h2>
      </div>

      {/* 1.5. Sección Activa de Resultados si se busca desde la cabecera */}
      {searchQuery.trim() && (
        <div className="bg-[var(--color-card-bg)] border border-[var(--color-border)] rounded-2xl p-6 space-y-4 animate-in fade-in slide-in-from-top-2 duration-150">
          <div className="flex items-center justify-between flex-wrap gap-3 border-b border-[var(--color-border)] pb-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[var(--color-special-bg)] text-[var(--color-primary-dark)] flex items-center justify-center">
                <Search className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-serif font-bold text-lg text-[var(--color-primary-dark)]">
                  Resultados para "{searchQuery}"
                </h3>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="min-h-[44px] flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-[var(--color-text-sec)] hover:text-[var(--color-primary-dark)] bg-[var(--color-surface-muted)] rounded-xl hover:bg-[var(--color-surface-subtle)] transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
              <span>Limpiar búsqueda</span>
            </button>
          </div>

          {/* Tarjetas de resultados filtrados */}
          {(() => {
            const q = searchQuery.toLowerCase().trim();
            const cleanQ = q.replace(/[.,]/g, '');
            const matchedRes = sedeResidentes.filter(
              (r) =>
                r.nombreCompleto.toLowerCase().includes(q) ||
                r.identificacion.toLowerCase().includes(cleanQ) ||
                r.habitacion.toLowerCase().includes(q) ||
                r.codigoExpediente.toLowerCase().includes(q)
            );
            const matchedWork = trabajadores.filter(
              (t) =>
                t.nombreCompleto.toLowerCase().includes(q) ||
                t.identificacion.toLowerCase().includes(cleanQ) ||
                t.cargo.toLowerCase().includes(q) ||
                t.area.toLowerCase().includes(q)
            );

            if (matchedRes.length === 0 && matchedWork.length === 0) {
              return (
                <div className="p-8 text-center bg-white rounded-2xl border border-dashed border-[var(--color-border)] space-y-1">
                  <p className="font-semibold text-sm text-[var(--color-primary-dark)]">
                    No se encontraron coincidencias para "{searchQuery}"
                  </p>
                  <p className="text-xs text-[var(--color-text-sec)]">
                    Prueba buscando por nombre, número de documento, habitación o especialidad.
                  </p>
                </div>
              );
            }

            return (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {matchedRes.map((res) => (
                  <div
                    key={res.id}
                    onClick={() => {
                      setSelectedResidente(res);
                      setIsResidenteDetailOpen(true);
                    }}
                    className="p-4 bg-white rounded-2xl border border-[var(--color-border)] hover:border-[var(--color-accent)] shadow-2xs cursor-pointer transition-all flex flex-col justify-between space-y-3 group"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <ResidentAvatar
                          fotoUrl={res.fotoUrl}
                          nombres={res.nombres}
                          apellidos={res.apellidos}
                          nombreCompleto={res.nombreCompleto}
                          sizeClass="w-11 h-11"
                          roundedClass="rounded-full"
                          textClass="text-sm"
                        />
                        <div>
                          <h4 className="font-serif font-bold text-sm text-[var(--color-primary-dark)] group-hover:text-[var(--color-accent)] transition-colors">
                            {res.nombreCompleto}
                          </h4>
                          <div className="text-xs text-[var(--color-text-sec)] font-sans">
                            {res.codigoExpediente} • CC {res.identificacion}
                          </div>
                        </div>
                      </div>
                      <span className="text-[10px] font-bold text-[var(--color-success-text)] bg-[var(--color-success-bg)] px-2 py-0.5 rounded-md">
                        {res.estado}
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-xs pt-2 border-t border-[var(--color-border)]/60 text-[var(--color-text-sec)]">
                      <span className="text-[var(--color-accent-strong)] font-bold flex items-center gap-1 group-hover:translate-x-0.5 transition-transform ml-auto">
                        Ver Expediente →
                      </span>
                    </div>
                  </div>
                ))}

                {matchedWork.map((w) => (
                  <div
                    key={w.id}
                    onClick={() => setActiveTab('trabajadores')}
                    className="p-4 bg-white rounded-2xl border border-[var(--color-border)] hover:border-[var(--color-primary)] cursor-pointer transition-all flex flex-col justify-between space-y-3 group"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <img
                          src={resolverAvatarUrl(w.avatarUrl)}
                          alt={w.nombreCompleto}
                          onError={(e) => {
                            e.currentTarget.onerror = null;
                            e.currentTarget.src = DEFAULT_AVATAR;
                          }}
                          className="w-11 h-11 rounded-full object-cover border border-[var(--color-primary)]/20 shrink-0"
                        />
                        <div>
                          <h4 className="font-serif font-bold text-sm text-[var(--color-primary-dark)] group-hover:text-[var(--color-primary)] transition-colors">
                            {w.nombreCompleto}
                          </h4>
                          <div className="text-xs text-[var(--color-accent-strong)] font-semibold">{w.cargo}</div>
                        </div>
                      </div>
                      <span className="text-[11px] font-bold text-[var(--color-primary-dark)] bg-[var(--color-special-bg)] px-2 py-0.5 rounded-lg">
                        {w.estado}
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-xs pt-2 border-t border-[var(--color-border)]/60 text-[var(--color-text-sec)]">
                      <span>Área: <strong className="text-[var(--color-primary-dark)]">{w.area}</strong></span>
                      <span className="text-[var(--color-primary-dark)] font-bold flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
                        Ver en Talento →
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            );
          })()}
        </div>
      )}

      {/* 2. Tarjetas de Indicadores (KPIs) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* KPI 1: Ocupación */}
        <div
          onClick={() => setActiveTab('residentes')}
          className="admin-card p-5 cursor-pointer hover:border-[var(--color-accent)] group"
        >
          <div className="flex items-center justify-between">
            <span className="text-sm font-bold text-[var(--color-text-sec)]">Ocupación de camas</span>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setIsEditSedeOpen(true);
              }}
              className="p-1.5 bg-[var(--color-pending-bg)] hover:bg-[var(--color-pending-bg-hover)] text-[var(--color-pending-text)] rounded-lg border border-[var(--color-pending-border)] transition-colors cursor-pointer"
              title="Editar número de camas y sede"
            >
              <Edit3 className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="flex items-baseline gap-2 mt-3">
            <span className="text-3xl font-bold text-[var(--color-primary-dark)]">
              {metrics.porcentajeOcupacion}%
            </span>
            <span className="text-xs text-[var(--color-text-sec)]">
              ({metrics.totalResidentes} de {metrics.capacidadTotal} camas)
            </span>
          </div>
          <div className="w-full h-2 bg-[var(--color-surface-subtle)] rounded-full overflow-hidden mt-3">
            <div
              className="h-full bg-[var(--color-accent-strong)] rounded-full"
              style={{ width: `${metrics.porcentajeOcupacion}%` }}
            />
          </div>
        </div>

        {/* KPI 2: Personal en Turno */}
        <div
          onClick={() => setActiveTab('turnos')}
          className="admin-card p-5 cursor-pointer hover:border-[var(--color-primary)] group"
        >
          <div className="flex items-center justify-between">
            <span className="text-sm font-bold text-[var(--color-text-sec)]">Personal activo ahora</span>
            <div className="w-8 h-8 rounded-xl bg-[var(--color-special-bg)] text-[var(--color-primary-dark)] flex items-center justify-center">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2 mt-3">
            <span className="text-3xl font-bold text-[var(--color-primary-dark)]">
              {activeShift ? activeShift.trabajadoresAsignados.length : metrics.personalActivoTurno}
            </span>
            <span className="text-xs font-semibold text-[var(--color-success-text)] bg-[var(--color-success-bg)] px-2 py-0.5 rounded-md">
              {activeShift ? activeShift.tipo : 'Sin turno'}
            </span>
          </div>
          <p className="text-xs text-[var(--color-text-sec)] mt-2">
            Cobertura mínima requerida: {activeShift ? activeShift.coberturaMinimaRequerida : 0} personas
          </p>
        </div>

        {/* KPI 3: Permisos Pendientes */}
        <div
          onClick={() => setActiveTab('permisos')}
          className="admin-card p-5 cursor-pointer hover:border-[var(--color-primary-dark)] group"
        >
          <div className="flex items-center justify-between">
            <span className="text-sm font-bold text-[var(--color-text-sec)]">Permisos pendientes</span>
            <div className="w-8 h-8 rounded-xl bg-[var(--color-special-bg)] text-[var(--color-primary-dark)] flex items-center justify-center">
              <FileCheck2 className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2 mt-3">
            <span className="text-3xl font-bold text-[var(--color-primary-dark)]">
              {pendingLeaves.length}
            </span>
            <span className="text-xs text-[var(--color-text-sec)]">por coordinar</span>
          </div>
          <p className="text-xs text-[var(--color-text-sec)] mt-2">
            Incapacidades y licencias de personal
          </p>
        </div>

        {/* KPI 4: Incidentes Activos */}
        <div
          onClick={() => setActiveTab('clinico')}
          className="admin-card p-5 cursor-pointer hover:border-[var(--color-alert-text)] group"
        >
          <div className="flex items-center justify-between">
            <span className="text-sm font-bold text-[var(--color-text-sec)]">Incidentes clínicos</span>
            <div className="w-8 h-8 rounded-xl bg-[var(--color-alert-bg)] text-[var(--color-alert-text)] flex items-center justify-center">
              <ShieldAlert className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2 mt-3">
            <span className="text-3xl font-bold text-[var(--color-primary-dark)]">
              {activeIncidents.length}
            </span>
            <span className="text-xs font-semibold text-[var(--color-alert-text)] bg-[var(--color-alert-bg)] px-2 py-0.5 rounded-md">
              En seguimiento
            </span>
          </div>
          <p className="text-xs text-[var(--color-text-sec)] mt-2">
            Caídas o variaciones de signos vitales
          </p>
        </div>
      </div>

      {/* 3. Sección Doble: Turno Activo y Censo Rápido */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Columna Izquierda: Personal en Guardia Activa */}
        <div className="lg:col-span-2 admin-card p-6 space-y-4">
          {activeShift ? (
            <>
              <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-3 h-3 rounded-full bg-[var(--color-success-text)] animate-pulse" />
                  <h3 className="font-serif font-bold text-base text-[var(--color-primary-dark)]">
                    {activeShift.nombre}
                  </h3>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs font-sans font-bold text-[var(--color-primary-dark)] bg-[var(--color-special-bg)] px-2.5 py-1 rounded-lg">
                    {activeShift.horario}
                  </span>
                  <button
                    type="button"
                    onClick={() => setActiveTab('turnos')}
                    className="text-xs font-bold text-[var(--color-accent)] hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    <span>Gestionar Turnos</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {activeShift.alertas && (
                <div className="p-3 bg-[var(--color-pending-bg)] border border-[var(--color-accent)] rounded-xl flex items-center gap-2.5 text-xs text-[var(--color-pending-text)] font-semibold">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>{activeShift.alertas}</span>
                </div>
              )}

              <div className="space-y-2.5">
                {activeShift.trabajadoresAsignados.length === 0 ? (
                  <div className="p-6 text-center text-xs text-[var(--color-text-sec)]">
                    No hay colaboradores asignados a este turno actualmente.
                  </div>
                ) : (
                  activeShift.trabajadoresAsignados.map((worker) => {
                    const master = trabajadores.find((t) => t.id === worker.idTrabajador);
                    const nombre = master?.nombreCompleto || worker.nombre;
                    const cargo = master?.cargo || worker.cargo;
                    const area = master?.area || worker.area;
                    const avatar = master?.avatarUrl || worker.avatarUrl;

                    return (
                      <div
                        key={worker.idTrabajador}
                        className="flex items-center justify-between p-3 bg-[var(--color-page-bg)] rounded-xl border border-[var(--color-border)]"
                      >
                        <div className="flex items-center gap-3">
                          <img
                            src={resolverAvatarUrl(avatar)}
                            alt={nombre}
                            onError={(e) => {
                              e.currentTarget.onerror = null;
                              e.currentTarget.src = DEFAULT_AVATAR;
                            }}
                            className="w-10 h-10 rounded-full object-cover border border-[var(--color-primary)]/20"
                          />
                          <div>
                            <div className="text-sm font-bold text-[var(--color-primary-dark)]">{nombre}</div>
                            <div className="text-xs text-[var(--color-text-sec)]">{cargo} • <span className="text-[var(--color-primary)] font-semibold">{area}</span></div>
                          </div>
                        </div>
                        <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-white border border-[var(--color-border)] text-[var(--color-success-text)]">
                          En servicio activo
                        </span>
                      </div>
                    );
                  })
                )}
              </div>
            </>
          ) : (
            <div className="p-8 text-center space-y-2 flex flex-col items-center justify-center">
              <Clock className="w-12 h-12 text-[var(--color-text-sec)] opacity-40" />
              <h4 className="font-serif font-bold text-base text-[var(--color-text-main)]">
                Sin turnos activos asignados
              </h4>
              <p className="text-sm text-[var(--color-text-sec)]">
                No hay cuadrantes configurados actualmente.
              </p>
            </div>
          )}
        </div>

        {/* Columna Derecha: Alertas Clínicas y Novedades */}
        <div className="admin-card p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-3">
            <h3 className="font-serif font-bold text-base text-[var(--color-primary-dark)]">
              Alertas Clínicas Recientes
            </h3>
            <button
              type="button"
              onClick={() => setActiveTab('clinico')}
              className="text-xs font-bold text-[var(--color-primary-dark)] hover:underline cursor-pointer"
            >
              Ver todas
            </button>
          </div>

          <div className="space-y-3">
            {activeIncidents.map((inc) => (
              <div
                key={inc.id}
                className="p-3 bg-[var(--color-pending-bg)] rounded-xl border border-[var(--color-pending-border)] space-y-1"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[var(--color-pending-text)] flex items-center gap-1.5">
                    <ShieldAlert className="w-3.5 h-3.5" />
                    {inc.tipo}
                  </span>
                  <span className="text-xs text-[var(--color-text-sec)]">
                    {inc.fechaHora}
                  </span>
                </div>
                <p className="text-xs font-semibold text-[var(--color-primary-dark)]">
                  {inc.nombreResidente}
                </p>
                <p className="text-[11px] text-[var(--color-text-sec)] line-clamp-2">
                  {inc.descripcion}
                </p>
              </div>
            ))}

            {activeIncidents.length === 0 && (
              <div className="p-6 text-center text-xs text-[var(--color-text-sec)]">
                No hay alertas críticas activas en este turno.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
