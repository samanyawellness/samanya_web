import { Separador } from '../common/Separador';
import { usePersistedViewState } from '../../hooks/usePersistedViewState';
import React, { useState, useMemo, useEffect } from 'react';
import { useAdmin } from '../../context/AdminContext';
import { Residente, BitacoraResidente } from '../../types';
import {
  BookOpen,
  Plus,
  Search,
  X,
  Filter,
  Calendar,
  Clock,
  User,
  CheckCircle2,
  AlertCircle,
  ShieldAlert,
  HeartHandshake,
  RefreshCw,
  FileText,
  ChevronRight,
  List,
  Eye,
  Send,
  Building2,
  Pill,
  RotateCcw,
  CalendarDays,
  Users
} from 'lucide-react';
import { resolverAvatarUrl, DEFAULT_AVATAR } from '../../utils/avatarUtils';
import { ViewModeSelector, ViewMode } from '../common/ViewModeSelector';
import { PaginadorTabla } from '../common/PaginadorTabla';
import { extraerDatosIncidente, obtenerClasesSeveridad } from '../../utils/incidenteUtils';
import { CATEGORIAS_BITACORA, CATEGORIA_INCIDENTE, normalizarCategoriaBitacora } from '../../data/catalogos';
import { CONEXION } from '../../data/conexion';

// Helper para normalizar fechas al formato YYYY-MM-DD para comparaciones de rango
function normalizarFecha(f: string | undefined): string {
  if (!f) return '';
  const trimmed = f.trim();
  // Formato DD/MM/YYYY
  if (/^\d{1,2}\/\d{1,2}\/\d{4}$/.test(trimmed)) {
    const parts = trimmed.split('/');
    const d = parts[0].padStart(2, '0');
    const m = parts[1].padStart(2, '0');
    const y = parts[2];
    return `${y}-${m}-${d}`;
  }
  // Formato YYYY-MM-DD o YYYY-MM-DDTHH:mm:ss
  if (trimmed.length >= 10 && trimmed[4] === '-' && trimmed[7] === '-') {
    return trimmed.substring(0, 10);
  }
  return trimmed;
}

export const ClinicalSupervisionView: React.FC = () => {
  const {
    residentes,
    trabajadores,
    activeSede,
    currentUser,
    agregarEntradaBitacora,
    cargarBitacoraResidente,
    setSelectedResidente,
    setIsResidenteDetailOpen,
    setTabInicialResidenteDetail
  } = useAdmin();

  // Sub-tabs principales de la vista
  const [subTab, setSubTab] = usePersistedViewState<'llenar' | 'historial_general'>('bitacora.vista', 'llenar');

  // Residentes de la sede actual
  const sedeResidentes = useMemo(() => {
    return residentes.filter((r) => r.idCentro === activeSede.id);
  }, [residentes, activeSede.id]);

  // Residente seleccionado para llenar bitácora
  const [selectedId, setSelectedId] = useState<number | null>(null);

  // Auto-seleccionar primer residente si no hay ninguno seleccionado
  useEffect(() => {
    if (sedeResidentes.length > 0) {
      if (!selectedId || !sedeResidentes.some((r) => r.id === selectedId)) {
        setSelectedId(sedeResidentes[0].id);
      }
    } else {
      setSelectedId(null);
    }
  }, [sedeResidentes, selectedId]);

  const selectedResidente = useMemo(() => {
    return sedeResidentes.find((r) => r.id === selectedId) || null;
  }, [sedeResidentes, selectedId]);

  // Cargar bitácora desde backend cuando cambia el residente seleccionado
  const [cargandoBitacora, setCargandoBitacora] = useState(false);
  useEffect(() => {
    if (selectedResidente?.id) {
      setCargandoBitacora(true);
      cargarBitacoraResidente(selectedResidente.id)
        .catch(() => {})
        .finally(() => setCargandoBitacora(false));
    }
  }, [selectedResidente?.id]);

  // Buscador de residentes para la columna izquierda
  const [searchResidente, setSearchResidente] = usePersistedViewState('bitacora.searchResidente', '');
  const [filterEstadoRes, setFilterEstadoRes] = usePersistedViewState<string>('bitacora.filterEstadoRes', 'TODOS');

  const residentesFiltrados = useMemo(() => {
    return sedeResidentes.filter((r) => {
      const q = searchResidente.trim().toLowerCase();
      if (q) {
        const cleanQ = q.replace(/[.,]/g, '');
        const match =
          r.nombreCompleto.toLowerCase().includes(q) ||
          r.identificacion.includes(cleanQ) ||
          r.habitacion.toLowerCase().includes(q) ||
          r.codigoExpediente.toLowerCase().includes(q);
        if (!match) return false;
      }
      if (filterEstadoRes !== 'TODOS' && r.estado !== filterEstadoRes) {
        return false;
      }
      return true;
    });
  }, [sedeResidentes, searchResidente, filterEstadoRes]);

  // Estado del formulario de nueva nota
  const [categoriaNuevaNota, setCategoriaNuevaNota] = useState<string>(CATEGORIAS_BITACORA[0]);
  const [textoNuevaNota, setTextoNuevaNota] = useState('');
  const [notaVisible, setNotaVisible] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [guardadoExitoso, setGuardadoExitoso] = useState(false);

  // ---------------------------------------------------------------------------
  // Recopilar lista de todos los autores / talento humano disponibles
  // ---------------------------------------------------------------------------
  const todasLasNotas = useMemo(() => {
    const lista: (BitacoraResidente & { residenteObj?: Residente })[] = [];
    sedeResidentes.forEach((res) => {
      if (res.bitacora && res.bitacora.length > 0) {
        res.bitacora.forEach((b) => {
          lista.push({
            ...b,
            nombreResidente: b.nombreResidente || res.nombreCompleto,
            habitacion: b.habitacion || res.habitacion,
            cama: b.cama || res.cama,
            residenteObj: res
          });
        });
      }
    });

    lista.sort((a, b) => {
      const fechaA = `${normalizarFecha(a.fecha)} ${a.hora || ''}`;
      const fechaB = `${normalizarFecha(b.fecha)} ${b.hora || ''}`;
      return fechaB.localeCompare(fechaA);
    });

    return lista;
  }, [sedeResidentes]);

  const autoresDisponibles = useMemo(() => {
    const setAutores = new Set<string>();
    todasLasNotas.forEach((n) => {
      const autor = (n.nombreUsuario || n.nombreEmpleado || '').trim();
      if (autor) setAutores.add(autor);
    });
    trabajadores.forEach((t) => {
      if (t.nombreCompleto) setAutores.add(t.nombreCompleto.trim());
    });
    return Array.from(setAutores).sort();
  }, [todasLasNotas, trabajadores]);

  // ---------------------------------------------------------------------------
  // Filtros, Modos de Vista y Paginación para Notas del Residente Seleccionado
  // ---------------------------------------------------------------------------
  const [busquedaNota, setBusquedaNota] = usePersistedViewState('bitacora.busquedaNota', '');
  const [filtroCategoriaNota, setFiltroCategoriaNota] = usePersistedViewState('bitacora.filtroCategoriaNota', 'TODAS');
  const [fechaDesdeNota, setFechaDesdeNota] = useState('');
  const [fechaHastaNota, setFechaHastaNota] = useState('');
  const [filtroAutorNota, setFiltroAutorNota] = useState('TODOS');
  const [viewModeNota, setViewModeNota] = usePersistedViewState<ViewMode>('bitacora.viewModeNota', 'list');
  const [paginaNota, setPaginaNota] = useState(1);

  const itemsPorPaginaNota = viewModeNota === 'grid' ? 6 : 8;

  // Resetear página al modificar filtros en notas del residente
  useEffect(() => {
    setPaginaNota(1);
  }, [
    selectedId,
    busquedaNota,
    filtroCategoriaNota,
    fechaDesdeNota,
    fechaHastaNota,
    filtroAutorNota,
    viewModeNota
  ]);

  const notasFiltradas = useMemo(() => {
    if (!selectedResidente?.bitacora) return [];
    return selectedResidente.bitacora.filter((nota) => {
      // Filtro Categoría
      if (filtroCategoriaNota !== 'TODAS') {
        if (filtroCategoriaNota === 'Incidente / Evento Adverso') {
          if (nota.categoria !== 'Incidente / Evento Adverso' && !extraerDatosIncidente(nota)) {
            return false;
          }
        } else if (normalizarCategoriaBitacora(nota.categoria) !== filtroCategoriaNota) {
          return false;
        }
      }
      // Filtro Rango de Fechas
      const fNorm = normalizarFecha(nota.fecha);
      if (fechaDesdeNota && fNorm && fNorm < fechaDesdeNota) {
        return false;
      }
      if (fechaHastaNota && fNorm && fNorm > fechaHastaNota) {
        return false;
      }
      // Filtro Talento Humano / Autor
      if (filtroAutorNota !== 'TODOS') {
        const autorNota = (nota.nombreUsuario || nota.nombreEmpleado || '').toLowerCase().trim();
        const filtroLower = filtroAutorNota.toLowerCase().trim();
        if (!autorNota.includes(filtroLower) && !filtroLower.includes(autorNota)) {
          return false;
        }
      }
      // Filtro Texto
      if (busquedaNota.trim()) {
        const q = busquedaNota.toLowerCase();
        const dInc = extraerDatosIncidente(nota);
        const match =
          nota.contenido.toLowerCase().includes(q) ||
          (dInc && (dInc.tipo.toLowerCase().includes(q) || dInc.severidad.toLowerCase().includes(q))) ||
          (nota.nombreUsuario && nota.nombreUsuario.toLowerCase().includes(q)) ||
          (nota.nombreEmpleado && nota.nombreEmpleado.toLowerCase().includes(q)) ||
          nota.fecha.includes(q);
        if (!match) return false;
      }
      return true;
    });
  }, [
    selectedResidente?.bitacora,
    busquedaNota,
    filtroCategoriaNota,
    fechaDesdeNota,
    fechaHastaNota,
    filtroAutorNota
  ]);

  const totalPaginasNota = Math.ceil(notasFiltradas.length / itemsPorPaginaNota) || 1;
  const notasPaginadas = useMemo(() => {
    const inicio = (paginaNota - 1) * itemsPorPaginaNota;
    return notasFiltradas.slice(inicio, inicio + itemsPorPaginaNota);
  }, [notasFiltradas, paginaNota, itemsPorPaginaNota]);

  const hayFiltrosActivosNota = Boolean(
    busquedaNota ||
      filtroCategoriaNota !== 'TODAS' ||
      fechaDesdeNota ||
      fechaHastaNota ||
      filtroAutorNota !== 'TODOS'
  );

  const limpiarFiltrosNota = () => {
    setBusquedaNota('');
    setFiltroCategoriaNota('TODAS');
    setFechaDesdeNota('');
    setFechaHastaNota('');
    setFiltroAutorNota('TODOS');
  };

  // Manejar envío de nueva nota de bitácora
  const handleGuardarNota = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedResidente || !textoNuevaNota.trim() || isSaving) return;

    setIsSaving(true);
    try {
      await agregarEntradaBitacora(selectedResidente.id, {
        contenido: textoNuevaNota.trim(),
        categoria: categoriaNuevaNota,
        visibleAcudiente: notaVisible
      });
      setTextoNuevaNota('');
      setNotaVisible(true);
      setGuardadoExitoso(true);
      setTimeout(() => setGuardadoExitoso(false), 3000);
    } finally {
      setIsSaving(false);
    }
  };

  // ---------------------------------------------------------------------------
  // Filtros, Modos de Vista y Paginación para Historial General de la Sede
  // ---------------------------------------------------------------------------
  const [searchHistorialGeneral, setSearchHistorialGeneral] = usePersistedViewState('bitacora.searchHistorialGeneral', '');
  const [filtroCategoriaGeneral, setFiltroCategoriaGeneral] = usePersistedViewState('bitacora.filtroCategoriaGeneral', 'TODAS');
  const [fechaDesdeGeneral, setFechaDesdeGeneral] = useState('');
  const [fechaHastaGeneral, setFechaHastaGeneral] = useState('');
  const [filtroAutorGeneral, setFiltroAutorGeneral] = useState('TODOS');
  const [viewModeGeneral, setViewModeGeneral] = usePersistedViewState<ViewMode>('bitacora.viewModeGeneral', 'list');
  const [paginaGeneral, setPaginaGeneral] = useState(1);

  const itemsPorPaginaGeneral = viewModeGeneral === 'grid' ? 6 : 10;

  // Resetear página al modificar filtros en historial general
  useEffect(() => {
    setPaginaGeneral(1);
  }, [
    searchHistorialGeneral,
    filtroCategoriaGeneral,
    fechaDesdeGeneral,
    fechaHastaGeneral,
    filtroAutorGeneral,
    viewModeGeneral
  ]);

  const historialGeneralFiltrado = useMemo(() => {
    return todasLasNotas.filter((n) => {
      // Filtro Categoría
      if (filtroCategoriaGeneral !== 'TODAS') {
        if (filtroCategoriaGeneral === 'Incidente / Evento Adverso') {
          if (n.categoria !== 'Incidente / Evento Adverso' && !extraerDatosIncidente(n)) {
            return false;
          }
        } else if (normalizarCategoriaBitacora(n.categoria) !== filtroCategoriaGeneral) {
          return false;
        }
      }
      // Filtro Rango de Fechas
      const fNorm = normalizarFecha(n.fecha);
      if (fechaDesdeGeneral && fNorm && fNorm < fechaDesdeGeneral) {
        return false;
      }
      if (fechaHastaGeneral && fNorm && fNorm > fechaHastaGeneral) {
        return false;
      }
      // Filtro Talento Humano / Autor
      if (filtroAutorGeneral !== 'TODOS') {
        const autorNota = (n.nombreUsuario || n.nombreEmpleado || '').toLowerCase().trim();
        const filtroLower = filtroAutorGeneral.toLowerCase().trim();
        if (!autorNota.includes(filtroLower) && !filtroLower.includes(autorNota)) {
          return false;
        }
      }
      // Filtro Texto
      if (searchHistorialGeneral.trim()) {
        const q = searchHistorialGeneral.toLowerCase();
        const dInc = extraerDatosIncidente(n);
        const match =
          n.contenido.toLowerCase().includes(q) ||
          (dInc && (dInc.tipo.toLowerCase().includes(q) || dInc.severidad.toLowerCase().includes(q))) ||
          (n.nombreResidente && n.nombreResidente.toLowerCase().includes(q)) ||
          (n.habitacion && n.habitacion.toLowerCase().includes(q)) ||
          (n.categoria && n.categoria.toLowerCase().includes(q)) ||
          (n.nombreUsuario && n.nombreUsuario.toLowerCase().includes(q)) ||
          (n.nombreEmpleado && n.nombreEmpleado.toLowerCase().includes(q));
        if (!match) return false;
      }
      return true;
    });
  }, [
    todasLasNotas,
    searchHistorialGeneral,
    filtroCategoriaGeneral,
    fechaDesdeGeneral,
    fechaHastaGeneral,
    filtroAutorGeneral
  ]);

  const totalPaginasGeneral = Math.ceil(historialGeneralFiltrado.length / itemsPorPaginaGeneral) || 1;
  const historialGeneralPaginado = useMemo(() => {
    const inicio = (paginaGeneral - 1) * itemsPorPaginaGeneral;
    return historialGeneralFiltrado.slice(inicio, inicio + itemsPorPaginaGeneral);
  }, [historialGeneralFiltrado, paginaGeneral, itemsPorPaginaGeneral]);

  const hayFiltrosActivosGeneral = Boolean(
    searchHistorialGeneral ||
      filtroCategoriaGeneral !== 'TODAS' ||
      fechaDesdeGeneral ||
      fechaHastaGeneral ||
      filtroAutorGeneral !== 'TODOS'
  );

  const limpiarFiltrosGeneral = () => {
    setSearchHistorialGeneral('');
    setFiltroCategoriaGeneral('TODAS');
    setFechaDesdeGeneral('');
    setFechaHastaGeneral('');
    setFiltroAutorGeneral('TODOS');
  };

  // Acudiente principal del residente seleccionado
  const acudientePrincipal = useMemo(() => {
    return (
      selectedResidente?.acudientes?.find((a) => a.esPrincipal) ||
      selectedResidente?.acudientes?.[0]
    );
  }, [selectedResidente]);

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* ========================================================================= */}
      {/* CABECERA DE LA VISTA */}
      {/* ========================================================================= */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="font-serif text-2xl font-bold text-[var(--color-text-main)]">
              Bitácora
            </h2>
          </div>
        </div>

        <p className="text-sm text-[var(--color-text-sec)]">
          <strong className="text-[var(--color-text-main)]">{sedeResidentes.length}</strong> residentes activos
        </p>
      </div>

      {/* ========================================================================= */}
      {/* NAVEGACIÓN POR PESTAÑAS (SUB-TABS) */}
      {/* ========================================================================= */}
      <Separador
        etiqueta="Secciones de bitácora"
        secciones={[
          { id: 'llenar', texto: 'Escribir nota' },
          { id: 'historial_general', texto: 'Historial de la sede', total: todasLasNotas.length }
        ]}
        activa={subTab}
        onCambiar={setSubTab}
      />

      {/* ========================================================================= */}
      {/* VISTA 1: LLENAR BITÁCORA POR RESIDENTE */}
      {/* ========================================================================= */}
      {subTab === 'llenar' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* --------------------------------------------------------------------- */}
          {/* PANEL IZQUIERDO: DIRECTORIO DE RESIDENTES (4 Columnas) */}
          {/* --------------------------------------------------------------------- */}
          <div className="lg:col-span-4 bg-white rounded-2xl border border-[var(--color-border)] p-4 shadow-xs space-y-3 sticky top-4">
            <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-2.5">
              <span className="font-serif font-bold text-sm text-[var(--color-text-main)] flex items-center gap-1.5">
                <User className="w-4 h-4" />
                <span>Seleccionar Residente</span>
              </span>
              <span className="text-xs font-sans text-[var(--color-text-sec)]">
                {residentesFiltrados.length} residente(s)
              </span>
            </div>

            {/* Buscador de Residentes */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-text-sec)]" />
              <input
                type="text"
                placeholder="Buscar por nombre, documento o habitación..."
                value={searchResidente}
                onChange={(e) => setSearchResidente(e.target.value)}
                className="w-full pl-8 pr-7 py-1.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-page-bg)] text-xs font-semibold text-[var(--color-text-main)] focus:outline-none focus:border-[var(--color-primary)]"
              />
              {searchResidente && (
                <button
                  type="button"
                  onClick={() => setSearchResidente('')}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-[var(--color-text-sec)] hover:text-[var(--color-text-sec)] p-0.5"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>

            {/* Filtro Estado */}
            <div className="flex items-center gap-2 text-xs">
              <select
                value={filterEstadoRes}
                onChange={(e) => setFilterEstadoRes(e.target.value)}
                className="w-full px-2.5 py-1 rounded-lg border border-[var(--color-border)] bg-[var(--color-page-bg)] text-xs text-[var(--color-text-main)] focus:outline-none"
              >
                <option value="TODOS">Todos los Estados</option>
                <option value="Activo">Activos</option>
                <option value="En Observación">En Observación</option>
                <option value="Hospitalizado">Hospitalizados</option>
              </select>
            </div>

            {/* Lista scrolleable de Residentes */}
            <div className="space-y-1.5 max-h-[580px] overflow-y-auto pr-1">
              {residentesFiltrados.map((res) => {
                const isSelected = selectedId === res.id;
                const notasCount = res.bitacora?.length || 0;
                return (
                  <button
                    key={res.id}
                    type="button"
                    onClick={() => setSelectedId(res.id)}
                    className={`w-full text-left p-3 rounded-xl transition-all cursor-pointer flex items-center justify-between gap-3 border ${
                      isSelected
                        ? 'bg-[#EAE7DC]/90 border-[var(--color-border)] shadow-xs'
                        : 'bg-[var(--color-page-bg)]/60 hover:bg-[var(--color-page-bg)] border-transparent hover:border-[var(--color-border)]'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={resolverAvatarUrl(res.fotoUrl)}
                        alt={res.nombreCompleto}
                        onError={(e) => {
                          e.currentTarget.onerror = null;
                          e.currentTarget.src = DEFAULT_AVATAR;
                        }}
                        className="w-10 h-10 rounded-xl object-cover border border-[var(--color-border)] shrink-0"
                      />
                      <div className="min-w-0">
                        <h4
                          className={`font-serif font-bold text-xs truncate ${
                            isSelected ? 'text-[var(--color-primary-dark)]' : 'text-[var(--color-text-main)]'
                          }`}
                        >
                          {res.nombreCompleto}
                        </h4>
                        <div className="text-xs text-[var(--color-text-sec)] flex items-center gap-1">
                          <span>Hab. {res.habitacion}</span>
                          <span>•</span>
                          <span>Cama {res.cama}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col items-end gap-1 shrink-0">
                      <span
                        className={`text-xs font-bold px-1.5 py-0.2 rounded-full ${
                          res.estado === 'Activo'
                            ? 'bg-[var(--color-success-bg)] text-[var(--color-success-text)]'
                            : res.estado === 'En Observación'
                            ? 'bg-[var(--color-pending-bg)] text-[var(--color-pending-text)]'
                            : 'bg-[var(--color-alert-bg)] text-[var(--color-alert-text)]'
                        }`}
                      >
                        {res.estado}
                      </span>
                      <span className="text-xs font-sans text-[var(--color-text-sec)] flex items-center gap-0.5">
                        <BookOpen className="w-2.5 h-2.5 text-[var(--color-text-sec)]" />
                        <span>{notasCount}</span>
                      </span>
                    </div>
                  </button>
                );
              })}

              {residentesFiltrados.length === 0 && (
                <div className="p-6 text-center text-xs text-[var(--color-text-sec)] italic">
                  No se encontraron residentes con el filtro especificado.
                </div>
              )}
            </div>
          </div>

          {/* --------------------------------------------------------------------- */}
          {/* PANEL DERECHO: FORMULARIO Y HISTORIAL DEL RESIDENTE (8 Columnas) */}
          {/* --------------------------------------------------------------------- */}
          <div className="lg:col-span-8 space-y-6">
            {selectedResidente ? (
              <>
                {/* 1. Tarjeta Resumen del Residente Seleccionado */}
                <div className="bg-white text-[var(--color-text-main)] rounded-2xl p-5 border border-[var(--color-border)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <img
                      src={resolverAvatarUrl(selectedResidente.fotoUrl)}
                      alt={selectedResidente.nombreCompleto}
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = DEFAULT_AVATAR;
                      }}
                      className="w-14 h-14 rounded-2xl object-cover border-2 border-[var(--color-border)] shadow-sm shrink-0"
                    />
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-serif font-bold text-lg">
                          {selectedResidente.nombreCompleto}
                        </h3>
                        <span className="text-xs font-sans px-2 py-0.5 rounded-lg bg-[var(--color-surface-hover)] text-[var(--color-text-sec)]">
                          {selectedResidente.codigoExpediente}
                        </span>
                        <span
                          className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                            selectedResidente.estado === 'Activo'
                              ? 'bg-[var(--color-success-bg)] text-[var(--color-success-text)]'
                              : 'bg-[var(--color-special-bg)] text-[var(--color-special-text)]'
                          }`}
                        >
                          {selectedResidente.estado}
                        </span>
                      </div>
                      <div className="text-xs text-[var(--color-text-sec)] mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5">
                        <span>{selectedResidente.edad} años</span>
                        <span>•</span>
                        <span>{selectedResidente.tipoIdentificacion} {selectedResidente.identificacion}</span>
                        <span>•</span>
                        <span>Movilidad: {selectedResidente.nivelMovilidad}</span>
                        <span>•</span>
                        <span>EPS: {selectedResidente.eps}</span>
                      </div>
                      {acudientePrincipal && (
                        <div className="text-xs text-[var(--color-text-sec)] mt-1">
                          Acudiente: <strong>{acudientePrincipal.nombreCompleto}</strong> ({acudientePrincipal.parentesco}) • Tel: {acudientePrincipal.telefono}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Acceso a ficha completa */}
                  <div className="flex items-center gap-2 self-end sm:self-center">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedResidente(selectedResidente);
                        setTabInicialResidenteDetail('hoy');
                        setIsResidenteDetailOpen(true);
                      }}
                      className="min-h-[44px] whitespace-nowrap px-3.5 py-2 bg-[var(--color-special-bg)] hover:bg-[var(--color-special-bg-hover)] text-[var(--color-special-text)] font-bold rounded-xl text-xs flex items-center gap-1.5 transition-all border border-transparent cursor-pointer shadow-xs"
                      title="Abrir la ficha del residente"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Ver ficha</span>
                    </button>
                  </div>
                </div>

                {/* 2. Formulario: Llenar Nota de Bitácora */}
                <div className="bg-white rounded-2xl border border-[var(--color-border)] p-5 shadow-xs space-y-4">
                  <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-3">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-xl bg-[var(--color-special-bg)] text-[var(--color-special-text)] flex items-center justify-center border border-[var(--color-border)]">
                        <Plus className="w-4 h-4" />
                      </div>
                      <div>
                        <h4 className="font-serif font-bold text-sm text-[var(--color-text-main)]">
                          Registrar Nueva Nota en la Bitácora
                        </h4>
                      </div>
                    </div>

                    <span className="text-xs text-[var(--color-text-sec)] font-sans">
                      Registrando como: <strong className="text-[var(--color-text-main)]">{currentUser?.nombreCompleto || 'Administrador'}</strong>
                    </span>
                  </div>

                  <form onSubmit={handleGuardarNota} className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {/* Categoría */}
                      <div>
                        <label className="block text-xs font-bold text-[var(--color-text-main)] font-sans mb-1">
                          Categoría de la Novedad:
                        </label>
                        <select
                          value={categoriaNuevaNota}
                          onChange={(e) => setCategoriaNuevaNota(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-page-bg)] text-xs font-semibold text-[var(--color-text-main)] focus:outline-none focus:border-[var(--color-primary)]"
                        >
                          {CATEGORIAS_BITACORA.map((o) => (
                            <option key={o} value={o}>{o}</option>
                          ))}
                        </select>
                      </div>

                      {/* Fecha y Hora actuales (Informativo) */}
                      <div>
                        <label className="block text-xs font-bold text-[var(--color-text-main)] font-sans mb-1">
                          Fecha & Hora de Registro:
                        </label>
                        <div className="px-3 py-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-page-bg)] text-xs text-[var(--color-text-sec)] flex items-center justify-between font-sans">
                          <span className="flex items-center gap-1.5">
                            <Calendar className="w-3.5 h-3.5" />
                            {new Date().toLocaleDateString('es-CO')}
                          </span>
                          <span className="flex items-center gap-1.5">
                            <Clock className="w-3.5 h-3.5" />
                            {new Date().toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Contenido / Observación */}
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="block text-xs font-bold text-[var(--color-text-main)] font-sans">
                          Novedad *
                        </label>
                        <span className="text-xs text-[var(--color-text-sec)]">
                          {textoNuevaNota.length} caracteres
                        </span>
                      </div>
                      <textarea
                        rows={3}
                        required
                        placeholder={`Qué pasó con ${selectedResidente.nombreCompleto}`}
                        value={textoNuevaNota}
                        onChange={(e) => setTextoNuevaNota(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-page-bg)] text-xs text-[var(--color-text-main)] focus:outline-none focus:border-[var(--color-primary)] focus:bg-white transition-all resize-y"
                      />
                    </div>

                    {/* Botones de acción */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
                      <div className="text-sm">
                        <label className="min-h-[44px] flex items-center gap-2.5 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={notaVisible}
                            onChange={(e) => setNotaVisible(e.target.checked)}
                            className="w-5 h-5 accent-[var(--color-primary-dark)]"
                          />
                          <span>Visible para la familia</span>
                        </label>
                        {!notaVisible && !CONEXION.notasPrivadas && (
                          <p className="text-xs text-[var(--color-pending-text)]">
                            Por ahora las notas privadas se guardan solo en este equipo.
                          </p>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        {guardadoExitoso && (
                          <span className="text-xs font-bold text-[var(--color-success-text)] flex items-center gap-1 animate-in fade-in">
                            <CheckCircle2 className="w-4 h-4" />
                            <span>¡Nota guardada!</span>
                          </span>
                        )}

                        <button
                          type="submit"
                          disabled={!textoNuevaNota.trim() || isSaving}
                          className="px-5 py-2.5 bg-[var(--color-primary-dark)] hover:bg-[var(--color-primary)] text-white font-bold rounded-xl text-xs flex items-center gap-2 shadow-xs transition-all cursor-pointer disabled:opacity-50"
                        >
                          <Send className="w-3.5 h-3.5" />
                          <span>{isSaving ? 'Guardando...' : 'Guardar en Bitácora'}</span>
                        </button>
                      </div>
                    </div>
                  </form>
                </div>

                {/* 3. Historial de Notas del Residente Seleccionado */}
                <div className="bg-white rounded-2xl border border-[var(--color-border)] p-5 shadow-xs space-y-4">
                  {/* Encabezado del Historial */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[var(--color-border)] pb-3">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-xl bg-[var(--color-primary)] text-white flex items-center justify-center">
                        <BookOpen className="w-4 h-4" />
                      </div>
                      <div>
                        <h4 className="font-serif font-bold text-sm text-[var(--color-text-main)]">
                          Historial de Bitácora ({selectedResidente.bitacora?.length || 0} notas)
                        </h4>
                      </div>
                    </div>
                  </div>

                  {/* Barra de Filtros Avanzada: Buscador, Categoría, Rango de Fechas, Talento Humano y Selector de Vista */}
                  <div className="p-3.5 bg-[var(--color-page-bg)] rounded-xl border border-[var(--color-border)] space-y-3">
                    {/* Fila 1: Buscador, Categoría y Selector de Vista */}
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex flex-wrap items-center gap-2 flex-1 min-w-[240px]">
                        {/* Buscador */}
                        <div className="relative flex-1 min-w-[180px]">
                          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-text-sec)]" />
                          <input
                            type="text"
                            placeholder="Buscar en notas de este residente..."
                            value={busquedaNota}
                            onChange={(e) => setBusquedaNota(e.target.value)}
                            className="w-full pl-8 pr-6 py-1.5 rounded-lg border border-[var(--color-border)] bg-white text-xs text-[var(--color-text-main)] focus:outline-none focus:border-[var(--color-primary)]"
                          />
                          {busquedaNota && (
                            <button
                              type="button"
                              onClick={() => setBusquedaNota('')}
                              className="absolute right-2 top-1/2 -translate-y-1/2 text-[var(--color-text-sec)] hover:text-[var(--color-text-sec)] p-0.5"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          )}
                        </div>

                        {/* Categoría */}
                        <select
                          value={filtroCategoriaNota}
                          onChange={(e) => setFiltroCategoriaNota(e.target.value)}
                          className="px-2.5 py-1.5 rounded-lg border border-[var(--color-border)] bg-white text-xs font-semibold text-[var(--color-text-main)] focus:outline-none"
                        >
                          <option value="TODAS">Todas las Categorías</option>
                          <option value={CATEGORIA_INCIDENTE}>Incidentes</option>
                          {CATEGORIAS_BITACORA.map((c) => (
                            <option key={c} value={c}>{c}</option>
                          ))}
                        </select>
                      </div>

                      {/* Selector de Modo de Visualización (Tarjeta, Lista, Tabla) */}
                      <div className="flex items-center gap-2">
                        <ViewModeSelector viewMode={viewModeNota} onChange={setViewModeNota} />
                      </div>
                    </div>

                    {/* Fila 2: Rango de Fechas (Desde - Hasta) y Filtro por Talento Humano */}
                    <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[var(--color-border)]/60 text-xs">
                      <div className="flex flex-wrap items-center gap-3">
                        {/* Rango de Fechas */}
                        <div className="flex items-center gap-1.5">
                          <CalendarDays className="w-3.5 h-3.5" />
                          <span className="font-sans text-xs text-[var(--color-text-sec)] font-bold">DESDE:</span>
                          <input
                            type="date"
                            value={fechaDesdeNota}
                            onChange={(e) => setFechaDesdeNota(e.target.value)}
                            className="px-2 py-1 rounded-lg border border-[var(--color-border)] bg-white text-xs text-[var(--color-text-main)] focus:outline-none"
                          />
                        </div>

                        <div className="flex items-center gap-1.5">
                          <span className="font-sans text-xs text-[var(--color-text-sec)] font-bold">HASTA:</span>
                          <input
                            type="date"
                            value={fechaHastaNota}
                            onChange={(e) => setFechaHastaNota(e.target.value)}
                            className="px-2 py-1 rounded-lg border border-[var(--color-border)] bg-white text-xs text-[var(--color-text-main)] focus:outline-none"
                          />
                        </div>

                        {/* Filtro Talento Humano */}
                        <div className="flex items-center gap-1.5">
                          <Users className="w-3.5 h-3.5" />
                          <span className="font-sans text-xs text-[var(--color-text-sec)] font-bold">TALENTO HUMANO:</span>
                          <select
                            value={filtroAutorNota}
                            onChange={(e) => setFiltroAutorNota(e.target.value)}
                            className="px-2.5 py-1 rounded-lg border border-[var(--color-border)] bg-white text-xs font-semibold text-[var(--color-text-main)] focus:outline-none max-w-[200px] truncate"
                          >
                            <option value="TODOS">Todos los Autores</option>
                            {autoresDisponibles.map((autor, idx) => (
                              <option key={idx} value={autor}>
                                {autor}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      {/* Botón para limpiar filtros */}
                      <div className="flex items-center gap-2">
                        {hayFiltrosActivosNota && (
                          <button
                            type="button"
                            onClick={limpiarFiltrosNota}
                            className="text-xs text-[var(--color-alert-text)] hover:underline flex items-center gap-1 font-bold cursor-pointer"
                          >
                            <RotateCcw className="w-3 h-3" />
                            <span>Limpiar Filtros</span>
                          </button>
                        )}
                        <span className="font-sans text-xs text-[var(--color-text-sec)]">
                          {notasFiltradas.length} nota(s) encontrada(s)
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* ============================================================= */}
                  {/* VISUALIZACIÓN 1: MODO TARJETAS (GRID) */}
                  {/* ============================================================= */}
                  {viewModeNota === 'grid' && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                      {notasPaginadas.map((item, idx) => {
                        const esRegistroAdmision = item.contenido.includes('[REGISTRO DEL RESIDENTE]');
                        const esCambioEstado = item.contenido.includes('[CAMBIO DE ESTADO]');
                        const datosIncidente = extraerDatosIncidente(item);
                        return (
                          <div
                            key={item.id || idx}
                            className={`p-4 rounded-2xl border transition-all flex flex-col justify-between ${
                              esRegistroAdmision
                                ? 'bg-[var(--color-page-bg)] border-[var(--color-primary)]/40 shadow-xs'
                                : esCambioEstado
                                ? 'bg-[#FEF9F2] border-[var(--color-pending-border)]/80 shadow-xs'
                                : datosIncidente
                                ? 'bg-[#FFF8F7] border-[#F5C2BC] shadow-xs'
                                : 'bg-[var(--color-page-bg)]/40 hover:bg-[var(--color-page-bg)] border-[var(--color-border)] shadow-2xs'
                            }`}
                          >
                            <div>
                              <div className="flex items-center justify-between gap-2 mb-2">
                                <div className="flex items-center gap-2 flex-wrap">
                                  {esRegistroAdmision ? (
                                    <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-[var(--color-primary-dark)] text-white">
                                      Admisión
                                    </span>
                                  ) : esCambioEstado ? (
                                    <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-[var(--color-surface-hover)] text-[var(--color-text-main)]">
                                      Cambio Estado
                                    </span>
                                  ) : datosIncidente ? (
                                    <div className="flex items-center gap-1.5 flex-wrap">
                                      <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-[var(--color-alert-bg)] text-[var(--color-alert-text)] border border-[#F5C2BC] flex items-center gap-1 shadow-2xs">
                                        <ShieldAlert className="w-3 h-3 shrink-0" />
                                        <span>Incidente: {datosIncidente.tipo}</span>
                                      </span>
                                      <span className={`text-xs font-bold px-1.5 py-0.5 rounded-md border ${obtenerClasesSeveridad(datosIncidente.severidad)}`}>
                                        {datosIncidente.severidad}
                                      </span>
                                    </div>
                                  ) : (
                                    <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-[#EAE7DC] text-[var(--color-primary)] border border-[var(--color-border)]">
                                      {normalizarCategoriaBitacora(item.categoria)}
                                    </span>
                                  )}
                                  <span className="text-xs text-[var(--color-text-sec)] font-sans flex items-center gap-1">
                                    <Calendar className="w-3 h-3" />
                                    <span>{item.fecha}</span>
                                    <span>•</span>
                                    <Clock className="w-3 h-3" />
                                    <span>{item.hora}</span>
                                  </span>
                                </div>
                              </div>

                              <p className="text-xs text-[var(--color-text-main)] font-serif leading-relaxed pl-1 whitespace-pre-line">
                                {item.contenido}
                              </p>
                            </div>

                            <div className="mt-3 pt-2 border-t border-[var(--color-border)]/60 flex items-center justify-between text-xs text-[var(--color-text-sec)]">
                              <span className="flex items-center gap-1">
                                <User className="w-3 h-3" />
                                <span>Por: <strong className="text-[var(--color-text-main)]">{item.nombreUsuario || item.nombreEmpleado || 'Administrador'}</strong></span>
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* ============================================================= */}
                  {/* VISUALIZACIÓN 2: MODO LISTA COMPACTA */}
                  {/* ============================================================= */}
                  {viewModeNota === 'list' && (
                    <div className="space-y-2.5">
                      {notasPaginadas.map((item, idx) => {
                        const esRegistroAdmision = item.contenido.includes('[REGISTRO DEL RESIDENTE]');
                        const esCambioEstado = item.contenido.includes('[CAMBIO DE ESTADO]');
                        const datosIncidente = extraerDatosIncidente(item);
                        return (
                          <div
                            key={item.id || idx}
                            className={`p-3.5 rounded-xl border transition-all ${
                              esRegistroAdmision
                                ? 'bg-[var(--color-page-bg)] border-[var(--color-primary)]/40 shadow-xs'
                                : esCambioEstado
                                ? 'bg-[#FEF9F2] border-[var(--color-pending-border)]/80 shadow-xs'
                                : datosIncidente
                                ? 'bg-[#FFF8F7] border-[#F5C2BC] shadow-xs'
                                : 'bg-white hover:bg-[var(--color-page-bg)]/50 border-[var(--color-border)] shadow-2xs'
                            }`}
                          >
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-1.5">
                              <div className="flex items-center gap-2 flex-wrap">
                                {esRegistroAdmision ? (
                                  <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-[var(--color-primary-dark)] text-white">
                                    Admisión
                                  </span>
                                ) : esCambioEstado ? (
                                  <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-[var(--color-surface-hover)] text-[var(--color-text-main)]">
                                    Cambio Estado
                                  </span>
                                ) : datosIncidente ? (
                                  <div className="flex items-center gap-1.5 flex-wrap">
                                    <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-[var(--color-alert-bg)] text-[var(--color-alert-text)] border border-[#F5C2BC] flex items-center gap-1 shadow-2xs">
                                      <ShieldAlert className="w-3 h-3 shrink-0" />
                                      <span>Incidente: {datosIncidente.tipo}</span>
                                    </span>
                                    <span className={`text-xs font-bold px-1.5 py-0.5 rounded-md border ${obtenerClasesSeveridad(datosIncidente.severidad)}`}>
                                      {datosIncidente.severidad}
                                    </span>
                                  </div>
                                ) : (
                                  <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-[#EAE7DC] text-[var(--color-primary)] border border-[var(--color-border)]">
                                    {normalizarCategoriaBitacora(item.categoria)}
                                  </span>
                                )}

                                <span className="text-xs text-[var(--color-text-sec)] font-sans flex items-center gap-1">
                                  <Calendar className="w-3 h-3" />
                                  <span>{item.fecha}</span>
                                  <span>•</span>
                                  <Clock className="w-3 h-3" />
                                  <span>{item.hora}</span>
                                </span>
                              </div>

                              <span className="text-xs text-[var(--color-text-sec)]">
                                Por: <strong className="text-[var(--color-text-main)]">{item.nombreUsuario || item.nombreEmpleado || 'Administrador'}</strong>
                              </span>
                            </div>

                            <p className="text-xs text-[var(--color-text-main)] font-serif leading-relaxed pl-1 whitespace-pre-line">
                              {item.contenido}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* ============================================================= */}
                  {/* VISUALIZACIÓN 3: MODO TABLA DE DATOS */}
                  {/* ============================================================= */}
                  {viewModeNota === 'table' && (
                    <div className="bg-white rounded-2xl border border-[var(--color-border)] shadow-xs overflow-hidden">
                      <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse text-xs">
                          <thead>
                            <tr className="bg-[var(--color-page-bg)] text-[var(--color-text-sec)] border-b border-[var(--color-border)]">
                              <th className="py-3 px-3 font-semibold text-xs whitespace-nowrap">
                                Fecha & Hora
                              </th>
                              <th className="py-3 px-3 font-semibold text-xs whitespace-nowrap">
                                Categoría
                              </th>
                              <th className="py-3 px-3 font-semibold text-xs">
                                Talento Humano / Autor
                              </th>
                              <th className="py-3 px-4 font-semibold text-xs">
                                Novedad / Observación
                              </th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[var(--color-border)]/60">
                            {notasPaginadas.map((item, idx) => {
                              const esRegistroAdmision = item.contenido.includes('[REGISTRO DEL RESIDENTE]');
                              const esCambioEstado = item.contenido.includes('[CAMBIO DE ESTADO]');
                              const datosIncidente = extraerDatosIncidente(item);
                              return (
                                <tr key={item.id || idx} className="hover:bg-[var(--color-page-bg)]/70 transition-colors">
                                  {/* Fecha & Hora */}
                                  <td className="py-3 px-3 font-sans text-[var(--color-text-sec)] whitespace-nowrap">
                                    <div>{item.fecha}</div>
                                    <div className="text-xs text-[var(--color-text-sec)]">{item.hora}</div>
                                  </td>

                                  {/* Categoría */}
                                  <td className="py-3 px-3 whitespace-nowrap">
                                    {esRegistroAdmision ? (
                                      <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-[var(--color-primary-dark)] text-white">
                                        Admisión
                                      </span>
                                    ) : esCambioEstado ? (
                                      <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-[var(--color-surface-hover)] text-[var(--color-text-main)]">
                                        Cambio
                                      </span>
                                    ) : datosIncidente ? (
                                      <div className="flex items-center gap-1.5 flex-wrap">
                                        <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-[var(--color-alert-bg)] text-[var(--color-alert-text)] border border-[#F5C2BC] flex items-center gap-1 shadow-2xs">
                                          <ShieldAlert className="w-3 h-3 shrink-0" />
                                          <span>Incidente: {datosIncidente.tipo}</span>
                                        </span>
                                        <span className={`text-xs font-bold px-1.5 py-0.5 rounded-md border ${obtenerClasesSeveridad(datosIncidente.severidad)}`}>
                                          {datosIncidente.severidad}
                                        </span>
                                      </div>
                                    ) : (
                                      <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-[#EAE7DC] text-[var(--color-primary)] border border-[var(--color-border)]">
                                        {normalizarCategoriaBitacora(item.categoria)}
                                      </span>
                                    )}
                                  </td>

                                  {/* Talento Humano */}
                                  <td className="py-3 px-3 font-bold text-[var(--color-text-main)] whitespace-nowrap">
                                    {item.nombreUsuario || item.nombreEmpleado || 'Administrador'}
                                  </td>

                                  {/* Observación */}
                                  <td className="py-3 px-4 text-[var(--color-text-main)] font-serif leading-relaxed max-w-[380px]">
                                    {item.contenido}
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                  {/* Estado cuando no hay notas */}
                  {cargandoBitacora ? (
                    <div className="p-8 text-center text-xs text-[var(--color-text-sec)] flex items-center justify-center gap-2">
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>Consultando bitácora...</span>
                    </div>
                  ) : notasFiltradas.length === 0 ? (
                    <div className="p-8 text-center bg-[var(--color-page-bg)] rounded-2xl border border-[var(--color-border)] space-y-2">
                      <BookOpen className="w-8 h-8 text-[var(--color-text-sec)] mx-auto opacity-70" />
                      <h5 className="font-serif font-bold text-sm text-[var(--color-text-main)]">
                        {hayFiltrosActivosNota
                          ? 'No hay notas con los filtros aplicados'
                          : 'Sin notas registradas'}
                      </h5>
                      <p className="text-xs text-[var(--color-text-sec)] max-w-sm mx-auto">
                        {hayFiltrosActivosNota
                          ? 'Intente ajustar el rango de fechas, la categoría o el talento humano.'
                          : 'Aún no se han añadido observaciones en la bitácora de este residente.'}
                      </p>
                    </div>
                  ) : null}

                  {/* Paginador para notas del residente */}
                  <PaginadorTabla
                    paginaActual={paginaNota}
                    totalPaginas={totalPaginasNota}
                    totalItems={notasFiltradas.length}
                    itemsPorPagina={itemsPorPaginaNota}
                    itemLabel="notas del residente"
                    onCambiarPagina={setPaginaNota}
                    className="rounded-xl border border-[var(--color-border)]"
                  />
                </div>
              </>
            ) : (
              <div className="p-12 text-center bg-white rounded-2xl border border-[var(--color-border)] space-y-3">
                <User className="w-10 h-10 text-[var(--color-text-sec)] mx-auto" />
                <h4 className="font-serif font-bold text-base text-[var(--color-text-main)]">
                  Seleccione un residente de la lista
                </h4>
                <p className="text-xs text-[var(--color-text-sec)]">
                  Haga clic en cualquiera de los residentes de la columna izquierda para abrir su bitácora y registrar novedades.
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* VISTA 2: HISTORIAL GENERAL DE TODA LA SEDE */}
      {/* ========================================================================= */}
      {subTab === 'historial_general' && (
        <div className="space-y-4">
          {/* Barra de Filtros Avanzada de la Sede */}
          <div className="p-4 bg-white rounded-2xl border border-[var(--color-border)] shadow-xs space-y-3">
            {/* Fila 1: Buscador, Categoría y Selector de Vista */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-3 flex-1 min-w-[280px]">
                {/* Buscador */}
                <div className="relative flex-1 min-w-[240px]">
                  <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--color-text-sec)]" />
                  <input
                    type="text"
                    placeholder="Buscar por residente, habitación, contenido o autor..."
                    value={searchHistorialGeneral}
                    onChange={(e) => setSearchHistorialGeneral(e.target.value)}
                    className="w-full pl-10 pr-8 py-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-page-bg)] text-xs font-semibold text-[var(--color-text-main)] focus:outline-none focus:border-[var(--color-primary)]"
                  />
                  {searchHistorialGeneral && (
                    <button
                      type="button"
                      onClick={() => setSearchHistorialGeneral('')}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--color-text-sec)] hover:text-[var(--color-text-sec)] p-1"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                {/* Categoría */}
                <select
                  value={filtroCategoriaGeneral}
                  onChange={(e) => setFiltroCategoriaGeneral(e.target.value)}
                  className="px-3 py-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-page-bg)] text-xs font-semibold text-[var(--color-text-main)] focus:outline-none"
                >
                  <option value="TODAS">Todas las Categorías</option>
                  <option value={CATEGORIA_INCIDENTE}>Incidentes</option>
                  {CATEGORIAS_BITACORA.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              {/* Selector de Modo de Visualización */}
              <div className="flex items-center gap-2">
                <ViewModeSelector viewMode={viewModeGeneral} onChange={setViewModeGeneral} />
              </div>
            </div>

            {/* Fila 2: Rango de Fechas y Filtro por Talento Humano */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2.5 border-t border-[var(--color-border)]/60 text-xs">
              <div className="flex flex-wrap items-center gap-3">
                {/* Rango de Fechas */}
                <div className="flex items-center gap-1.5">
                  <CalendarDays className="w-3.5 h-3.5" />
                  <span className="font-sans text-xs text-[var(--color-text-sec)] font-bold">DESDE:</span>
                  <input
                    type="date"
                    value={fechaDesdeGeneral}
                    onChange={(e) => setFechaDesdeGeneral(e.target.value)}
                    className="px-2 py-1 rounded-lg border border-[var(--color-border)] bg-[var(--color-page-bg)] text-xs text-[var(--color-text-main)] focus:outline-none"
                  />
                </div>

                <div className="flex items-center gap-1.5">
                  <span className="font-sans text-xs text-[var(--color-text-sec)] font-bold">HASTA:</span>
                  <input
                    type="date"
                    value={fechaHastaGeneral}
                    onChange={(e) => setFechaHastaGeneral(e.target.value)}
                    className="px-2 py-1 rounded-lg border border-[var(--color-border)] bg-[var(--color-page-bg)] text-xs text-[var(--color-text-main)] focus:outline-none"
                  />
                </div>

                {/* Filtro Talento Humano */}
                <div className="flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5" />
                  <span className="font-sans text-xs text-[var(--color-text-sec)] font-bold">TALENTO HUMANO:</span>
                  <select
                    value={filtroAutorGeneral}
                    onChange={(e) => setFiltroAutorGeneral(e.target.value)}
                    className="px-2.5 py-1 rounded-lg border border-[var(--color-border)] bg-[var(--color-page-bg)] text-xs font-semibold text-[var(--color-text-main)] focus:outline-none max-w-[220px] truncate"
                  >
                    <option value="TODOS">Todos los Autores</option>
                    {autoresDisponibles.map((autor, idx) => (
                      <option key={idx} value={autor}>
                        {autor}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Botón para limpiar filtros */}
              <div className="flex items-center gap-2">
                {hayFiltrosActivosGeneral && (
                  <button
                    type="button"
                    onClick={limpiarFiltrosGeneral}
                    className="text-xs text-[var(--color-alert-text)] hover:underline flex items-center gap-1 font-bold cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Limpiar Filtros</span>
                  </button>
                )}
                <span className="font-sans text-xs text-[var(--color-text-sec)]">
                  Total {historialGeneralFiltrado.length} nota(s) encontrada(s)
                </span>
              </div>
            </div>
          </div>

          {/* ============================================================= */}
          {/* VISUALIZACIÓN 1: MODO TARJETAS (GRID) */}
          {/* ============================================================= */}
          {viewModeGeneral === 'grid' && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {historialGeneralPaginado.map((item, idx) => {
                const esRegistroAdmision = item.contenido.includes('[REGISTRO DEL RESIDENTE]');
                const esCambioEstado = item.contenido.includes('[CAMBIO DE ESTADO]');
                const datosIncidente = extraerDatosIncidente(item);
                return (
                  <div
                    key={item.id || idx}
                    className={`admin-card p-4 transition-all flex flex-col justify-between space-y-3 ${
                      datosIncidente
                        ? 'border-[#F5C2BC] bg-[#FFF8F7] shadow-xs'
                        : 'hover:border-[var(--color-primary)]'
                    }`}
                  >
                    <div>
                      {/* Cabecera de la tarjeta con Residente */}
                      <div className="flex items-center justify-between gap-2 border-b border-[var(--color-border)]/60 pb-2.5">
                        <div className="flex items-center gap-2.5 min-w-0">
                          {item.residenteObj && (
                            <img
                              src={resolverAvatarUrl(item.residenteObj.fotoUrl)}
                              alt={item.nombreResidente}
                              onError={(e) => {
                                e.currentTarget.onerror = null;
                                e.currentTarget.src = DEFAULT_AVATAR;
                              }}
                              className="w-10 h-10 rounded-xl object-cover border border-[var(--color-border)] shrink-0"
                            />
                          )}
                          <div className="min-w-0">
                            <h4 className="font-serif font-bold text-xs text-[var(--color-text-main)] truncate">
                              {item.nombreResidente}
                            </h4>
                            <span className="text-xs text-[var(--color-text-sec)] font-sans">
                              Hab. {item.habitacion || '—'}
                            </span>
                          </div>
                        </div>

                        {esRegistroAdmision ? (
                          <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-[var(--color-primary-dark)] text-white shrink-0">
                            Admisión
                          </span>
                        ) : esCambioEstado ? (
                          <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-[var(--color-surface-hover)] text-[var(--color-text-main)] shrink-0">
                            Cambio
                          </span>
                        ) : datosIncidente ? (
                          <div className="flex items-center gap-1.5 flex-wrap justify-end">
                            <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-[var(--color-alert-bg)] text-[var(--color-alert-text)] border border-[#F5C2BC] flex items-center gap-1 shadow-2xs shrink-0">
                              <ShieldAlert className="w-3 h-3 shrink-0" />
                              <span>Incidente: {datosIncidente.tipo}</span>
                            </span>
                            <span className={`text-xs font-bold px-1.5 py-0.5 rounded-md border shrink-0 ${obtenerClasesSeveridad(datosIncidente.severidad)}`}>
                              {datosIncidente.severidad}
                            </span>
                          </div>
                        ) : (
                          <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-[#EAE7DC] text-[var(--color-primary)] border border-[var(--color-border)] shrink-0">
                            {normalizarCategoriaBitacora(item.categoria)}
                          </span>
                        )}
                      </div>

                      {/* Contenido */}
                      <p className="text-xs text-[var(--color-text-main)] font-serif leading-relaxed pt-1 whitespace-pre-line line-clamp-4">
                        {item.contenido}
                      </p>
                    </div>

                    {/* Pie de tarjeta: Autor, Fecha y Botón Ir a Bitácora */}
                    <div className="pt-2 border-t border-[var(--color-border)]/60 flex items-center justify-between text-xs text-[var(--color-text-sec)]">
                      <div>
                        <div>Por: <strong className="text-[var(--color-text-main)]">{item.nombreUsuario || item.nombreEmpleado || 'Administrador'}</strong></div>
                        <div className="font-sans text-xs">{item.fecha} {item.hora}</div>
                      </div>

                      {item.residenteObj && (
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedId(item.idResidente);
                            setSubTab('llenar');
                          }}
                          className="px-2.5 py-1 bg-[var(--color-page-bg)] hover:bg-[var(--color-surface-hover)] text-[var(--color-primary-dark)] rounded-lg text-xs font-bold transition-colors cursor-pointer border border-[var(--color-border)]"
                        >
                          Ir a Bitácora
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* ============================================================= */}
          {/* VISUALIZACIÓN 2: MODO LISTA COMPACTA */}
          {/* ============================================================= */}
          {viewModeGeneral === 'list' && (
            <div className="space-y-3">
              {historialGeneralPaginado.map((item, idx) => {
                const esRegistroAdmision = item.contenido.includes('[REGISTRO DEL RESIDENTE]');
                const esCambioEstado = item.contenido.includes('[CAMBIO DE ESTADO]');
                const datosIncidente = extraerDatosIncidente(item);
                return (
                  <div
                    key={item.id || idx}
                    className={`rounded-2xl border p-4 transition-all shadow-2xs space-y-2 ${
                      datosIncidente
                        ? 'bg-[#FFF8F7] border-[#F5C2BC]'
                        : 'bg-white border-[var(--color-border)] hover:border-[var(--color-primary)]'
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[var(--color-border)]/60 pb-2">
                      <div className="flex items-center gap-3">
                        {item.residenteObj && (
                          <img
                            src={resolverAvatarUrl(item.residenteObj.fotoUrl)}
                            alt={item.nombreResidente}
                            onError={(e) => {
                              e.currentTarget.onerror = null;
                              e.currentTarget.src = DEFAULT_AVATAR;
                            }}
                            className="w-9 h-9 rounded-xl object-cover border border-[var(--color-border)] shrink-0"
                          />
                        )}
                        <div>
                          <div className="flex items-center gap-2">
                            <h4 className="font-serif font-bold text-sm text-[var(--color-text-main)]">
                              {item.nombreResidente}
                            </h4>
                            <span className="text-xs text-[var(--color-text-sec)]">
                              (Hab. {item.habitacion || '—'})
                            </span>
                          </div>
                          <span className="text-xs text-[var(--color-text-sec)]">
                            Por: <strong className="text-[var(--color-text-main)]">{item.nombreUsuario || item.nombreEmpleado || 'Administrador'}</strong>
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        {esRegistroAdmision ? (
                          <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-[var(--color-primary-dark)] text-white">
                            Admisión
                          </span>
                        ) : esCambioEstado ? (
                          <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-[var(--color-surface-hover)] text-[var(--color-text-main)]">
                            Cambio Estado
                          </span>
                        ) : datosIncidente ? (
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-[var(--color-alert-bg)] text-[var(--color-alert-text)] border border-[#F5C2BC] flex items-center gap-1 shadow-2xs">
                              <ShieldAlert className="w-3 h-3 shrink-0" />
                              <span>Incidente: {datosIncidente.tipo}</span>
                            </span>
                            <span className={`text-xs font-bold px-1.5 py-0.5 rounded-md border ${obtenerClasesSeveridad(datosIncidente.severidad)}`}>
                              {datosIncidente.severidad}
                            </span>
                          </div>
                        ) : (
                          <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-[#EAE7DC] text-[var(--color-primary)]">
                            {normalizarCategoriaBitacora(item.categoria)}
                          </span>
                        )}

                        <span className="text-xs font-sans text-[var(--color-text-sec)] flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          <span>{item.fecha} {item.hora}</span>
                        </span>

                        {item.residenteObj && (
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedId(item.idResidente);
                              setSubTab('llenar');
                            }}
                            className="px-2.5 py-1 bg-[var(--color-page-bg)] hover:bg-[var(--color-surface-hover)] text-[var(--color-primary-dark)] rounded-lg text-xs font-bold transition-colors cursor-pointer border border-[var(--color-border)]"
                            title="Ir a la bitácora de este residente"
                          >
                            Ir a Bitácora
                          </button>
                        )}
                      </div>
                    </div>

                    <p className="text-xs text-[var(--color-text-main)] font-serif leading-relaxed whitespace-pre-line pl-1">
                      {item.contenido}
                    </p>
                  </div>
                );
              })}
            </div>
          )}

          {/* ============================================================= */}
          {/* VISUALIZACIÓN 3: MODO TABLA COMPLETA */}
          {/* ============================================================= */}
          {viewModeGeneral === 'table' && (
            <div className="bg-white rounded-2xl border border-[var(--color-border)] shadow-xs overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-[var(--color-page-bg)] text-[var(--color-text-sec)] border-b border-[var(--color-border)]">
                      <th className="py-3 px-3 font-semibold text-xs whitespace-nowrap">
                        Fecha & Hora
                      </th>
                      <th className="py-3 px-3 font-semibold text-xs">
                        Residente
                      </th>
                      <th className="py-3 px-3 font-semibold text-xs">
                        Habitación
                      </th>
                      <th className="py-3 px-3 font-semibold text-xs">
                        Categoría
                      </th>
                      <th className="py-3 px-3 font-semibold text-xs">
                        Talento Humano / Autor
                      </th>
                      <th className="py-3 px-4 font-semibold text-xs">
                        Novedad / Observación
                      </th>
                      <th className="py-3 px-3 font-semibold text-xs text-center">
                        Acción
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--color-border)]/60">
                    {historialGeneralPaginado.map((item, idx) => {
                      const esRegistroAdmision = item.contenido.includes('[REGISTRO DEL RESIDENTE]');
                      const esCambioEstado = item.contenido.includes('[CAMBIO DE ESTADO]');
                      const datosIncidente = extraerDatosIncidente(item);
                      return (
                        <tr key={item.id || idx} className="hover:bg-[var(--color-page-bg)]/70 transition-colors">
                          {/* Fecha & Hora */}
                          <td className="py-3 px-3 font-sans text-[var(--color-text-sec)] whitespace-nowrap">
                            <div>{item.fecha}</div>
                            <div className="text-xs text-[var(--color-text-sec)]">{item.hora}</div>
                          </td>

                          {/* Residente */}
                          <td className="py-3 px-3 font-semibold text-[var(--color-text-main)] whitespace-nowrap">
                            <div className="flex items-center gap-2">
                              {item.residenteObj && (
                                <img
                                  src={resolverAvatarUrl(item.residenteObj.fotoUrl)}
                                  alt={item.nombreResidente}
                                  onError={(e) => {
                                    e.currentTarget.onerror = null;
                                    e.currentTarget.src = DEFAULT_AVATAR;
                                  }}
                                  className="w-7 h-7 rounded-lg object-cover border border-[var(--color-border)] shrink-0"
                                />
                              )}
                              <span>{item.nombreResidente}</span>
                            </div>
                          </td>

                          {/* Habitación */}
                          <td className="py-3 px-3 font-sans text-[var(--color-text-sec)] whitespace-nowrap">
                            Hab. {item.habitacion || '—'}
                          </td>

                          {/* Categoría */}
                          <td className="py-3 px-3 whitespace-nowrap">
                            {esRegistroAdmision ? (
                              <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-[var(--color-primary-dark)] text-white">
                                Admisión
                              </span>
                            ) : esCambioEstado ? (
                              <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-[var(--color-surface-hover)] text-[var(--color-text-main)]">
                                Cambio
                              </span>
                            ) : datosIncidente ? (
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-[var(--color-alert-bg)] text-[var(--color-alert-text)] border border-[#F5C2BC] flex items-center gap-1 shadow-2xs">
                                  <ShieldAlert className="w-3 h-3 shrink-0" />
                                  <span>Incidente: {datosIncidente.tipo}</span>
                                </span>
                                <span className={`text-xs font-bold px-1.5 py-0.5 rounded-md border ${obtenerClasesSeveridad(datosIncidente.severidad)}`}>
                                  {datosIncidente.severidad}
                                </span>
                              </div>
                            ) : (
                              <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-[#EAE7DC] text-[var(--color-primary)] border border-[var(--color-border)]">
                                {normalizarCategoriaBitacora(item.categoria)}
                              </span>
                            )}
                          </td>

                          {/* Talento Humano */}
                          <td className="py-3 px-3 font-bold text-[var(--color-text-main)] whitespace-nowrap">
                            {item.nombreUsuario || item.nombreEmpleado || 'Administrador'}
                          </td>

                          {/* Observación */}
                          <td className="py-3 px-4 text-[var(--color-text-main)] font-serif leading-relaxed max-w-[340px]">
                            {item.contenido}
                          </td>

                          {/* Acción */}
                          <td className="py-3 px-3 text-center whitespace-nowrap">
                            {item.residenteObj && (
                              <button
                                type="button"
                                onClick={() => {
                                  setSelectedId(item.idResidente);
                                  setSubTab('llenar');
                                }}
                                className="px-2.5 py-1 bg-[var(--color-page-bg)] hover:bg-[var(--color-surface-hover)] text-[var(--color-primary-dark)] rounded-lg text-xs font-bold transition-colors cursor-pointer border border-[var(--color-border)]"
                              >
                                Ver
                              </button>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {historialGeneralFiltrado.length === 0 && (
            <div className="p-12 text-center bg-white rounded-2xl border border-[var(--color-border)] space-y-2">
              <BookOpen className="w-10 h-10 text-[var(--color-text-sec)] mx-auto" />
              <h4 className="font-serif font-bold text-base text-[var(--color-text-main)]">
                No se encontraron notas en el historial
              </h4>
              <p className="text-xs text-[var(--color-text-sec)]">
                Intente ajustar el rango de fechas, la categoría o el colaborador seleccionado.
              </p>
            </div>
          )}

          {/* Paginación */}
          <PaginadorTabla
            paginaActual={paginaGeneral}
            totalPaginas={totalPaginasGeneral}
            totalItems={historialGeneralFiltrado.length}
            itemsPorPagina={itemsPorPaginaGeneral}
            itemLabel="notas de bitácora"
            onCambiarPagina={setPaginaGeneral}
            className="rounded-2xl border border-[var(--color-border)]"
          />
        </div>
      )}
    </div>
  );
};
