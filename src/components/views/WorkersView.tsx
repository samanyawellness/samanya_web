import { usePersistedViewState } from '../../hooks/usePersistedViewState';
import React, { useState, useMemo, useEffect } from 'react';
import { useAdmin } from '../../context/AdminContext';
import {
  UserCheck,
  UserPlus,
  Phone,
  Mail,
  Briefcase,
  Shield,
  Clock,
  CheckCircle2,
  AlertCircle,
  Edit3,
  Search,
  X,
  Filter,
  Trash2
} from 'lucide-react';
import { resolverAvatarUrl, obtenerIniciales } from '../../utils/avatarUtils';
import { ViewModeSelector, ViewMode } from '../common/ViewModeSelector';
import { PaginadorTabla } from '../common/PaginadorTabla';
import { SearchableFilterInput } from '../common/SearchableFilterInput';
import { SearchableSelectFilter } from '../common/SearchableSelectFilter';

const WorkerAvatar: React.FC<{
  avatarUrl?: string;
  iniciales: string;
  nombre: string;
  esAdmin: boolean;
  sizeClass?: string;
}> = ({ avatarUrl, iniciales, nombre, esAdmin, sizeClass = 'w-12 h-12 text-base' }) => {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [avatarUrl]);

  const resolved = avatarUrl?.trim() ? resolverAvatarUrl(avatarUrl, iniciales) : '';
  const showImage = Boolean(resolved) && !resolved.startsWith('data:image/svg+xml') && !failed;

  if (showImage) {
    return (
      <img
        src={resolved}
        alt={nombre}
        onError={() => setFailed(true)}
        className={`${sizeClass} rounded-xl object-cover shrink-0 border ${
          esAdmin ? 'border-[var(--color-accent)] ring-2 ring-[var(--color-accent)]/40' : 'border-[var(--color-primary)]/20'
        }`}
      />
    );
  }

  return (
    <div
      aria-label={nombre}
      className={`${sizeClass} rounded-xl shrink-0 flex items-center justify-center font-serif font-bold border ${
        esAdmin
          ? 'bg-[var(--color-primary-dark)] text-white border-[var(--color-accent)] ring-2 ring-[var(--color-accent)]/40'
          : 'bg-[var(--color-primary-dark)] text-white border-[var(--color-primary)]/20'
      }`}
    >
      {iniciales}
    </div>
  );
};

export const WorkersView: React.FC = () => {
  const {
    trabajadores,
    currentUser,
    searchQuery,
    setIsRegisterWorkerOpen,
    actualizarEstadoTrabajador,
    ocultarTrabajador,
    showConfirm,
    activeSede,
    setEditingTrabajador,
    setIsEditTrabajadorOpen
  } = useAdmin();

  const [filterArea, setFilterArea] = usePersistedViewState<string>('talento.filterArea', 'TODAS');
  const [filterEstado, setFilterEstado] = usePersistedViewState<string>('talento.filterEstado', 'TODOS');
  const [searchTerm, setSearchTerm] = usePersistedViewState<string>('talento.searchTerm', '');
  const [viewMode, setViewMode] = usePersistedViewState<ViewMode>('talento.viewMode', 'grid');
  const [paginaActual, setPaginaActual] = usePersistedViewState('talento.paginaActual', 1);

  const itemsPorPagina = viewMode === 'grid' ? 9 : 10;

  const handleConfirmarEliminar = async (id: number, nombreCompleto: string) => {
    const confirmado = await showConfirm({
      title: 'Eliminar colaborador',
      message: `¿Está seguro de eliminar a ${nombreCompleto}? El colaborador dejará de mostrarse en el aplicativo.`,
      type: 'danger',
      confirmText: 'Eliminar',
      cancelText: 'Cancelar'
    });
    if (confirmado) {
      await ocultarTrabajador(id);
    }
  };

  const totalAdminsSede = useMemo(() => {
    return trabajadores.filter(
      (w) =>
        w.idCentro === activeSede.id &&
        (w.id === 1 ||
          w.area === 'Administrativo' ||
          Boolean(currentUser && (w.id === currentUser.id || w.email === currentUser.email)))
    ).length;
  }, [trabajadores, activeSede.id, currentUser]);

  // Reset pagination on filter or view mode changes
  useEffect(() => {
    setPaginaActual(1);
  }, [searchTerm, searchQuery, filterArea, filterEstado, viewMode]);

  const filtered = useMemo(() => {
    return trabajadores.filter((t) => {
      const effectiveQuery = (searchTerm || searchQuery || '').trim().toLowerCase();
      if (effectiveQuery) {
        const cleanQ = effectiveQuery.replace(/[.,]/g, '');
        const match =
          t.nombreCompleto.toLowerCase().includes(effectiveQuery) ||
          t.identificacion.includes(cleanQ) ||
          t.cargo.toLowerCase().includes(effectiveQuery) ||
          t.area.toLowerCase().includes(effectiveQuery) ||
          (t.telefono && t.telefono.includes(effectiveQuery)) ||
          (t.email && t.email.toLowerCase().includes(effectiveQuery)) ||
          (t.eps && t.eps.toLowerCase().includes(effectiveQuery)) ||
          (t.arl && t.arl.toLowerCase().includes(effectiveQuery));
        if (!match) return false;
      }

      if (filterArea !== 'TODAS' && t.area !== filterArea) {
        return false;
      }

      if (filterEstado !== 'TODOS' && t.estado !== filterEstado) {
        return false;
      }

      return true;
    });
  }, [trabajadores, searchTerm, searchQuery, filterArea, filterEstado]);

  // Pagination calculation
  const totalPaginas = Math.ceil(filtered.length / itemsPorPagina) || 1;
  const paginados = useMemo(() => {
    const inicio = (paginaActual - 1) * itemsPorPagina;
    return filtered.slice(inicio, inicio + itemsPorPagina);
  }, [filtered, paginaActual, itemsPorPagina]);

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Header Sección */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h2 className="font-serif text-2xl font-bold text-[var(--color-text-main)]">
          Talento
        </h2>

        <button
          type="button"
          onClick={() => setIsRegisterWorkerOpen(true)}
          className="min-h-[44px] flex items-center gap-2 px-4 py-2 bg-[var(--color-primary-dark)] hover:bg-[var(--color-primary)] text-white font-bold rounded-xl text-xs transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <UserCheck className="w-4 h-4" />
          <span>Registrar Colaborador</span>
        </button>
      </div>

      {/* Barra de Búsqueda, Filtros y Selector de Vista */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-4 bg-[var(--color-card-bg)] rounded-2xl">
        <div className="flex flex-wrap items-center gap-3 flex-1 min-w-[280px]">
          <SearchableFilterInput
            value={searchTerm}
            onChange={setSearchTerm}
            placeholder="Buscar colaborador por nombre, cargo o documento..."
            options={trabajadores
              .filter((t) => t.idCentro === activeSede.id)
              .map((t) => ({
                id: t.id,
                label: t.nombreCompleto,
                sublabel: t.cargo
              }))}
          />

          {/* Filtro Área con búsqueda */}
          <SearchableSelectFilter
            value={filterArea}
            onChange={(val) => setFilterArea(val === 'TODOS' ? 'TODAS' : val)}
            allLabel="Todas las Áreas"
            placeholder="Escribir área..."
            options={[
              { value: 'Enfermería', label: 'Enfermería' },
              { value: 'Cuidado Asistencial', label: 'Cuidado Asistencial' },
              { value: 'Medicina / Especialistas', label: 'Medicina / Especialistas' },
              { value: 'Nutrición / Cocina', label: 'Nutrición / Cocina' },
              { value: 'Servicios Generales', label: 'Servicios Generales' },
              { value: 'Administrativo', label: 'Administrativo' }
            ]}
          />

          {/* Filtro Estado */}
          <select
            value={filterEstado}
            onChange={(e) => setFilterEstado(e.target.value)}
            className="px-3 py-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-page-bg)] text-xs font-semibold text-[var(--color-text-main)] focus:outline-none focus:border-[var(--color-primary)]"
          >
            <option value="TODOS">Todos los Estados</option>
            <option value="Activo">Activos</option>
            <option value="En Permiso">En Permiso / Baja</option>
            <option value="Inactivo">Inactivos</option>
          </select>
        </div>

        {/* Selector de Modo de Visualización */}
        <div className="flex items-center gap-3">
          <ViewModeSelector viewMode={viewMode} onChange={setViewMode} />
          <span className="text-xs text-[var(--color-text-sec)] font-sans whitespace-nowrap hidden md:inline">
            {filtered.length} colaborador(es)
          </span>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* VISTA 1: MODO TARJETAS (GRID) */}
      {/* ========================================================================= */}
      {viewMode === 'grid' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {paginados.map((worker) => {
            const esUsuarioActual = Boolean(currentUser && (worker.id === currentUser.id || worker.email === currentUser.email));
            const esAdmin =
              worker.id === 1 ||
              worker.area === 'Administrativo' ||
              esUsuarioActual;
            const workerAvatar = esUsuarioActual ? currentUser?.avatarUrl : worker.avatarUrl;
            const iniciales = obtenerIniciales(worker.nombres, worker.apellidos, worker.nombreCompleto);
            const cargoMostrado = esAdmin ? 'Administrador' : worker.cargo;

            return (
              <div
                key={worker.id}
                className={`admin-card p-5 space-y-4 hover:border-[var(--color-primary)] transition-all flex flex-col justify-between ${
                  esAdmin
                    ? 'border-[var(--color-accent)]/60 bg-linear-to-b from-[#FAF7F0] via-white to-white shadow-xs ring-1 ring-[var(--color-accent)]/30'
                    : ''
                }`}
              >
                <div>
                  {/* Cabecera */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <WorkerAvatar
                        avatarUrl={workerAvatar}
                        iniciales={iniciales}
                        nombre={worker.nombreCompleto}
                        esAdmin={Boolean(esAdmin)}
                      />
                      <div>
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <h4 className="font-serif font-bold text-base text-[var(--color-text-main)] leading-snug">
                            {worker.nombreCompleto}
                          </h4>
                        </div>
                        <div className="text-xs text-[var(--color-text-sec)] font-semibold">
                          {cargoMostrado}
                        </div>
                      </div>
                    </div>

                    <span
                      className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                        worker.estado === 'Activo'
                          ? 'bg-[var(--color-success-bg)] text-[var(--color-success-text)]'
                          : worker.estado === 'En Permiso'
                          ? 'bg-[var(--color-pending-bg)] text-[var(--color-pending-text)]'
                          : 'bg-[var(--color-alert-bg)] text-[var(--color-alert-text)]'
                      }`}
                    >
                      {worker.estado}
                    </span>
                  </div>

                  {/* Área y Contrato */}
                  <div className="mt-4 pt-3 border-t border-[var(--color-border)]/60 space-y-2 text-xs text-[var(--color-text-main)]">
                    <div className="flex items-center justify-between">
                      <span className="text-[var(--color-text-sec)]">Área:</span>
                      <span className="font-bold text-[var(--color-primary-dark)] bg-[var(--color-page-bg)] px-2 py-0.5 rounded-md border border-[var(--color-border)]">
                        {worker.area}
                      </span>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="text-[var(--color-text-sec)]">Contrato:</span>
                      <span className="font-semibold text-[var(--color-primary-dark)]">{worker.tipoContrato}</span>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="text-[var(--color-text-sec)]">Turno Habitual:</span>
                      <span className="font-semibold text-[var(--color-primary-dark)] bg-[var(--color-special-bg)] px-2 py-0.5 rounded-md text-[11px]">
                        {worker.turnoHabitual || 'Rotativo'}
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-[11px] text-[var(--color-text-sec)] pt-1">
                      <span>EPS: {worker.eps}</span>
                      <span>ARL: {worker.arl}</span>
                    </div>
                  </div>

                  {/* Contacto */}
                  <div className="mt-3 pt-2 border-t border-[var(--color-border)]/40 space-y-1 text-xs text-[var(--color-text-sec)]">
                    <div className="flex items-center gap-2">
                      <Phone className="w-3.5 h-3.5 text-[var(--color-primary)]" />
                      <span>{worker.telefono}</span>
                    </div>
                    {worker.email && (
                      <div className="flex items-center gap-2">
                        <Mail className="w-3.5 h-3.5 text-[var(--color-text-sec)]" />
                        <span className="truncate">{worker.email}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Acciones Editar y Cambiar Estado */}
                <div className="pt-3 border-t border-[var(--color-border)]/60 mt-3 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingTrabajador(worker);
                      setIsEditTrabajadorOpen(true);
                    }}
                    className="min-h-[44px] py-2 px-3.5 font-bold rounded-xl text-xs flex items-center gap-1.5 transition-colors cursor-pointer bg-[var(--color-special-bg)] hover:bg-[var(--color-special-bg-hover)] text-[var(--color-special-text)]"
                    title="Editar colaborador"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Editar</span>
                  </button>

                  <div className="flex items-center gap-2">
                    <span className="text-[11px] text-[var(--color-text-sec)] font-sans hidden sm:inline">
                      {worker.tipoIdentificacion} {worker.identificacion}
                    </span>

                    {esAdmin && worker.id === 1 ? (
                      <span className="text-[11px] font-bold text-[var(--color-text-sec)] bg-[var(--color-page-bg)] px-2 py-0.5 rounded-md border border-[var(--color-border)]">
                        Cuenta Principal
                      </span>
                    ) : worker.estado === 'Activo' ? (
                      <button
                        type="button"
                        onClick={() => actualizarEstadoTrabajador(worker.id, 'Inactivo')}
                        className="min-h-[36px] px-3 py-1.5 bg-[var(--color-alert-bg)] hover:bg-[var(--color-alert-bg)] text-[var(--color-alert-text)] font-bold rounded-xl text-xs transition-colors cursor-pointer"
                      >
                        Inactivar
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => actualizarEstadoTrabajador(worker.id, 'Activo')}
                        className="min-h-[36px] px-3 py-1.5 bg-[var(--color-success-bg)] hover:bg-[var(--color-success-bg-hover)] text-[var(--color-success-text)] font-bold rounded-xl text-xs transition-colors cursor-pointer"
                      >
                        Activar
                      </button>
                    )}
                    {!esUsuarioActual && !(esAdmin && totalAdminsSede <= 1) && (
                      <button
                        type="button"
                        onClick={() => handleConfirmarEliminar(worker.id, worker.nombreCompleto)}
                        className="min-h-[36px] inline-flex items-center gap-1 px-3 py-1.5 bg-[var(--color-alert-bg)] hover:bg-[var(--color-alert-bg)] text-[var(--color-alert-text)] font-bold rounded-xl text-xs transition-colors cursor-pointer"
                        title="Eliminar colaborador"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Eliminar</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ========================================================================= */}
      {/* VISTA 2: MODO LISTA COMPACTA */}
      {/* ========================================================================= */}
      {viewMode === 'list' && (
        <div className="space-y-3">
          {paginados.map((worker) => {
            const esUsuarioActual = Boolean(currentUser && (worker.id === currentUser.id || worker.email === currentUser.email));
            const esAdmin =
              worker.id === 1 ||
              worker.area === 'Administrativo' ||
              esUsuarioActual;
            const workerAvatar = esUsuarioActual ? currentUser?.avatarUrl : worker.avatarUrl;
            const iniciales = obtenerIniciales(worker.nombres, worker.apellidos, worker.nombreCompleto);
            const cargoMostrado = esAdmin ? 'Administrador' : worker.cargo;

            return (
              <div
                key={worker.id}
                className={`bg-white rounded-2xl border p-4 hover:border-[var(--color-primary)] transition-all flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xs ${
                  esAdmin
                    ? 'border-[var(--color-accent)]/60 bg-linear-to-r from-[#FAF7F0] via-white to-white ring-1 ring-[var(--color-accent)]/30'
                    : 'border-[var(--color-border)]'
                }`}
              >
                <div className="flex items-start gap-4 flex-1">
                  <WorkerAvatar
                    avatarUrl={workerAvatar}
                    iniciales={iniciales}
                    nombre={worker.nombreCompleto}
                    esAdmin={Boolean(esAdmin)}
                  />

                  <div className="space-y-1 flex-1 min-w-[200px]">
                    <div className="flex flex-wrap items-center gap-2">
                      <h4 className="font-serif font-bold text-base text-[var(--color-primary-dark)]">
                        {worker.nombreCompleto}
                      </h4>
                      {esAdmin && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#7A531A] bg-[var(--color-pending-bg)] border border-[var(--color-accent)] px-1.5 py-0.2 rounded-full">
                          <Shield className="w-2.5 h-2.5 text-[var(--color-accent)]" />
                          Admin
                        </span>
                      )}
                      <span className="text-xs text-[var(--color-accent)] font-semibold">
                        • {cargoMostrado}
                      </span>
                      <span className="font-bold text-[var(--color-primary-dark)] bg-[var(--color-page-bg)] px-2 py-0.5 rounded-md border border-[var(--color-border)] text-[11px]">
                        {worker.area}
                      </span>
                      <span
                        className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                          worker.estado === 'Activo'
                            ? 'bg-[var(--color-success-bg)] text-[var(--color-success-text)]'
                            : worker.estado === 'En Permiso'
                            ? 'bg-[var(--color-pending-bg)] text-[var(--color-pending-text)]'
                            : 'bg-[var(--color-alert-bg)] text-[var(--color-alert-text)]'
                        }`}
                      >
                        {worker.estado}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[var(--color-text-sec)]">
                      <span className="font-sans text-[var(--color-text-sec)]">
                        {worker.tipoIdentificacion} {worker.identificacion}
                      </span>
                      <span className="flex items-center gap-1 text-[var(--color-primary-dark)] font-medium">
                        <Phone className="w-3 h-3 text-[var(--color-primary)]" />
                        {worker.telefono}
                      </span>
                      {worker.email && (
                        <span className="flex items-center gap-1 text-[var(--color-text-sec)]">
                          <Mail className="w-3 h-3 text-[var(--color-text-sec)]" />
                          {worker.email}
                        </span>
                      )}
                      <span className="text-[var(--color-primary-dark)] font-semibold bg-[var(--color-special-bg)] px-1.5 py-0.2 rounded text-[11px]">
                        {worker.turnoHabitual || 'Rotativo'}
                      </span>
                      <span className="text-[11px] text-[var(--color-text-sec)]">
                        {worker.tipoContrato}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Botones de acción compactos */}
                <div className="flex items-center gap-2 shrink-0 border-t md:border-t-0 pt-2 md:pt-0 border-[var(--color-border)]">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingTrabajador(worker);
                      setIsEditTrabajadorOpen(true);
                    }}
                    className="min-h-[44px] px-3.5 py-2 font-bold rounded-xl text-xs flex items-center gap-1.5 transition-colors cursor-pointer bg-[var(--color-special-bg)] hover:bg-[var(--color-special-bg-hover)] text-[var(--color-special-text)]"
                    title="Editar colaborador"
                  >
                    <Edit3 className="w-4 h-4" />
                    <span className="hidden sm:inline">Editar</span>
                  </button>

                  {esAdmin && worker.id === 1 ? (
                    <span className="text-[11px] font-bold text-[var(--color-text-sec)] bg-[var(--color-page-bg)] px-2.5 py-2 rounded-xl border border-[var(--color-border)]">
                      Cuenta Principal
                    </span>
                  ) : worker.estado === 'Activo' ? (
                    <button
                      type="button"
                      onClick={() => actualizarEstadoTrabajador(worker.id, 'Inactivo')}
                      className="px-3 py-2 bg-[var(--color-alert-bg)] hover:bg-[var(--color-alert-bg)] text-[var(--color-alert-text)] font-bold rounded-xl text-xs transition-colors cursor-pointer"
                    >
                      Inactivar
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => actualizarEstadoTrabajador(worker.id, 'Activo')}
                      className="px-3 py-2 bg-[var(--color-success-bg)] hover:bg-[var(--color-success-bg-hover)] text-[var(--color-success-text)] font-bold rounded-xl text-xs transition-colors cursor-pointer"
                    >
                      Activar
                    </button>
                  )}
                  {!esUsuarioActual && !(esAdmin && totalAdminsSede <= 1) && (
                    <button
                      type="button"
                      onClick={() => handleConfirmarEliminar(worker.id, worker.nombreCompleto)}
                      className="inline-flex items-center gap-1 px-3 py-2 bg-[var(--color-alert-bg)] hover:bg-[var(--color-alert-bg)] text-[var(--color-alert-text)] font-bold rounded-xl text-xs transition-colors cursor-pointer"
                      title="Eliminar colaborador"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Eliminar</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ========================================================================= */}
      {/* VISTA 3: MODO TABLA COMPLETA */}
      {/* ========================================================================= */}
      {viewMode === 'table' && (
        <div className="bg-white rounded-2xl border border-[var(--color-border)] shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-[var(--color-primary-dark)] text-white border-b border-[var(--color-primary)]">
                  <th className="py-3 px-4 font-semibold uppercase tracking-wider text-[11px]">
                    Colaborador
                  </th>
                  <th className="py-3 px-4 font-semibold uppercase tracking-wider text-[11px]">
                    Identificación
                  </th>
                  <th className="py-3 px-4 font-semibold uppercase tracking-wider text-[11px]">
                    Cargo & Área
                  </th>
                  <th className="py-3 px-4 font-semibold uppercase tracking-wider text-[11px]">
                    Contacto
                  </th>
                  <th className="py-3 px-4 font-semibold uppercase tracking-wider text-[11px]">
                    Turno / Contrato
                  </th>
                  <th className="py-3 px-4 font-semibold uppercase tracking-wider text-[11px]">
                    Seguridad Social
                  </th>
                  <th className="py-3 px-4 font-semibold uppercase tracking-wider text-[11px]">
                    Estado
                  </th>
                  <th className="py-3 px-4 font-semibold uppercase tracking-wider text-[11px] text-center">
                    Acciones
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-border)]/60">
                {paginados.map((worker) => {
                  const esUsuarioActual = Boolean(currentUser && (worker.id === currentUser.id || worker.email === currentUser.email));
                  const esAdmin =
                    worker.id === 1 ||
                    worker.area === 'Administrativo' ||
                    esUsuarioActual;
                  const workerAvatar = esUsuarioActual ? currentUser?.avatarUrl : worker.avatarUrl;
                  const iniciales = obtenerIniciales(worker.nombres, worker.apellidos, worker.nombreCompleto);
                  const cargoMostrado = esAdmin ? 'Administrador' : worker.cargo;

                  return (
                    <tr
                      key={worker.id}
                      className={`hover:bg-[var(--color-page-bg)]/70 transition-colors ${
                        esAdmin ? 'bg-[#FAF7F0]/40' : ''
                      }`}
                    >
                      {/* Colaborador */}
                      <td className="py-3 px-4 font-semibold text-[var(--color-primary-dark)]">
                        <div className="flex items-center gap-2.5">
                          <WorkerAvatar
                            avatarUrl={workerAvatar}
                            iniciales={iniciales}
                            nombre={worker.nombreCompleto}
                            esAdmin={Boolean(esAdmin)}
                            sizeClass="w-9 h-9 text-xs"
                          />
                          <div>
                            <div className="font-bold text-[var(--color-primary-dark)] flex items-center gap-1.5">
                              <span>{worker.nombreCompleto}</span>
                              {esAdmin && (
                                <span className="inline-flex items-center gap-0.5 text-[9px] font-bold text-[#7A531A] bg-[var(--color-pending-bg)] border border-[var(--color-accent)] px-1.5 py-0.2 rounded-full">
                                  <Shield className="w-2.5 h-2.5 text-[var(--color-accent)]" />
                                  Admin
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Identificación */}
                      <td className="py-3 px-4 font-sans text-[var(--color-text-sec)] whitespace-nowrap">
                        {worker.tipoIdentificacion} {worker.identificacion}
                      </td>

                      {/* Cargo & Área */}
                      <td className="py-3 px-4">
                        <div className="font-bold text-[var(--color-primary-dark)]">{cargoMostrado}</div>
                        <div className="text-[11px] text-[var(--color-text-sec)]">{worker.area}</div>
                      </td>

                      {/* Contacto */}
                      <td className="py-3 px-4 whitespace-nowrap">
                        <div className="flex items-center gap-1.5">
                          <Phone className="w-3 h-3 text-[var(--color-primary)]" />
                          <span className="font-bold text-[var(--color-primary-dark)]">{worker.telefono}</span>
                        </div>
                        {worker.email && (
                          <div className="text-[10px] text-[var(--color-text-sec)] truncate max-w-[150px]">
                            {worker.email}
                          </div>
                        )}
                      </td>

                      {/* Turno / Contrato */}
                      <td className="py-3 px-4 whitespace-nowrap">
                        <span className="text-[10px] font-semibold text-[var(--color-primary-dark)] bg-[var(--color-special-bg)] px-2 py-0.5 rounded">
                          {worker.turnoHabitual || 'Rotativo'}
                        </span>
                        <div className="text-[10px] text-[var(--color-text-sec)] mt-0.5">{worker.tipoContrato}</div>
                      </td>

                      {/* Seguridad Social */}
                      <td className="py-3 px-4 whitespace-nowrap text-[11px] text-[var(--color-text-sec)]">
                        <div>EPS: {worker.eps}</div>
                        <div>ARL: {worker.arl}</div>
                      </td>

                      {/* Estado */}
                      <td className="py-3 px-4 whitespace-nowrap">
                        <span
                          className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                            worker.estado === 'Activo'
                              ? 'bg-[var(--color-success-bg)] text-[var(--color-success-text)]'
                              : worker.estado === 'En Permiso'
                              ? 'bg-[var(--color-pending-bg)] text-[var(--color-pending-text)]'
                              : 'bg-[var(--color-alert-bg)] text-[var(--color-alert-text)]'
                          }`}
                        >
                          {worker.estado}
                        </span>
                      </td>

                      {/* Acciones */}
                      <td className="py-3 px-4 text-center whitespace-nowrap">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingTrabajador(worker);
                              setIsEditTrabajadorOpen(true);
                            }}
                            className="p-2 rounded-lg transition-colors cursor-pointer bg-[var(--color-special-bg)] hover:bg-[var(--color-special-bg-hover)] text-[var(--color-special-text)]"
                            title="Editar colaborador"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>

                          {esAdmin && worker.id === 1 ? (
                            <span className="text-[9px] font-bold text-[var(--color-text-sec)] bg-[var(--color-page-bg)] px-1.5 py-1 rounded border border-[var(--color-border)]">
                              Principal
                            </span>
                          ) : worker.estado === 'Activo' ? (
                            <button
                              type="button"
                              onClick={() => actualizarEstadoTrabajador(worker.id, 'Inactivo')}
                              className="px-2 py-1 bg-[var(--color-alert-bg)] hover:bg-[var(--color-alert-bg)] text-[var(--color-alert-text)] font-bold rounded-lg text-[10px] transition-colors cursor-pointer"
                            >
                              Inactivar
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => actualizarEstadoTrabajador(worker.id, 'Activo')}
                              className="px-2 py-1 bg-[var(--color-success-bg)] hover:bg-[var(--color-success-bg-hover)] text-[var(--color-success-text)] font-bold rounded-lg text-[10px] transition-colors cursor-pointer"
                            >
                              Activar
                            </button>
                          )}
                          {!esUsuarioActual && !(esAdmin && totalAdminsSede <= 1) && (
                            <button
                              type="button"
                              onClick={() => handleConfirmarEliminar(worker.id, worker.nombreCompleto)}
                              className="inline-flex items-center gap-1 px-2 py-1 bg-[var(--color-alert-bg)] hover:bg-[var(--color-alert-bg)] text-[var(--color-alert-text)] font-bold rounded-lg text-[10px] transition-colors cursor-pointer"
                              title="Eliminar colaborador"
                            >
                              <Trash2 className="w-3 h-3" />
                              <span>Eliminar</span>
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Paginador */}
      <PaginadorTabla
        paginaActual={paginaActual}
        totalPaginas={totalPaginas}
        totalItems={filtered.length}
        itemsPorPagina={itemsPorPagina}
        itemLabel="colaboradores"
        onCambiarPagina={setPaginaActual}
        className="rounded-2xl border border-[var(--color-border)]"
      />

      {/* Estado Vacío */}
      {filtered.length === 0 && (
        <div className="p-12 text-center bg-white rounded-2xl border border-[var(--color-border)] space-y-4 max-w-xl mx-auto shadow-xs">
          <div className="w-14 h-14 rounded-2xl bg-[var(--color-success-bg)] text-[var(--color-success-text)] mx-auto flex items-center justify-center">
            <UserCheck className="w-7 h-7" />
          </div>
          <div className="space-y-1">
            <h4 className="font-serif font-bold text-lg text-[var(--color-primary-dark)]">
              {trabajadores.length === 0
                ? 'Sin Colaboradores Registrados'
                : 'No se encontraron colaboradores con los filtros aplicados'}
            </h4>
            <p className="text-xs text-[var(--color-text-sec)] max-w-md mx-auto leading-relaxed">
              {trabajadores.length === 0
                ? 'Actualmente no hay colaboradores registrados en esta sede. Puedes vincular el primer colaborador ahora.'
                : 'Ajusta los criterios de búsqueda para visualizar el personal.'}
            </p>
          </div>
          {trabajadores.length === 0 && (
            <button
              type="button"
              onClick={() => setIsRegisterWorkerOpen(true)}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-[var(--color-primary-dark)] hover:bg-[var(--color-primary-dark)] text-white font-bold rounded-xl text-xs shadow-xs transition-all cursor-pointer"
            >
              <UserPlus className="w-4 h-4" />
              <span>Registrar Primer Colaborador</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
};

