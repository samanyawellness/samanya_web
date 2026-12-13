import { usePersistedViewState } from '../../hooks/usePersistedViewState';
import React, { useState, useMemo, useEffect } from 'react';
import { useAdmin } from '../../context/AdminContext';
import { Residente } from '../../types';
import {
  Users,
  UserPlus,
  Eye,
  Edit3,
  ShieldAlert,
  Phone,
  Bed,
  Utensils,
  Activity,
  Pill,
  Package,
  ClipboardList,
  Boxes,
  ChevronRight
} from 'lucide-react';
import { ResidentAvatar } from '../common/ResidentAvatar';
import { PaginadorTabla } from '../common/PaginadorTabla';
import { ViewModeSelector, ViewMode } from '../common/ViewModeSelector';
import { SearchableFilterInput } from '../common/SearchableFilterInput';
import { SearchableSelectFilter } from '../common/SearchableSelectFilter';

export const ResidentsView: React.FC = () => {
  const {
    residentes,
    familiares,
    activeSede,
    searchQuery,
    setIsRegisterResidentOpen,
    setSelectedResidente,
    setIsResidenteDetailOpen,
    abrirFichaIngreso,
    setEditingResidente,
    setIsEditResidenteOpen,
    setEditingFamiliar,
    setIsEditFamiliarOpen,
    setIsGestionDotacionOpen,
    abrirSolicitarDotacion,
    dotaciones,
    cargarBitacoraResidente,
    abrirInventarioResidente,
    movimientosInventario
  } = useAdmin();

  const [unifiedFilter, setUnifiedFilter] = usePersistedViewState<string>('residentes.unifiedFilter', 'TODOS');
  const [searchTerm, setSearchTerm] = usePersistedViewState('residentes.searchTerm', '');
  const [viewMode, setViewMode] = usePersistedViewState<ViewMode>('residentes.viewMode', 'grid');
  const [paginaActual, setPaginaActual] = usePersistedViewState('residentes.paginaActual', 1);

  const itemsPorPagina = viewMode === 'grid' ? 9 : 10;
  const manejaInventarioSede = activeSede?.manejaInventario !== false;

  // Reseteo de página al cambiar filtros o modo
  useEffect(() => {
    setPaginaActual(1);
  }, [searchTerm, unifiedFilter, searchQuery, viewMode]);

  // Filtrado de Residentes
  const filtered = useMemo(() => {
    return residentes.filter((r) => {
      if (r.idCentro !== activeSede.id) return false;

      // Filtro por búsqueda global o local
      const effectiveQuery = (searchTerm || searchQuery || '').trim().toLowerCase();
      if (effectiveQuery) {
        const cleanQ = effectiveQuery.replace(/[.,]/g, '');
        const match =
          r.nombreCompleto.toLowerCase().includes(effectiveQuery) ||
          r.identificacion.includes(cleanQ) ||
          r.habitacion.toLowerCase().includes(effectiveQuery) ||
          r.codigoExpediente.toLowerCase().includes(effectiveQuery) ||
          (r.alertasClinicas && r.alertasClinicas.toLowerCase().includes(effectiveQuery)) ||
          r.acudientes.some((a) => a.nombreCompleto.toLowerCase().includes(effectiveQuery));
        if (!match) return false;
      }

      // Filtro unificado (Estado o Movilidad)
      if (unifiedFilter.startsWith('estado:')) {
        const val = unifiedFilter.replace('estado:', '');
        if (r.estado !== val) return false;
      } else if (unifiedFilter.startsWith('movilidad:')) {
        const val = unifiedFilter.replace('movilidad:', '');
        if (r.nivelMovilidad !== val) return false;
      }

      return true;
    });
  }, [residentes, activeSede.id, searchTerm, searchQuery, unifiedFilter]);

  // Paginación
  const totalPaginas = Math.ceil(filtered.length / itemsPorPagina) || 1;
  const paginados = useMemo(() => {
    const inicio = (paginaActual - 1) * itemsPorPagina;
    return filtered.slice(inicio, inicio + itemsPorPagina);
  }, [filtered, paginaActual, itemsPorPagina]);

  const handleOpenDetail = (res: Residente) => {
    setSelectedResidente(res);
    setIsResidenteDetailOpen(true);
    cargarBitacoraResidente(res.id).catch(() => {});
  };

  const handleEditResident = (res: Residente) => {
    setEditingResidente(res);
    setIsEditResidenteOpen(true);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Header Sección */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <h2 className="font-serif text-2xl font-bold text-[var(--color-text-main)]">
          Residentes
        </h2>

        <div className="flex items-center gap-2 overflow-x-auto custom-scrollbar pb-1 xl:pb-0">
          <button
            type="button"
            onClick={() => setIsGestionDotacionOpen(true)}
            className="min-h-[44px] flex items-center gap-2 px-3.5 py-2 bg-[var(--color-special-bg)] hover:bg-[var(--color-special-bg-hover)] text-[var(--color-special-text)] font-bold rounded-xl text-xs transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Package className="w-4 h-4" />
            <span>Catálogo Dotación</span>
          </button>

          <button
            type="button"
            onClick={() => abrirSolicitarDotacion()}
            className="min-h-[44px] flex items-center justify-center px-4 py-2 bg-[var(--color-primary-dark)] hover:bg-[var(--color-primary)] text-white font-bold rounded-xl text-xs transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <span>Solicitar Dotación</span>
          </button>

          <button
            type="button"
            onClick={() => setIsRegisterResidentOpen(true)}
            className="min-h-[44px] flex items-center gap-2 px-4 py-2 bg-[var(--color-primary-dark)] hover:bg-[var(--color-primary)] text-white font-bold rounded-xl text-xs transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <UserPlus className="w-4 h-4" />
            <span>Admitir Residente</span>
          </button>
        </div>
      </div>

      {/* Barra de Búsqueda, Filtros y Selector de Visualización */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-4 bg-[var(--color-card-bg)] rounded-2xl">
        <div className="flex flex-wrap items-center gap-3 flex-1 min-w-[280px]">
          <SearchableFilterInput
            value={searchTerm}
            onChange={setSearchTerm}
            placeholder="Buscar residente por nombre, documento o habitación..."
            options={residentes
              .filter((r) => r.idCentro === activeSede.id)
              .map((r) => ({
                id: r.id,
                label: r.nombreCompleto,
                sublabel: `Hab. ${r.habitacion}`
              }))}
          />

          {/* Filtro Único (Estado / Movilidad) con búsqueda */}
          <SearchableSelectFilter
            value={unifiedFilter}
            onChange={setUnifiedFilter}
            allLabel="Todos los filtros"
            placeholder="Escribir para filtrar..."
            options={[
              { value: 'estado:Activo', label: 'Activos', group: 'Estado' },
              { value: 'estado:En Observación', label: 'En Observación', group: 'Estado' },
              { value: 'estado:Hospitalizado', label: 'Hospitalizados', group: 'Estado' },
              { value: 'estado:Egresado', label: 'Egresados', group: 'Estado' },
              { value: 'movilidad:Independiente', label: 'Independiente', group: 'Movilidad' },
              { value: 'movilidad:Asistencia Leve', label: 'Asistencia Leve', group: 'Movilidad' },
              { value: 'movilidad:Asistencia Moderada', label: 'Asistencia Moderada', group: 'Movilidad' },
              { value: 'movilidad:Dependiente Total', label: 'Dependiente Total', group: 'Movilidad' }
            ]}
          />
        </div>

        {/* Selector de Modo de Visualización (Tarjetas, Lista, Tabla) */}
        <div className="flex items-center gap-3">
          <ViewModeSelector viewMode={viewMode} onChange={setViewMode} />
          <span className="text-xs text-[var(--color-text-sec)] font-sans whitespace-nowrap hidden md:inline">
            {filtered.length} residente(s)
          </span>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* VISTA 1: TARJETAS (GRID) */}
      {/* ========================================================================= */}
      {viewMode === 'grid' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {paginados.map((res) => {
            const mainAcudiente = res.acudientes.find((a) => a.esPrincipal) || res.acudientes[0];

            return (
              <div
                key={res.id}
                className="admin-card p-5 space-y-4 hover:border-[var(--color-accent)] transition-all flex flex-col justify-between"
              >
                <div>
                  {/* Cabecera Tarjeta */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <ResidentAvatar
                        fotoUrl={res.fotoUrl}
                        nombres={res.nombres}
                        apellidos={res.apellidos}
                        nombreCompleto={res.nombreCompleto}
                        sizeClass="w-12 h-12"
                        roundedClass="rounded-xl"
                        textClass="text-base"
                      />
                      <div>
                        <h4 className="font-serif font-bold text-base text-[var(--color-primary-dark)] leading-snug">
                          {res.nombreCompleto}
                        </h4>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className="text-xs text-[var(--color-text-sec)] font-sans">
                            {res.codigoExpediente}
                          </span>
                          <span className="text-xs text-[var(--color-text-sec)]">
                            • {res.edad} años
                          </span>
                        </div>
                      </div>
                    </div>

                    <span
                      className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                        res.estado === 'Activo'
                          ? 'bg-[var(--color-success-bg)] text-[var(--color-success-text)]'
                          : res.estado === 'En Observación'
                          ? 'bg-[var(--color-pending-bg)] text-[var(--color-pending-text)]'
                          : 'bg-[var(--color-alert-bg)] text-[var(--color-alert-text)]'
                      }`}
                    >
                      {res.estado}
                    </span>
                  </div>

                  {/* Info Cuidado */}
                  <div className="grid grid-cols-2 gap-2 mt-4 pt-3 border-t border-[var(--color-border)]/60 text-xs text-[var(--color-text-main)]">
                    <div className="flex items-center gap-1.5">
                      <Bed className="w-3.5 h-3.5 text-[var(--color-accent)]" />
                      <span>Hab. <strong>{res.habitacion}</strong> ({res.cama})</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Activity className="w-3.5 h-3.5 text-[var(--color-primary)]" />
                      <span className="truncate">{res.nivelMovilidad}</span>
                    </div>
                    <div className="flex items-center gap-1.5 col-span-2">
                      <Utensils className="w-3.5 h-3.5 text-[var(--color-primary-dark)]" />
                      <span>Dieta: <strong>{res.tipoDieta}</strong></span>
                    </div>
                  </div>

                  {/* Alertas Clínicas */}
                  {res.alertasClinicas && (
                    <div className="mt-3 p-2 bg-[var(--color-pending-bg)] rounded-lg border border-[var(--color-accent)] text-[11px] text-[var(--color-pending-text)] flex items-center gap-1.5">
                      <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">{res.alertasClinicas}</span>
                    </div>
                  )}

                  {/* Medicamentos Prescritos */}
                  {res.medicamentos && res.medicamentos.length > 0 && (
                    <div className="mt-2.5 p-2 bg-[#F2F8F5] rounded-lg border border-[#BDE0D0] text-[11px] text-[var(--color-success-text)] flex items-center justify-between">
                      <div className="flex items-center gap-1.5 truncate">
                        <Pill className="w-3.5 h-3.5 shrink-0 text-[var(--color-success-text)]" />
                        <span className="font-medium truncate">
                          {res.medicamentos.length === 1
                            ? `${res.medicamentos[0].medicamento} (${res.medicamentos[0].cantidad})`
                            : `${res.medicamentos.length} medicamentos prescritos`}
                        </span>
                      </div>
                      <span className="text-[10px] font-bold font-sans uppercase bg-[var(--color-success-bg)] px-1.5 py-0.5 rounded text-[var(--color-success-text)] shrink-0 ml-1">
                        {res.medicamentos.length} Rx
                      </span>
                    </div>
                  )}

                  {/* Familiar Responsable */}
                  {mainAcudiente && (
                    <div className="mt-3 p-2.5 bg-[var(--color-page-bg)] rounded-xl border border-[var(--color-border)] text-xs space-y-0.5">
                      <div className="flex items-center justify-between">
                        <div className="text-[10px] font-sans uppercase text-[var(--color-text-sec)] font-bold">
                          Familiar Contacto ({mainAcudiente.parentesco})
                        </div>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            const fam = familiares.find((f) => f.id === mainAcudiente.id);
                            if (fam) {
                              setEditingFamiliar(fam);
                              setIsEditFamiliarOpen(true);
                            }
                          }}
                          className="text-[11px] font-bold text-[var(--color-pending-text)] hover:text-[#7d480a] flex items-center gap-1 hover:underline cursor-pointer"
                          title="Editar información del familiar"
                        >
                          <Edit3 className="w-3 h-3" />
                          <span>Editar</span>
                        </button>
                      </div>
                      <div className="font-bold text-[var(--color-primary-dark)]">
                        {mainAcudiente.nombreCompleto}
                      </div>
                      <div className="text-[11px] text-[var(--color-text-sec)] flex items-center gap-1">
                        <Phone className="w-3 h-3 text-[var(--color-primary)]" />
                        {mainAcudiente.telefono}
                      </div>
                    </div>
                  )}

                  {/* Resumen de Dotación del Residente */}
                  {(() => {
                    const resDot = (dotaciones || []).filter((d) => d.idResidente === res.id);
                    const vencidos = resDot.filter((d) => d.semaforoCambio === 'VENCIDO').length;
                    const proximos = resDot.filter((d) => d.semaforoCambio === 'PROXIMO').length;
                    const solicitados = resDot.filter((d) => d.estadoElemento === 'Solicitado' || d.estadoElemento === 'En Trámite').length;

                    if (resDot.length === 0) {
                      return (
                        <div className="mt-2.5 p-2 bg-[var(--color-page-bg)] rounded-xl border border-[var(--color-border)] flex items-center justify-between text-xs">
                          <div className="flex items-center gap-1.5 text-[var(--color-text-sec)]">
                            <Package className="w-3.5 h-3.5 text-[var(--color-accent)]" />
                            <span>Sin dotación asignada</span>
                          </div>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              abrirSolicitarDotacion(res);
                            }}
                            className="text-[11px] font-bold text-[var(--color-pending-text)] hover:underline cursor-pointer flex items-center gap-1"
                          >
                            <ClipboardList className="w-3 h-3" />
                            <span>Solicitar</span>
                          </button>
                        </div>
                      );
                    }

                    return (
                      <div className="mt-2.5 p-2 bg-[var(--color-page-bg)] rounded-xl border border-[var(--color-border)] flex items-center justify-between text-xs">
                        <div className="flex items-center gap-1.5 text-[var(--color-primary-dark)] font-semibold">
                          <Package className="w-3.5 h-3.5 text-[var(--color-accent)]" />
                          <span>{resDot.length} artículo(s)</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          {solicitados > 0 && (
                            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-[var(--color-special-bg)] text-[var(--color-special-text)] border border-[var(--color-primary)]/30">
                              {solicitados} solic.
                            </span>
                          )}
                          {vencidos > 0 ? (
                            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-[var(--color-alert-bg)] text-[var(--color-alert-text)] border border-[var(--color-alert-text)]/30">
                              {vencidos} vencido(s)
                            </span>
                          ) : proximos > 0 ? (
                            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-[var(--color-pending-bg)] text-[var(--color-pending-text)] border border-[var(--color-pending-border)]">
                              {proximos} por renovar
                            </span>
                          ) : solicitados === 0 ? (
                            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-[var(--color-success-bg)] text-[var(--color-success-text)] border border-[var(--color-success-text)]/30">
                              Vigente
                            </span>
                          ) : null}
                        </div>
                      </div>
                    );
                  })()}

                  {/* Resumen Insumos / Inventario en Custodia */}
                  {manejaInventarioSede && (() => {
                    const movs = (movimientosInventario || []).filter((m) => m.idResidente === res.id);
                    const totalArticulos = new Set(movs.flatMap((m) => m.detalles.map((d) => d.idArticulo))).size;
                    if (totalArticulos === 0) return null;
                    return (
                      <div className="mt-2 p-2 bg-[#F0FDF4] rounded-xl border border-[#BBF7D0] flex items-center justify-between text-xs">
                        <div className="flex items-center gap-1.5 text-[var(--color-success-text)] font-semibold">
                          <Boxes className="w-3.5 h-3.5 text-[var(--color-success-text)]" />
                          <span>{totalArticulos} insumo(s) en custodia</span>
                        </div>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            abrirInventarioResidente(res);
                          }}
                          className="text-[11px] font-bold text-[var(--color-success-text)] hover:underline cursor-pointer flex items-center gap-0.5"
                          title="Ver existencias, donaciones e historial de insumos"
                        >
                          <span>Ver Insumos</span>
                          <ChevronRight className="w-3 h-3" />
                        </button>
                      </div>
                    );
                  })()}
                </div>

                {/* Botones de Acción del Residente */}
                <div className="pt-3 border-t border-[var(--color-border)]/60 mt-3 grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => handleOpenDetail(res)}
                    className="min-h-[40px] py-2 px-3 bg-[var(--color-special-bg)] hover:bg-[var(--color-special-hover)] text-[var(--color-special-text)] font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                    title="Ver ficha del residente"
                  >
                    <Eye className="w-4 h-4" />
                    <span>Ver ficha</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleEditResident(res)}
                    className="min-h-[40px] py-2 px-3 bg-[var(--color-page-bg)] hover:bg-[var(--color-surface-subtle)] text-[var(--color-text-main)] font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                    title="Editar información del residente"
                  >
                    <Edit3 className="w-4 h-4" />
                    <span>Editar</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ========================================================================= */}
      {/* VISTA 2: LISTA COMPACTA (misma estructura que tabla en tarjetas) */}
      {/* ========================================================================= */}
      {viewMode === 'list' && (
        <div className="space-y-3">
          {paginados.map((res) => {
            const mainAcudiente = res.acudientes.find((a) => a.esPrincipal) || res.acudientes[0];

            return (
              <div
                key={res.id}
                className="bg-[var(--color-card-bg)] rounded-2xl p-4 grid grid-cols-1 md:grid-cols-12 items-center gap-4 text-xs"
              >
                {/* Residente Avatar + Nombre */}
                <div className="md:col-span-3 flex items-center gap-3 min-w-0">
                  <ResidentAvatar
                    fotoUrl={res.fotoUrl}
                    nombres={res.nombres}
                    apellidos={res.apellidos}
                    nombreCompleto={res.nombreCompleto}
                    sizeClass="w-10 h-10"
                    roundedClass="rounded-full"
                    textClass="text-xs"
                  />
                  <div className="min-w-0">
                    <div className="font-bold text-[var(--color-text-main)] truncate">{res.nombreCompleto}</div>
                    <div className="text-[11px] text-[var(--color-text-sec)] font-sans">
                      Exp: {res.codigoExpediente} • {res.edad} años
                    </div>
                  </div>
                </div>

                {/* Identificación */}
                <div className="md:col-span-2 font-sans font-semibold text-[var(--color-text-main)]">
                  {res.tipoIdentificacion} {res.identificacion}
                </div>

                {/* Habitación & Cama */}
                <div className="md:col-span-1">
                  <div className="font-semibold text-[var(--color-text-main)] flex items-center gap-1.5">
                    <Bed className="w-3.5 h-3.5 text-[var(--color-text-sec)]" />
                    <span>Hab. {res.habitacion}</span>
                  </div>
                  <div className="text-[11px] text-[var(--color-text-sec)] font-sans">
                    Cama: {res.cama}
                  </div>
                </div>

                {/* Movilidad & Dieta */}
                <div className="md:col-span-2">
                  <div className="font-medium text-[var(--color-text-main)]">{res.nivelMovilidad}</div>
                  <div className="text-[11px] text-[var(--color-text-sec)]">Dieta: {res.tipoDieta}</div>
                </div>

                {/* Acudiente */}
                <div className="md:col-span-2 min-w-0">
                  {mainAcudiente ? (
                    <div>
                      <div className="font-bold text-[var(--color-text-main)] truncate">{mainAcudiente.nombreCompleto}</div>
                      <div className="text-[11px] text-[var(--color-text-sec)] flex items-center gap-1">
                        <Phone className="w-3 h-3 text-[var(--color-text-sec)]" />
                        <span className="truncate">{mainAcudiente.telefono} ({mainAcudiente.parentesco})</span>
                      </div>
                    </div>
                  ) : (
                    <span className="italic text-[var(--color-text-sec)]">Sin acudiente</span>
                  )}
                </div>

                {/* Estado */}
                <div className="md:col-span-1 flex md:justify-center">
                  <span
                    className={`text-[11px] font-bold px-2.5 py-0.5 rounded-lg whitespace-nowrap inline-flex items-center justify-center ${
                      res.estado === 'Activo'
                        ? 'bg-[var(--color-success-bg)] text-[var(--color-success-text)]'
                        : res.estado === 'En Observación'
                        ? 'bg-[var(--color-pending-bg)] text-[var(--color-pending-text)]'
                        : 'bg-[var(--color-alert-bg)] text-[var(--color-alert-text)]'
                    }`}
                  >
                    {res.estado}
                  </span>
                </div>

                {/* Acciones (Solo Ojo y Editar) */}
                <div className="md:col-span-1 flex items-center md:justify-end gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleOpenDetail(res)}
                    className="w-10 h-10 rounded-xl bg-[var(--color-special-bg)] hover:bg-[var(--color-special-hover)] text-[var(--color-special-text)] flex items-center justify-center transition-colors cursor-pointer"
                    title="Ver ficha del residente"
                  >
                    <Eye className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => handleEditResident(res)}
                    className="w-10 h-10 rounded-xl bg-[var(--color-page-bg)] hover:bg-[var(--color-surface-subtle)] text-[var(--color-text-main)] flex items-center justify-center transition-colors cursor-pointer"
                    title="Editar residente"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ========================================================================= */}
      {/* VISTA 3: TABLA DE DATOS */}
      {/* ========================================================================= */}
      {viewMode === 'table' && (
        <div className="bg-white rounded-2xl border border-[var(--color-border)] shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[var(--color-page-bg)] border-b border-[var(--color-border)] text-[var(--color-text-sec)] font-sans uppercase tracking-wider font-semibold">
                <tr>
                  <th className="py-3.5 px-4">Residente</th>
                  <th className="py-3.5 px-4">Documento</th>
                  <th className="py-3.5 px-4">Ubicación</th>
                  <th className="py-3.5 px-4">Movilidad & Dieta</th>
                  <th className="py-3.5 px-4">Acudiente Principal</th>
                  <th className="py-3.5 px-4 text-center min-w-[130px] w-36">Estado</th>
                  <th className="py-3.5 px-4 text-center">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAE7DC]">
                {paginados.map((res) => {
                  const mainAcudiente = res.acudientes.find((a) => a.esPrincipal) || res.acudientes[0];

                  return (
                    <tr key={res.id} className="hover:bg-[#FDFBF7] transition-colors">
                      {/* Residente Avatar + Nombre */}
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <ResidentAvatar
                            fotoUrl={res.fotoUrl}
                            nombres={res.nombres}
                            apellidos={res.apellidos}
                            nombreCompleto={res.nombreCompleto}
                            sizeClass="w-10 h-10"
                            roundedClass="rounded-xl"
                            textClass="text-xs"
                          />
                          <div>
                            <div className="font-bold text-[var(--color-primary-dark)]">{res.nombreCompleto}</div>
                            <div className="text-[11px] text-[var(--color-text-sec)] font-sans">
                              Exp: {res.codigoExpediente} • {res.edad} años
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Identificación */}
                      <td className="py-3 px-4 font-sans font-semibold text-[var(--color-text-main)]">
                        {res.tipoIdentificacion} {res.identificacion}
                      </td>

                      {/* Habitación & Cama */}
                      <td className="py-3 px-4">
                        <div className="font-semibold text-[var(--color-text-main)] flex items-center gap-1.5">
                          <Bed className="w-3.5 h-3.5 text-[var(--color-text-sec)]" />
                          <span>Hab. {res.habitacion}</span>
                        </div>
                        <div className="text-[11px] text-[var(--color-text-sec)] font-sans">
                          Cama: {res.cama}
                        </div>
                      </td>

                      {/* Movilidad & Dieta */}
                      <td className="py-3 px-4">
                        <div className="font-medium text-[var(--color-text-main)]">{res.nivelMovilidad}</div>
                        <div className="text-[11px] text-[var(--color-text-sec)]">Dieta: {res.tipoDieta}</div>
                      </td>

                      {/* Acudiente */}
                      <td className="py-3 px-4">
                        {mainAcudiente ? (
                          <div>
                            <div className="font-bold text-[var(--color-text-main)]">{mainAcudiente.nombreCompleto}</div>
                            <div className="text-[11px] text-[var(--color-text-sec)] flex items-center gap-1">
                              <Phone className="w-3 h-3 text-[var(--color-text-sec)]" />
                              <span>{mainAcudiente.telefono} ({mainAcudiente.parentesco})</span>
                            </div>
                          </div>
                        ) : (
                          <span className="italic text-[var(--color-text-sec)]">Sin acudiente</span>
                        )}
                      </td>

                      {/* Estado con Badge Amplio */}
                      <td className="py-3 px-4 text-center min-w-[130px]">
                        <span
                          className={`text-[11px] font-bold px-2.5 py-0.5 rounded-lg whitespace-nowrap inline-flex items-center justify-center ${
                            res.estado === 'Activo'
                              ? 'bg-[var(--color-success-bg)] text-[var(--color-success-text)]'
                              : res.estado === 'En Observación'
                              ? 'bg-[var(--color-pending-bg)] text-[var(--color-pending-text)]'
                              : 'bg-[var(--color-alert-bg)] text-[var(--color-alert-text)]'
                          }`}
                        >
                          {res.estado}
                        </span>
                      </td>

                      {/* Acciones */}
                      <td className="py-3 px-4 text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleOpenDetail(res)}
                            className="w-9 h-9 rounded-xl bg-[var(--color-special-bg)] hover:bg-[var(--color-special-hover)] text-[var(--color-special-text)] flex items-center justify-center transition-colors cursor-pointer"
                            title="Ver ficha del residente"
                          >
                            <Eye className="w-4 h-4" />
                          </button>

                          <button
                            type="button"
                            onClick={() => handleEditResident(res)}
                            className="w-9 h-9 rounded-xl bg-[var(--color-page-bg)] hover:bg-[var(--color-surface-subtle)] text-[var(--color-text-main)] flex items-center justify-center transition-colors cursor-pointer"
                            title="Editar Residente"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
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

      {/* Paginación */}
      <PaginadorTabla
        paginaActual={paginaActual}
        totalPaginas={totalPaginas}
        totalItems={filtered.length}
        itemsPorPagina={itemsPorPagina}
        itemLabel="residentes"
        onCambiarPagina={setPaginaActual}
        className="rounded-2xl border border-[var(--color-border)]"
      />

      {/* Estado Vacío */}
      {filtered.length === 0 && (
        <div className="p-12 text-center bg-white rounded-2xl border border-[var(--color-border)] space-y-4 max-w-xl mx-auto shadow-xs">
          <div className="w-14 h-14 rounded-2xl bg-[var(--color-success-bg)] text-[var(--color-success-text)] mx-auto flex items-center justify-center">
            <Users className="w-7 h-7" />
          </div>
          <div className="space-y-1">
            <h4 className="font-serif font-bold text-lg text-[var(--color-primary-dark)]">
              {residentes.length === 0
                ? 'Sin Residentes Registrados'
                : 'No se encontraron residentes con los filtros aplicados'}
            </h4>
            <p className="text-xs text-[var(--color-text-sec)] max-w-md mx-auto leading-relaxed">
              {residentes.length === 0
                ? 'El censo de esta sede está actualmente vacío. Puedes admitir el primer residente o sincronizar en cualquier momento.'
                : 'Ajusta los criterios de búsqueda o limpia los filtros para ver todos los residentes.'}
            </p>
          </div>
          {residentes.length === 0 && (
            <button
              type="button"
              onClick={() => setIsRegisterResidentOpen(true)}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-[var(--color-accent-strong)] hover:bg-[var(--color-accent-strong)] text-white font-bold rounded-xl text-xs shadow-xs transition-all cursor-pointer"
            >
              <UserPlus className="w-4 h-4" />
              <span>Admitir Primer Residente</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
};
