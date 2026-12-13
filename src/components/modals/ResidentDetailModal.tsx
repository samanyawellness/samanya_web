import React, { useState, useMemo, useEffect } from 'react';
import { useAdmin } from '../../context/AdminContext';
import {
  X,
  ChevronLeft,
  ChevronDown,
  HeartHandshake,
  Phone,
  Mail,
  User,
  ShieldAlert,
  Building2,
  Edit3,
  Pill,
  Clock,
  Calendar,
  Package,
  Plus,
  RefreshCw,
  RotateCcw,
  ClipboardList,
  CheckCircle2,
  Printer,
  Paperclip,
  FileText,
  ExternalLink,
  ChevronRight,
  BookOpen,
  Boxes,
  Search,
  CalendarDays,
  Users
} from 'lucide-react';
import { ResidentAvatar } from '../common/ResidentAvatar';
import { DotacionResidente } from '../../types';
import { ImprimirSolicitudDotacionModal } from './ImprimirSolicitudDotacionModal';
import { FichaTecnicaIngresoModal } from './FichaTecnicaIngresoModal';
import { ResidentInventoryTabContent } from './ResidentInventoryTabContent';
import { ViewModeSelector, ViewMode } from '../common/ViewModeSelector';
import { PaginadorTabla } from '../common/PaginadorTabla';
import { extraerDatosIncidente, obtenerClasesSeveridad } from '../../utils/incidenteUtils';

type TabFicha = 'general' | 'valoracion' | 'bitacora' | 'medicamentos' | 'familiares' | 'dotacion' | 'documentos' | 'inventario';

// Helper para normalizar fechas para comparaciones de rango
function normalizarFecha(f: string | undefined): string {
  if (!f) return '';
  const trimmed = f.trim();
  if (/^\d{1,2}\/\d{1,2}\/\d{4}$/.test(trimmed)) {
    const parts = trimmed.split('/');
    return `${parts[2]}-${parts[1].padStart(2, '0')}-${parts[0].padStart(2, '0')}`;
  }
  if (trimmed.length >= 10 && trimmed[4] === '-' && trimmed[7] === '-') {
    return trimmed.substring(0, 10);
  }
  return trimmed;
}

export const ResidentDetailModal: React.FC = () => {
  const {
    isResidenteDetailOpen,
    setIsResidenteDetailOpen,
    tabInicialResidenteDetail,
    selectedResidente,
    residentes,
    activeSede,
    abrirFichaIngreso,
    setEditingResidente,
    setIsEditResidenteOpen,
    familiares,
    setEditingFamiliar,
    setIsEditFamiliarOpen,
    dotaciones,
    agregarArticuloDotacionResidente,
    registrarRecambioDotacion,
    abrirSolicitarDotacion,
    entregarDotacionSolicitada,
    agregarEntradaBitacora,
    cargarBitacoraResidente,
    movimientosInventario,
    articulosCatalogo,
    bodegasSede,
    registrarMovimientoStock,
    trabajadores
  } = useAdmin();

  const [tabActiva, setTabActiva] = useState<TabFicha>('general');
  const [textoNuevaNota, setTextoNuevaNota] = useState('');
  const [categoriaNuevaNota, setCategoriaNuevaNota] = useState('Observación general');
  const [categoriaPersonalizadaNota, setCategoriaPersonalizadaNota] = useState('');
  const [isRegistroBitacoraOpen, setIsRegistroBitacoraOpen] = useState(false);
  const [cargandoBitacora, setCargandoBitacora] = useState(false);

  // Estados de filtros, modo de visualización y paginación para la pestaña de bitácora
  const [viewModeBitacora, setViewModeBitacora] = useState<ViewMode>('list');
  const [modoHistorialBitacora, setModoHistorialBitacora] = useState<'calendario' | 'fila'>('calendario');
  const [mesCalendarioBitacora, setMesCalendarioBitacora] = useState<Date>(() => new Date());
  const [fechaSeleccionadaCalendario, setFechaSeleccionadaCalendario] = useState<string | null>(null);
  const [paginaBitacora, setPaginaBitacora] = useState(1);
  const [busquedaBitacora, setBusquedaBitacora] = useState('');
  const [filtroCategoriaBitacora, setFiltroCategoriaBitacora] = useState('TODAS');
  const [fechaDesdeBitacora, setFechaDesdeBitacora] = useState('');
  const [fechaHastaBitacora, setFechaHastaBitacora] = useState('');
  const [filtroAutorBitacora, setFiltroAutorBitacora] = useState('TODOS');

  const [mostrarFormAgregarDotacion, setMostrarFormAgregarDotacion] = useState(false);
  const [nuevoArticuloDotacion, setNuevoArticuloDotacion] = useState({
    nombre: '',
    categoria: 'Lencería y Ropa de Cama',
    cantidad: 1,
    frecuenciaMeses: 12 as number | null
  });

  const [itemParaRecambio, setItemParaRecambio] = useState<DotacionResidente | null>(null);
  const [motivoRecambio, setMotivoRecambio] = useState('Cumplimiento de ciclo de recambio programado');
  const [condicionNuevo, setCondicionNuevo] = useState('Nuevo de paquete');
  const [observacionesRecambio, setObservacionesRecambio] = useState('');

  // Sincronización reactiva con la lista global de residentes
  const resident = residentes.find((r) => r.id === selectedResidente?.id) || selectedResidente;

  // Cargar bitácora desde Oracle al abrir el modal o cambiar de residente
  useEffect(() => {
    if (isResidenteDetailOpen && resident?.id) {
      setCargandoBitacora(true);
      cargarBitacoraResidente(resident.id).finally(() => setCargandoBitacora(false));
    }
  }, [isResidenteDetailOpen, resident?.id]);

  // Sincronizar pestaña inicial si se abrió con una pestaña específica
  useEffect(() => {
    if (isResidenteDetailOpen && tabInicialResidenteDetail) {
      if (tabInicialResidenteDetail === 'inventario' && activeSede?.manejaInventario === false) {
        setTabActiva('general');
      } else {
        setTabActiva(tabInicialResidenteDetail);
      }
    }
  }, [isResidenteDetailOpen, tabInicialResidenteDetail, activeSede?.manejaInventario]);

  // Si la sede no maneja inventario y está en la pestaña inventario, regresar a general
  useEffect(() => {
    if (activeSede?.manejaInventario === false && tabActiva === 'inventario') {
      setTabActiva('general');
    }
  }, [activeSede?.manejaInventario, tabActiva]);

  const totalInsumosResidente = useMemo(() => {
    if (!resident?.id) return 0;
    const movs = (movimientosInventario || []).filter((m) => m.idResidente === resident.id);
    return new Set(movs.flatMap((m) => m.detalles.map((d) => d.idArticulo))).size;
  }, [movimientosInventario, resident?.id]);

  // Autores disponibles para las notas del residente
  const autoresBitacoraModal = useMemo(() => {
    const setAutores = new Set<string>();
    (resident?.bitacora || []).forEach((n) => {
      const a = (n.nombreUsuario || n.nombreEmpleado || '').trim();
      if (a) setAutores.add(a);
    });
    trabajadores.forEach((t) => {
      if (t.nombreCompleto) setAutores.add(t.nombreCompleto.trim());
    });
    return Array.from(setAutores).sort();
  }, [resident?.bitacora, trabajadores]);

  // Resetear página al modificar filtros de bitácora
  useEffect(() => {
    setPaginaBitacora(1);
  }, [
    resident?.id,
    busquedaBitacora,
    filtroCategoriaBitacora,
    fechaDesdeBitacora,
    fechaHastaBitacora,
    filtroAutorBitacora,
    viewModeBitacora
  ]);

  const notasFiltradasModal = useMemo(() => {
    if (!resident?.bitacora) return [];
    return resident.bitacora.filter((nota) => {
      if (filtroCategoriaBitacora !== 'TODAS') {
        const cat = (nota.categoria || 'Observación general').trim();
        if (filtroCategoriaBitacora === 'Incidente / Evento Adverso') {
          if (cat !== 'Incidente / Evento Adverso' && !extraerDatosIncidente(nota)) {
            return false;
          }
        } else if (filtroCategoriaBitacora === 'Observación general') {
          if (cat !== 'Observación general' && cat !== 'Rutina') {
            return false;
          }
        } else if (filtroCategoriaBitacora === 'Otra') {
          const conocidas = ['Visita médica', 'Observación general', 'Rutina', 'Gasto adicional', 'Visitante', 'Recepción', 'Incidente / Evento Adverso'];
          if (cat !== 'Otra' && conocidas.includes(cat)) {
            return false;
          }
        } else if (cat !== filtroCategoriaBitacora) {
          return false;
        }
      }
      const fNorm = normalizarFecha(nota.fecha);
      if (fechaDesdeBitacora && fNorm && fNorm < fechaDesdeBitacora) return false;
      if (fechaHastaBitacora && fNorm && fNorm > fechaHastaBitacora) return false;
      if (filtroAutorBitacora !== 'TODOS') {
        const autorNota = (nota.nombreUsuario || nota.nombreEmpleado || '').toLowerCase().trim();
        const fLower = filtroAutorBitacora.toLowerCase().trim();
        if (!autorNota.includes(fLower) && !fLower.includes(autorNota)) return false;
      }
      if (busquedaBitacora.trim()) {
        const q = busquedaBitacora.toLowerCase();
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
    resident?.bitacora,
    filtroCategoriaBitacora,
    fechaDesdeBitacora,
    fechaHastaBitacora,
    filtroAutorBitacora,
    busquedaBitacora
  ]);

  const itemsPorPaginaBitacora = viewModeBitacora === 'grid' ? 6 : 8;
  const totalPaginasBitacora = Math.ceil(notasFiltradasModal.length / itemsPorPaginaBitacora) || 1;
  const notasBitacoraPaginadas = useMemo(() => {
    const inicio = (paginaBitacora - 1) * itemsPorPaginaBitacora;
    return notasFiltradasModal.slice(inicio, inicio + itemsPorPaginaBitacora);
  }, [notasFiltradasModal, paginaBitacora, itemsPorPaginaBitacora]);

  const hayFiltrosActivosModal = Boolean(
    busquedaBitacora ||
      filtroCategoriaBitacora !== 'TODAS' ||
      fechaDesdeBitacora ||
      fechaHastaBitacora ||
      filtroAutorBitacora !== 'TODOS'
  );

  const limpiarFiltrosBitacoraModal = () => {
    setBusquedaBitacora('');
    setFiltroCategoriaBitacora('TODAS');
    setFechaDesdeBitacora('');
    setFechaHastaBitacora('');
    setFiltroAutorBitacora('TODOS');
  };

  const dotacionesResidente = (dotaciones || []).filter((d) => d.idResidente === resident?.id);
  const dotacionesSolicitadas = dotacionesResidente.filter((d) => d.estadoElemento === 'Solicitado');
  const [mostrarModalImprimir, setMostrarModalImprimir] = useState(false);

  // Acudientes reactivos deduplicados y enriquecidos con los datos más recientes de familiares
  const acudientesActualizados = useMemo(() => {
    const list = resident?.acudientes || selectedResidente?.acudientes;
    if (!list) return [];
    const map = new Map<string, typeof list[0]>();
    list.forEach((acu) => {
      const fam = familiares.find(
        (f) =>
          f.id === acu.id ||
          (f.email && acu.email && f.email.toLowerCase() === acu.email.toLowerCase()) ||
          (f.nombreCompleto && f.nombreCompleto === acu.nombreCompleto)
      );
      const idFinal = fam?.id || acu.id;
      const nombreFinal = fam?.nombreCompleto || acu.nombreCompleto;
      const telFinal = fam?.telefonoPrincipal || acu.telefono;
      const emailFinal = fam?.email || acu.email;
      const key = `${idFinal}-${nombreFinal}`;
      if (!map.has(key)) {
        map.set(key, {
          ...acu,
          id: idFinal,
          nombreCompleto: nombreFinal,
          telefono: telFinal,
          email: emailFinal
        });
      }
    });
    return Array.from(map.values());
  }, [resident?.acudientes, selectedResidente?.acudientes, familiares]);

  if (!isResidenteDetailOpen || !selectedResidente || !resident) return null;

  const acudientePrincipal = acudientesActualizados.find((a) => a.esPrincipal) || acudientesActualizados[0];

  return (
    <div className="fixed inset-0 z-40 bg-[var(--color-page-bg)] overflow-y-auto flex flex-col animate-in fade-in duration-150">
      {/* Encabezado Sección 7 (pantalla completa) */}
      <header className="sticky top-0 z-20 bg-white/95 border-b border-[var(--color-border)] px-4 sm:px-6 py-3 flex items-center gap-2">
        <button
          type="button"
          onClick={() => setIsResidenteDetailOpen(false)}
          aria-label="Volver"
          className="w-11 h-11 rounded-full hover:bg-[var(--color-page-bg)] text-[var(--color-primary)] flex items-center justify-center transition-colors cursor-pointer shrink-0"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>
        <h1 className="font-serif text-base font-bold text-[var(--color-text-main)] truncate">
          Ficha del Residente
        </h1>
      </header>

      <div className="max-w-6xl w-full mx-auto px-4 sm:px-6 py-5 flex-1 space-y-5">
        {/* Identidad del Residente + Acciones Principales */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <ResidentAvatar
              fotoUrl={selectedResidente.fotoUrl}
              nombres={selectedResidente.nombres}
              apellidos={selectedResidente.apellidos}
              nombreCompleto={selectedResidente.nombreCompleto}
              sizeClass="w-14 h-14"
              roundedClass="rounded-full"
              textClass="text-lg"
              className="border border-[var(--color-border)] shrink-0"
            />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-serif text-xl font-bold text-[var(--color-text-main)] truncate">
                  {selectedResidente.nombreCompleto}
                </h2>
                <span className="text-[11px] font-sans font-bold px-2 py-0.5 rounded-lg bg-[var(--color-surface-subtle)] text-[var(--color-text-sec)]">
                  {selectedResidente.codigoExpediente}
                </span>
                <span
                  className={`text-[11px] font-bold px-2 py-0.5 rounded-lg ${
                    selectedResidente.estado === 'Activo'
                      ? 'bg-[var(--color-success-bg)] text-[var(--color-success-text)]'
                      : selectedResidente.estado === 'En Observación'
                      ? 'bg-[var(--color-pending-bg)] text-[var(--color-pending-text)]'
                      : 'bg-[var(--color-alert-bg)] text-[var(--color-alert-text)]'
                  }`}
                >
                  {selectedResidente.estado}
                </span>
              </div>
              <p className="text-xs text-[var(--color-text-sec)] mt-0.5 flex flex-wrap items-center gap-2">
                <span>{selectedResidente.edad} años</span>
                <span>•</span>
                <span className="font-semibold text-[var(--color-text-main)]">{selectedResidente.tipoIdentificacion} {selectedResidente.identificacion}</span>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {dotacionesSolicitadas.length > 0 && (
              <button
                type="button"
                onClick={() => setMostrarModalImprimir(true)}
                className="min-h-[44px] flex items-center gap-2 px-3.5 py-2 bg-[var(--color-special-bg)] hover:bg-[var(--color-special-hover)] text-[var(--color-special-text)] font-bold rounded-xl text-xs transition-colors cursor-pointer"
                title="Generar PDF e imprimir solicitud de dotación pendiente, o enviar por WhatsApp/Correo"
              >
                <Printer className="w-4 h-4" />
                <span>Imprimir Solicitud ({dotacionesSolicitadas.length})</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                setEditingResidente(selectedResidente);
                setIsEditResidenteOpen(true);
              }}
              className="min-h-[44px] flex items-center gap-2 px-4 py-2 bg-[var(--color-surface-subtle)] hover:bg-[var(--color-surface-hover)] text-[var(--color-text-main)] font-bold rounded-xl text-xs transition-colors cursor-pointer"
            >
              <Edit3 className="w-4 h-4" />
              <span>Editar Información</span>
            </button>

            <button
              type="button"
              onClick={() => setIsResidenteDetailOpen(false)}
              className="min-h-[44px] px-5 py-2 bg-[var(--color-primary-dark)] hover:bg-[var(--color-primary)] text-white font-bold rounded-xl text-xs transition-colors cursor-pointer"
            >
              Cerrar Ficha
            </button>
          </div>
        </div>

        {/* Separador de Secciones */}
        <div className="flex items-center border-b border-[var(--color-border)] overflow-x-auto shrink-0 scrollbar-none gap-1">
          <button
            type="button"
            onClick={() => setTabActiva('general')}
            className={`py-3 px-4 text-xs font-bold flex items-center gap-2 border-b-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              tabActiva === 'general'
                ? 'border-[var(--color-text-main)] text-[var(--color-text-main)]'
                : 'border-transparent text-[var(--color-text-sec)] hover:text-[var(--color-text-main)]'
            }`}
          >
            <span>Información General</span>
          </button>

          <button
            type="button"
            onClick={() => setTabActiva('valoracion')}
            className={`py-3 px-4 text-xs font-bold flex items-center gap-2 border-b-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              tabActiva === 'valoracion'
                ? 'border-[var(--color-text-main)] text-[var(--color-text-main)]'
                : 'border-transparent text-[var(--color-text-sec)] hover:text-[var(--color-text-main)]'
            }`}
          >
            <span>Valoración de Ingreso</span>
          </button>

          <button
            type="button"
            onClick={() => setTabActiva('bitacora')}
            className={`py-3 px-4 text-xs font-bold flex items-center gap-2 border-b-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              tabActiva === 'bitacora'
                ? 'border-[var(--color-text-main)] text-[var(--color-text-main)]'
                : 'border-transparent text-[var(--color-text-sec)] hover:text-[var(--color-text-main)]'
            }`}
          >
            <span>Bitácora Diaria</span>
            {(resident.bitacora?.length || 0) > 0 ? (
              <span className="text-[11px] font-sans font-bold px-2 py-0.5 rounded-lg bg-[var(--color-surface-subtle)] text-[var(--color-text-sec)]">
                {resident.bitacora?.length}
              </span>
            ) : cargandoBitacora ? (
              <RefreshCw className="w-3 h-3 text-[var(--color-text-sec)] animate-spin" />
            ) : null}
          </button>

          <button
            type="button"
            onClick={() => setTabActiva('medicamentos')}
            className={`py-3 px-4 text-xs font-bold flex items-center gap-2 border-b-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              tabActiva === 'medicamentos'
                ? 'border-[var(--color-text-main)] text-[var(--color-text-main)]'
                : 'border-transparent text-[var(--color-text-sec)] hover:text-[var(--color-text-main)]'
            }`}
          >
            <span>Farmacoterapia</span>
            <span className="text-[11px] font-sans font-bold px-2 py-0.5 rounded-lg bg-[var(--color-surface-subtle)] text-[var(--color-text-sec)]">
              {selectedResidente.medicamentos?.length || 0}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setTabActiva('familiares')}
            className={`py-3 px-4 text-xs font-bold flex items-center gap-2 border-b-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              tabActiva === 'familiares'
                ? 'border-[var(--color-text-main)] text-[var(--color-text-main)]'
                : 'border-transparent text-[var(--color-text-sec)] hover:text-[var(--color-text-main)]'
            }`}
          >
            <span>Familiares & Acudientes</span>
            <span className="text-[11px] font-sans font-bold px-2 py-0.5 rounded-lg bg-[var(--color-surface-subtle)] text-[var(--color-text-sec)]">
              {acudientesActualizados.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setTabActiva('dotacion')}
            className={`py-3 px-4 text-xs font-bold flex items-center gap-2 border-b-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              tabActiva === 'dotacion'
                ? 'border-[var(--color-text-main)] text-[var(--color-text-main)]'
                : 'border-transparent text-[var(--color-text-sec)] hover:text-[var(--color-text-main)]'
            }`}
          >
            <span>Dotación & Enseres</span>
            <span className="text-[11px] font-sans font-bold px-2 py-0.5 rounded-lg bg-[var(--color-surface-subtle)] text-[var(--color-text-sec)]">
              {dotacionesResidente.length}
            </span>
          </button>

          {activeSede?.manejaInventario !== false && (
            <button
              type="button"
              onClick={() => setTabActiva('inventario')}
              className={`py-3 px-4 text-xs font-bold flex items-center gap-2 border-b-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                tabActiva === 'inventario'
                  ? 'border-[var(--color-text-main)] text-[var(--color-text-main)]'
                  : 'border-transparent text-[var(--color-text-sec)] hover:text-[var(--color-text-main)]'
              }`}
            >
              <span>Inventario e Insumos</span>
              {totalInsumosResidente > 0 && (
                <span className="text-[11px] font-sans font-bold px-2 py-0.5 rounded-lg bg-[var(--color-surface-subtle)] text-[var(--color-text-sec)]">
                  {totalInsumosResidente}
                </span>
              )}
            </button>
          )}

          <button
            type="button"
            onClick={() => setTabActiva('documentos')}
            className={`py-3 px-4 text-xs font-bold flex items-center gap-2 border-b-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              tabActiva === 'documentos'
                ? 'border-[var(--color-text-main)] text-[var(--color-text-main)]'
                : 'border-transparent text-[var(--color-text-sec)] hover:text-[var(--color-text-main)]'
            }`}
          >
            <span>Documentos Adjuntos</span>
            <span className="text-[11px] font-sans font-bold px-2 py-0.5 rounded-lg bg-[var(--color-surface-subtle)] text-[var(--color-text-sec)]">
              {selectedResidente.archivosAdjuntos?.length || 0}
            </span>
          </button>
        </div>

        {/* Content Body */}
        <div className={tabActiva === 'bitacora' ? 'space-y-4 flex-1' : 'bg-[var(--color-card-bg)] rounded-2xl p-6 flex-1'}>
          {/* ========================================================================= */}
          {/* PESTAÑA 1: INFORMACIÓN GENERAL & CLÍNICA */}
          {/* ========================================================================= */}
          {tabActiva === 'general' && (
            <div className="space-y-5 animate-in fade-in duration-150">
              {/* Alertas Clínicas */}
              {selectedResidente.alertasClinicas && (
                <div className="p-4 bg-[var(--color-pending-bg)] border-l-4 border-[var(--color-accent)] rounded-r-2xl shadow-2xs">
                  <div className="flex items-center gap-2 text-xs font-bold text-[var(--color-pending-text)] uppercase font-sans">
                    <ShieldAlert className="w-4 h-4" />
                    <span>Alertas y Consideraciones Clínicas</span>
                  </div>
                  <p className="text-sm font-semibold text-[var(--color-text-main)] mt-1">
                    {selectedResidente.alertasClinicas}
                  </p>
                </div>
              )}

              {/* Grid de Datos Generales */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <div className="p-3 bg-[var(--color-page-bg)] rounded-xl">
                  <span className="text-[11px] font-sans text-[var(--color-text-sec)] block">Identificación</span>
                  <span className="text-sm font-bold text-[var(--color-text-main)]">
                    {selectedResidente.tipoIdentificacion} {selectedResidente.identificacion}
                  </span>
                </div>

                <div className="p-3 bg-[var(--color-page-bg)] rounded-xl">
                  <span className="text-[11px] font-sans text-[var(--color-text-sec)] block">Grupo Sanguíneo</span>
                  <span className="text-sm font-bold text-[var(--color-text-main)]">
                    {selectedResidente.tipoSangre}
                  </span>
                </div>

                <div className="p-3 bg-[var(--color-page-bg)] rounded-xl">
                  <span className="text-[11px] font-sans text-[var(--color-text-sec)] block">EPS / Salud</span>
                  <span className="text-sm font-bold text-[var(--color-text-main)]">
                    {selectedResidente.eps}
                  </span>
                </div>

                <div className="p-3 bg-[var(--color-page-bg)] rounded-xl">
                  <span className="text-[11px] font-sans text-[var(--color-text-sec)] block">Plan Complementario</span>
                  <span className="text-sm font-bold text-[var(--color-text-main)]">
                    {selectedResidente.planComplementario || 'Ninguno'}
                  </span>
                </div>

                <div className="p-3 bg-[var(--color-page-bg)] rounded-xl">
                  <span className="text-[11px] font-sans text-[var(--color-text-sec)] block">Movilidad</span>
                  <span className="text-sm font-bold text-[var(--color-text-main)]">
                    {selectedResidente.nivelMovilidad}
                  </span>
                </div>

                <div className="p-3 bg-[var(--color-page-bg)] rounded-xl">
                  <span className="text-[11px] font-sans text-[var(--color-text-sec)] block">Tipo de Dieta</span>
                  <span className="text-sm font-bold text-[var(--color-text-main)]">
                    {selectedResidente.tipoDieta}
                  </span>
                </div>

                <div className="p-3 bg-[var(--color-page-bg)] rounded-xl">
                  <span className="text-[11px] font-sans text-[var(--color-text-sec)] block">Fecha Ingreso</span>
                  <span className="text-sm font-bold text-[var(--color-text-main)]">
                    {selectedResidente.fechaIngreso}
                  </span>
                </div>

                <div className="p-3 bg-[var(--color-page-bg)] rounded-xl">
                  <span className="text-[11px] font-sans text-[var(--color-text-sec)] block">Ubicación Actual</span>
                  <span className="text-sm font-bold text-[var(--color-text-main)]">
                    Habitación {selectedResidente.habitacion} • Cama {selectedResidente.cama}
                  </span>
                </div>
              </div>

              {/* Tarjetas de Resumen y Acceso Directo */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                <div
                  onClick={() => setTabActiva('medicamentos')}
                  className="p-3.5 bg-white rounded-xl border border-[var(--color-border)] hover:border-[var(--color-success-text)] cursor-pointer transition-all hover:shadow-xs group"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-lg bg-[var(--color-success-bg)] text-[var(--color-success-text)] flex items-center justify-center">
                        <Pill className="w-4 h-4" />
                      </div>
                      <span className="text-xs font-bold text-[var(--color-primary-dark)]">Medicamentos</span>
                    </div>
                    <ChevronRight className="w-4 h-4 text-[var(--color-text-sec)] group-hover:text-[var(--color-primary-dark)] transition-colors" />
                  </div>
                  <p className="text-xs text-[var(--color-text-sec)] mt-2">
                    <strong className="text-[var(--color-primary-dark)] font-bold">{selectedResidente.medicamentos?.length || 0}</strong> prescripciones registradas en el plan terapéutico.
                  </p>
                </div>

                <div
                  onClick={() => setTabActiva('familiares')}
                  className="p-3.5 bg-white rounded-xl border border-[var(--color-border)] hover:border-[var(--color-accent)] cursor-pointer transition-all hover:shadow-xs group"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-lg bg-[var(--color-pending-bg)] text-[var(--color-accent)] flex items-center justify-center">
                        <HeartHandshake className="w-4 h-4" />
                      </div>
                      <span className="text-xs font-bold text-[var(--color-primary-dark)]">Acudiente</span>
                    </div>
                    <ChevronRight className="w-4 h-4 text-[var(--color-text-sec)] group-hover:text-[var(--color-primary-dark)] transition-colors" />
                  </div>
                  <p className="text-xs text-[var(--color-text-sec)] mt-2 truncate">
                    {acudientePrincipal ? (
                      <>
                        <strong className="text-[var(--color-primary-dark)] font-bold">{acudientePrincipal.nombreCompleto}</strong> ({acudientePrincipal.parentesco})
                      </>
                    ) : (
                      'Sin familiares vinculados'
                    )}
                  </p>
                </div>

                <div
                  onClick={() => setTabActiva('documentos')}
                  className="p-3.5 bg-white rounded-xl border border-[var(--color-border)] hover:border-[var(--color-primary)] cursor-pointer transition-all hover:shadow-xs group"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-lg bg-[#EAE7DC] text-[var(--color-primary)] flex items-center justify-center">
                        <Paperclip className="w-4 h-4" />
                      </div>
                      <span className="text-xs font-bold text-[var(--color-primary-dark)]">Expediente Digital</span>
                    </div>
                    <ChevronRight className="w-4 h-4 text-[var(--color-text-sec)] group-hover:text-[var(--color-primary-dark)] transition-colors" />
                  </div>
                  <p className="text-xs text-[var(--color-text-sec)] mt-2">
                    <strong className="text-[var(--color-primary-dark)] font-bold">{selectedResidente.archivosAdjuntos?.length || 0}</strong> documento(s) clínico(s) en Google Drive.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* ========================================================================= */}
          {/* PESTAÑA: VALORACIÓN DE INGRESO (UNIFICADA) */}
          {/* ========================================================================= */}
          {tabActiva === 'valoracion' && (
            <div className="animate-in fade-in duration-150">
              <FichaTecnicaIngresoModal embeddedResidente={selectedResidente} />
            </div>
          )}

          {/* ========================================================================= */}
          {/* PESTAÑA: BITÁCORA ASISTENCIAL & HISTORIAL */}
          {/* ========================================================================= */}
          {tabActiva === 'bitacora' && (
            <div className="space-y-4 animate-in fade-in duration-150">
              {/* Caja 1 independiente: Registrar en Bitácora (oculta por defecto) */}
              <div className="bg-[var(--color-card-bg)] rounded-2xl border border-[var(--color-border)] overflow-hidden">
                <button
                  type="button"
                  onClick={() => setIsRegistroBitacoraOpen((prev) => !prev)}
                  className="w-full px-5 py-4 flex items-center justify-between text-left hover:bg-[var(--color-page-bg)] transition-colors cursor-pointer"
                  aria-expanded={isRegistroBitacoraOpen}
                >
                  <span className="text-sm font-bold text-[var(--color-text-main)]">
                    Registrar en Bitácora
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-[var(--color-text-sec)] transition-transform duration-200 ${
                      isRegistroBitacoraOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {isRegistroBitacoraOpen && (
                  <div className="p-4 pt-2 border-t border-[var(--color-border)]/70">
                    {/* Pasos 1, 2 y 3 en la misma fila */}
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
                      {/* Paso 1: Residente asignado (mismo diseño que categoría seleccionada) */}
                      <div className="lg:col-span-3 bg-white p-4 rounded-2xl border border-[var(--color-border)] space-y-2 flex flex-col">
                        <label className="block text-xs font-bold text-[var(--color-text-main)]">
                          1. Residente asignado *
                        </label>
                        <div className="min-h-[44px] p-3 rounded-2xl text-xs font-bold border bg-[var(--color-special-bg)] border-[var(--color-primary)] text-[var(--color-text-main)] ring-1 ring-[var(--color-primary)] flex items-center">
                          {selectedResidente.nombreCompleto}
                        </div>
                      </div>

                      {/* Paso 2: Categoría de la entrada (Observación general por defecto) */}
                      <div className="lg:col-span-5 bg-white p-4 rounded-2xl border border-[var(--color-border)] space-y-3">
                        <span className="block text-xs font-bold text-[var(--color-text-main)]">
                          2. Categoría de la entrada *
                        </span>
                        <div className="grid grid-cols-2 gap-2">
                          {[
                            'Visita médica',
                            'Observación general',
                            'Gasto adicional',
                            'Visitante',
                            'Recepción',
                            'Otra'
                          ].map((cat) => {
                            const isSelected = categoriaNuevaNota === cat;
                            return (
                              <button
                                key={cat}
                                type="button"
                                onClick={() => setCategoriaNuevaNota(cat)}
                                className={`min-h-[44px] p-3 rounded-2xl text-xs font-bold border transition-all text-left cursor-pointer ${
                                  isSelected
                                    ? 'bg-[var(--color-special-bg)] border-[var(--color-primary)] text-[var(--color-text-main)] ring-1 ring-[var(--color-primary)]'
                                    : 'bg-[var(--color-page-bg)] border-[var(--color-border)] text-[var(--color-text-sec)] hover:bg-white'
                                }`}
                              >
                                {cat}
                              </button>
                            );
                          })}
                        </div>

                        {categoriaNuevaNota === 'Otra' && (
                          <div className="pt-1 space-y-1.5">
                            <label className="block text-xs font-bold text-[var(--color-text-sec)]">
                              Nombre o tema de la entrada (opcional)
                            </label>
                            <input
                              type="text"
                              value={categoriaPersonalizadaNota}
                              onChange={(e) => setCategoriaPersonalizadaNota(e.target.value)}
                              placeholder="Ej. Terapia ocupacional, Consulta odontológica..."
                              className="w-full p-3 bg-[var(--color-page-bg)] border border-[var(--color-border)] focus:border-[var(--color-primary)] focus:bg-white rounded-xl text-xs text-[var(--color-text-main)] focus:outline-none transition-colors"
                            />
                          </div>
                        )}
                      </div>

                      {/* Paso 3: Descripción de la observación */}
                      <div className="lg:col-span-4 bg-white p-4 rounded-2xl border border-[var(--color-border)] space-y-3 flex flex-col justify-between">
                        <div className="space-y-2 flex-1 flex flex-col">
                          <label className="block text-xs font-bold text-[var(--color-text-main)]">
                            3. Descripción de la observación *
                          </label>
                          <textarea
                            rows={4}
                            placeholder="Escriba una observación o novedad asistencial..."
                            value={textoNuevaNota}
                            onChange={(e) => setTextoNuevaNota(e.target.value)}
                            className="w-full flex-1 p-3.5 bg-[var(--color-page-bg)] border border-[var(--color-border)] rounded-2xl text-sm text-[var(--color-text-main)] placeholder:text-[var(--color-text-placeholder)] focus:outline-none focus:border-[var(--color-primary)] focus:bg-white transition-colors"
                          />
                        </div>
                        <div className="flex justify-end">
                          <button
                            type="button"
                            disabled={!textoNuevaNota.trim()}
                            onClick={async () => {
                              if (!textoNuevaNota.trim()) return;
                              const categoriaFinal =
                                categoriaNuevaNota === 'Otra'
                                  ? categoriaPersonalizadaNota.trim() || 'Otra'
                                  : categoriaNuevaNota;
                              await agregarEntradaBitacora(resident.id, {
                                contenido: textoNuevaNota.trim(),
                                categoria: categoriaFinal
                              });
                              setTextoNuevaNota('');
                              setCategoriaPersonalizadaNota('');
                              setCategoriaNuevaNota('Observación general');
                              setIsRegistroBitacoraOpen(false);
                            }}
                            className="min-h-[44px] w-full px-5 py-2 bg-[var(--color-primary-dark)] hover:bg-[var(--color-primary)] text-white font-bold text-xs rounded-xl transition-colors disabled:opacity-50 cursor-pointer"
                          >
                            Guardar en Bitácora
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Caja 2 independiente: Historial y Filtros */}
              <div className="bg-[var(--color-card-bg)] rounded-2xl p-6 space-y-4">
                <div className="border-b border-[var(--color-border)] pb-3 flex flex-wrap items-center justify-between gap-3">
                  <h4 className="font-serif font-bold text-sm text-[var(--color-text-main)]">
                    Historial
                  </h4>

                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-[var(--color-text-sec)]">Vista:</span>
                    <div className="flex items-center p-1 bg-[var(--color-surface-hover)] rounded-xl border border-[var(--color-border)]">
                      <button
                        type="button"
                        onClick={() => setModoHistorialBitacora('calendario')}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                          modoHistorialBitacora === 'calendario'
                            ? 'bg-[var(--color-card-bg)] text-[var(--color-text-main)] shadow-xs'
                            : 'text-[var(--color-text-sec)] hover:text-[var(--color-text-main)]'
                        }`}
                      >
                        Calendario
                      </button>
                      <button
                        type="button"
                        onClick={() => setModoHistorialBitacora('fila')}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                          modoHistorialBitacora === 'fila'
                            ? 'bg-[var(--color-card-bg)] text-[var(--color-text-main)] shadow-xs'
                            : 'text-[var(--color-text-sec)] hover:text-[var(--color-text-main)]'
                        }`}
                      >
                        Fila
                      </button>
                    </div>
                  </div>
                </div>
                <div className="bg-[var(--color-page-bg)] rounded-2xl border border-[var(--color-border)] p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2 flex-1 min-w-[220px]">
                    <div className="relative flex-1 min-w-[160px]">
                      <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-text-sec)]" />
                      <input
                        type="text"
                        placeholder="Buscar en el historial..."
                        value={busquedaBitacora}
                        onChange={(e) => setBusquedaBitacora(e.target.value)}
                        className="w-full pl-8 pr-6 py-2 rounded-xl border border-[var(--color-border)] bg-white text-xs text-[var(--color-text-main)] focus:outline-none focus:border-[var(--color-primary)]"
                      />
                      {busquedaBitacora && (
                        <button
                          type="button"
                          onClick={() => setBusquedaBitacora('')}
                          className="absolute right-2 top-1/2 -translate-y-1/2 text-[var(--color-text-sec)] p-0.5 cursor-pointer"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      )}
                    </div>

                    <select
                      value={filtroCategoriaBitacora}
                      onChange={(e) => setFiltroCategoriaBitacora(e.target.value)}
                      className="px-3 py-2 rounded-xl border border-[var(--color-border)] bg-white text-xs font-semibold text-[var(--color-text-main)] focus:outline-none focus:border-[var(--color-primary)]"
                    >
                      <option value="TODAS">Todas las Categorías</option>
                      <option value="Visita médica">Visita médica</option>
                      <option value="Observación general">Observación general</option>
                      <option value="Gasto adicional">Gasto adicional</option>
                      <option value="Visitante">Visitante</option>
                      <option value="Recepción">Recepción</option>
                      <option value="Incidente / Evento Adverso">Incidente / Evento Adverso</option>
                      <option value="Otra">Otra</option>
                    </select>
                  </div>
                </div>

                {/* Rango de Fechas y Talento Humano */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[var(--color-border)]/60 text-xs">
                  <div className="flex flex-wrap items-center gap-3">
                    <div className="flex items-center gap-1.5">
                      <CalendarDays className="w-3.5 h-3.5 text-[var(--color-primary)]" />
                      <span className="font-sans text-[11px] text-[var(--color-text-sec)] font-bold">DESDE:</span>
                      <input
                        type="date"
                        value={fechaDesdeBitacora}
                        onChange={(e) => setFechaDesdeBitacora(e.target.value)}
                        className="px-2 py-1 rounded-lg border border-[var(--color-border)] bg-white text-xs text-[var(--color-primary-dark)] focus:outline-none"
                      />
                    </div>

                    <div className="flex items-center gap-1.5">
                      <span className="font-sans text-[11px] text-[var(--color-text-sec)] font-bold">HASTA:</span>
                      <input
                        type="date"
                        value={fechaHastaBitacora}
                        onChange={(e) => setFechaHastaBitacora(e.target.value)}
                        className="px-2 py-1 rounded-lg border border-[var(--color-border)] bg-white text-xs text-[var(--color-primary-dark)] focus:outline-none"
                      />
                    </div>

                    <div className="flex items-center gap-1.5">
                      <Users className="w-3.5 h-3.5 text-[var(--color-accent)]" />
                      <span className="font-sans text-[11px] text-[var(--color-text-sec)] font-bold">AUTOR:</span>
                      <select
                        value={filtroAutorBitacora}
                        onChange={(e) => setFiltroAutorBitacora(e.target.value)}
                        className="px-2 py-1 rounded-lg border border-[var(--color-border)] bg-white text-xs font-semibold text-[var(--color-text-main)] focus:outline-none max-w-[180px] truncate"
                      >
                        <option value="TODOS">Todos los Autores</option>
                        {autoresBitacoraModal.map((autor, idx) => (
                          <option key={idx} value={autor}>
                            {autor}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {hayFiltrosActivosModal && (
                      <button
                        type="button"
                        onClick={limpiarFiltrosBitacoraModal}
                        className="text-xs text-[var(--color-alert-text)] hover:underline flex items-center gap-1 font-bold cursor-pointer"
                      >
                        <RotateCcw className="w-3 h-3" />
                        <span>Limpiar</span>
                      </button>
                    )}
                    <span className="font-sans text-[11px] text-[var(--color-text-sec)]">
                      {notasFiltradasModal.length} nota(s)
                    </span>
                  </div>
                </div>
              </div>

              {/* Vista 1: Calendario con Semáforo */}
              {modoHistorialBitacora === 'calendario' && (() => {
                const year = mesCalendarioBitacora.getFullYear();
                const month = mesCalendarioBitacora.getMonth();
                const firstDay = new Date(year, month, 1);
                const lastDay = new Date(year, month + 1, 0);
                const startOffset = (firstDay.getDay() + 6) % 7; // Lunes=0 .. Domingo=6
                const daysInMonth = lastDay.getDate();
                const monthLabel = firstDay.toLocaleDateString('es-CO', { month: 'long', year: 'numeric' });

                const notasPorDia = new Map<string, typeof notasFiltradasModal>();
                notasFiltradasModal.forEach((n) => {
                  const key = normalizarFecha(n.fecha);
                  if (!key) return;
                  if (!notasPorDia.has(key)) notasPorDia.set(key, []);
                  notasPorDia.get(key)!.push(n);
                });

                const getSemaforoDia = (entries: typeof notasFiltradasModal) => {
                  if (!entries || entries.length === 0) {
                    return {
                      bg: 'bg-[var(--color-page-bg)] text-[var(--color-text-sec)]',
                      dot: 'bg-[var(--color-border)]'
                    };
                  }
                  const hasAlert = entries.some(
                    (e) =>
                      e.categoria === 'Incidente / Evento Adverso' ||
                      e.categoria === 'Alerta' ||
                      Boolean(extraerDatosIncidente(e))
                  );
                  if (hasAlert) {
                    return {
                      bg: 'bg-[var(--color-alert-bg)] text-[var(--color-alert-text)]',
                      dot: 'bg-[var(--color-alert-text)]'
                    };
                  }
                  const hasPending = entries.some(
                    (e) => e.categoria === 'Gasto adicional' || e.categoria === 'Otra'
                  );
                  if (hasPending) {
                    return {
                      bg: 'bg-[var(--color-pending-bg)] text-[var(--color-pending-text)]',
                      dot: 'bg-[var(--color-pending-text)]'
                    };
                  }
                  const hasSpecial = entries.some(
                    (e) => e.categoria === 'Visita médica' || e.categoria === 'Recepción'
                  );
                  if (hasSpecial) {
                    return {
                      bg: 'bg-[var(--color-special-bg)] text-[var(--color-special-text)]',
                      dot: 'bg-[var(--color-special-text)]'
                    };
                  }
                  return {
                    bg: 'bg-[var(--color-success-bg)] text-[var(--color-success-text)]',
                    dot: 'bg-[var(--color-success-text)]'
                  };
                };

                const cells: (number | null)[] = [
                  ...Array(startOffset).fill(null),
                  ...Array.from({ length: daysInMonth }, (_, i) => i + 1)
                ];
                while (cells.length % 7 !== 0) cells.push(null);

                const entriesSelectedDay = fechaSeleccionadaCalendario
                  ? notasPorDia.get(fechaSeleccionadaCalendario) || []
                  : [];

                return (
                  <div className="space-y-4">
                    {/* Cabecera mes + leyenda semáforo */}
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setMesCalendarioBitacora(new Date(year, month - 1, 1))}
                          className="w-9 h-9 rounded-xl bg-[var(--color-page-bg)] hover:bg-[var(--color-surface-subtle)] text-[var(--color-text-main)] flex items-center justify-center cursor-pointer"
                          aria-label="Mes anterior"
                        >
                          <ChevronLeft className="w-4 h-4" />
                        </button>
                        <span className="text-sm font-bold text-[var(--color-text-main)] capitalize min-w-[140px] text-center">
                          {monthLabel}
                        </span>
                        <button
                          type="button"
                          onClick={() => setMesCalendarioBitacora(new Date(year, month + 1, 1))}
                          className="w-9 h-9 rounded-xl bg-[var(--color-page-bg)] hover:bg-[var(--color-surface-subtle)] text-[var(--color-text-main)] flex items-center justify-center cursor-pointer"
                          aria-label="Mes siguiente"
                        >
                          <ChevronRight className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="flex flex-wrap items-center gap-3 text-[11px] font-semibold text-[var(--color-text-sec)]">
                        <span className="flex items-center gap-1.5">
                          <span className="w-2.5 h-2.5 rounded-full bg-[var(--color-success-text)]" />
                          Observación / Visita
                        </span>
                        <span className="flex items-center gap-1.5">
                          <span className="w-2.5 h-2.5 rounded-full bg-[var(--color-special-text)]" />
                          Médica / Recepción
                        </span>
                        <span className="flex items-center gap-1.5">
                          <span className="w-2.5 h-2.5 rounded-full bg-[var(--color-pending-text)]" />
                          Gasto / Otra
                        </span>
                        <span className="flex items-center gap-1.5">
                          <span className="w-2.5 h-2.5 rounded-full bg-[var(--color-alert-text)]" />
                          Incidente
                        </span>
                      </div>
                    </div>

                    {/* Grilla del mes */}
                    <div className="grid grid-cols-7 gap-1.5 text-center">
                      {['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'].map((d) => (
                        <div key={d} className="py-1.5 text-[11px] font-bold text-[var(--color-text-sec)]">
                          {d}
                        </div>
                      ))}
                      {cells.map((day, idx) => {
                        if (!day) {
                          return <div key={`empty-${idx}`} className="h-14 rounded-xl" />;
                        }
                        const mm = String(month + 1).padStart(2, '0');
                        const dd = String(day).padStart(2, '0');
                        const dateStr = `${year}-${mm}-${dd}`;
                        const dayEntries = notasPorDia.get(dateStr) || [];
                        const sem = getSemaforoDia(dayEntries);
                        const isSelected = fechaSeleccionadaCalendario === dateStr;
                        return (
                          <button
                            key={dateStr}
                            type="button"
                            onClick={() =>
                              setFechaSeleccionadaCalendario(isSelected ? null : dateStr)
                            }
                            className={`h-14 rounded-xl p-1.5 flex flex-col items-center justify-between transition-all cursor-pointer ${
                              sem.bg
                            } ${
                              isSelected
                                ? 'ring-2 ring-[var(--color-primary)]'
                                : 'hover:opacity-90'
                            }`}
                          >
                            <span className="text-xs font-bold">{day}</span>
                            {dayEntries.length > 0 && (
                              <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-md bg-white/70">
                                {dayEntries.length}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>

                    {/* Detalle del día seleccionado */}
                    {fechaSeleccionadaCalendario && (
                      <div className="pt-3 border-t border-[var(--color-border)] space-y-2.5">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-[var(--color-text-main)]">
                            Registros del {fechaSeleccionadaCalendario} ({entriesSelectedDay.length})
                          </span>
                          <button
                            type="button"
                            onClick={() => setFechaSeleccionadaCalendario(null)}
                            className="text-xs font-semibold text-[var(--color-text-sec)] hover:text-[var(--color-text-main)] cursor-pointer"
                          >
                            Cerrar detalle
                          </button>
                        </div>
                        {entriesSelectedDay.length === 0 ? (
                          <p className="text-xs text-[var(--color-text-sec)]">
                            Sin registros en esta fecha.
                          </p>
                        ) : (
                          <div className="divide-y divide-[var(--color-border)]/60 bg-[var(--color-page-bg)] rounded-2xl px-4">
                            {entriesSelectedDay.map((item, idx) => (
                              <div key={item.id || idx} className="py-3 space-y-1">
                                <div className="flex items-center justify-between gap-2">
                                  <span className="text-[11px] font-bold px-2 py-0.5 rounded-lg bg-white text-[var(--color-text-main)]">
                                    {item.categoria || 'Observación general'}
                                  </span>
                                  <span className="text-[11px] text-[var(--color-text-sec)]">
                                    {item.hora} • {item.nombreUsuario || item.nombreEmpleado || 'Administrador'}
                                  </span>
                                </div>
                                <p className="text-xs text-[var(--color-text-main)] leading-relaxed">
                                  {item.contenido}
                                </p>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })()}

              {/* Vista 2: Fila (Lista cronológica) */}
              {modoHistorialBitacora === 'fila' && viewModeBitacora === 'grid' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {notasBitacoraPaginadas.map((item, idx) => {
                    const esRegistroAdmision = item.contenido.includes('[REGISTRO DEL RESIDENTE]');
                    const esCambioEstado = item.contenido.includes('[CAMBIO DE ESTADO]');
                    const datosIncidente = extraerDatosIncidente(item);
                    return (
                      <div
                        key={item.id || idx}
                        className={`p-4 rounded-2xl border transition-all flex flex-col justify-between ${
                          esRegistroAdmision
                            ? 'bg-[#F2F8F5] border-[var(--color-primary)]/40 shadow-xs'
                            : esCambioEstado
                            ? 'bg-[#FEF9F2] border-[var(--color-pending-border)]/80 shadow-xs'
                            : datosIncidente
                            ? 'bg-[#FFF8F7] border-[#F5C2BC] shadow-xs'
                            : 'bg-white border-[var(--color-border)] hover:border-[var(--color-accent)]/50 shadow-2xs'
                        }`}
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2 mb-2">
                            <div className="flex items-center gap-2 flex-wrap">
                              {esRegistroAdmision ? (
                                <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-[var(--color-primary-dark)] text-white border border-transparent flex items-center gap-1 shadow-2xs">
                                                                    <span>Registro Inicial</span>
                                </span>
                              ) : esCambioEstado ? (
                                <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-[var(--color-pending-bg)] text-[var(--color-pending-text)] border border-[var(--color-pending-border)]/70 flex items-center gap-1 shadow-2xs">
                                  <span></span>
                                  <span>Cambio Estado</span>
                                </span>
                              ) : datosIncidente ? (
                                <div className="flex items-center gap-1.5 flex-wrap">
                                  <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-[var(--color-alert-bg)] text-[var(--color-alert-text)] border border-[#F5C2BC] flex items-center gap-1 shadow-2xs">
                                    <ShieldAlert className="w-3 h-3 text-[var(--color-alert-text)] shrink-0" />
                                    <span>Incidente: {datosIncidente.tipo}</span>
                                  </span>
                                  <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-md border ${obtenerClasesSeveridad(datosIncidente.severidad)}`}>
                                    {datosIncidente.severidad}
                                  </span>
                                </div>
                              ) : (
                                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#EAE7DC] text-[var(--color-primary)] border border-[var(--color-border)]">
                                  {item.categoria || 'Rutina'}
                                </span>
                              )}
                              <span className="text-xs text-[var(--color-text-sec)] font-sans flex items-center gap-1">
                                <Calendar className="w-3 h-3 text-[var(--color-primary)]" />
                                <span>{item.fecha}</span>
                                <span>•</span>
                                <Clock className="w-3 h-3 text-[var(--color-primary)]" />
                                <span>{item.hora}</span>
                              </span>
                            </div>
                          </div>

                          <p className="text-xs text-[var(--color-primary-dark)] leading-relaxed whitespace-pre-wrap pl-1">
                            {item.contenido}
                          </p>
                        </div>

                        <div className="mt-3 pt-2 border-t border-[var(--color-border)]/60 text-[11px] text-[var(--color-text-sec)]">
                          Por: <strong className="text-[var(--color-primary-dark)]">{item.nombreUsuario || item.nombreEmpleado || 'Administrador'}</strong>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Visualización 2: Modo Lista Compacta */}
              {modoHistorialBitacora === 'fila' && viewModeBitacora === 'list' && (
                <div className="space-y-2.5">
                  {notasBitacoraPaginadas.map((item, idx) => {
                    const esRegistroAdmision = item.contenido.includes('[REGISTRO DEL RESIDENTE]');
                    const esCambioEstado = item.contenido.includes('[CAMBIO DE ESTADO]');
                    const datosIncidente = extraerDatosIncidente(item);
                    return (
                      <div
                        key={item.id || idx}
                        className={`p-3.5 rounded-xl border transition-all ${
                          esRegistroAdmision
                            ? 'bg-[#F2F8F5] border-[var(--color-primary)]/40 shadow-xs'
                            : esCambioEstado
                            ? 'bg-[#FEF9F2] border-[var(--color-pending-border)]/80 shadow-xs'
                            : datosIncidente
                            ? 'bg-[#FFF8F7] border-[#F5C2BC] shadow-xs'
                            : 'bg-white border-[var(--color-border)] hover:border-[var(--color-accent)]/50 shadow-2xs'
                        }`}
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-1.5">
                          <div className="flex items-center gap-2 flex-wrap">
                            {esRegistroAdmision ? (
                              <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-[var(--color-primary-dark)] text-white border border-transparent flex items-center gap-1 shadow-2xs">
                                                                <span>Registro Inicial</span>
                              </span>
                            ) : esCambioEstado ? (
                              <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-[var(--color-pending-bg)] text-[var(--color-pending-text)] border border-[var(--color-pending-border)]/70 flex items-center gap-1 shadow-2xs">
                                <span></span>
                                <span>Cambio Estado</span>
                              </span>
                            ) : datosIncidente ? (
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-[var(--color-alert-bg)] text-[var(--color-alert-text)] border border-[#F5C2BC] flex items-center gap-1 shadow-2xs">
                                  <ShieldAlert className="w-3 h-3 text-[var(--color-alert-text)] shrink-0" />
                                  <span>Incidente: {datosIncidente.tipo}</span>
                                </span>
                                <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-md border ${obtenerClasesSeveridad(datosIncidente.severidad)}`}>
                                  {datosIncidente.severidad}
                                </span>
                              </div>
                            ) : (
                              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#EAE7DC] text-[var(--color-primary)] border border-[var(--color-border)]">
                                {item.categoria || 'Rutina'}
                              </span>
                            )}
                            <span className="text-xs text-[var(--color-text-sec)] font-sans flex items-center gap-1">
                              <Calendar className="w-3 h-3 text-[var(--color-primary)]" />
                              <span>{item.fecha}</span>
                              <span>•</span>
                              <Clock className="w-3 h-3 text-[var(--color-primary)]" />
                              <span>{item.hora}</span>
                            </span>
                          </div>

                          <span className="text-[11px] text-[var(--color-text-sec)]">
                            Por: <strong className="text-[var(--color-primary-dark)]">{item.nombreUsuario || item.nombreEmpleado || 'Administrador'}</strong>
                          </span>
                        </div>

                        <p className="text-xs text-[var(--color-primary-dark)] leading-relaxed whitespace-pre-wrap pl-1">
                          {item.contenido}
                        </p>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Visualización 3: Modo Tabla de Datos */}
              {modoHistorialBitacora === 'fila' && viewModeBitacora === 'table' && (
                <div className="bg-white rounded-2xl border border-[var(--color-border)] shadow-xs overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="bg-[var(--color-primary-dark)] text-white border-b border-[var(--color-primary)]">
                          <th className="py-2.5 px-3 font-semibold uppercase tracking-wider text-[11px] whitespace-nowrap">
                            Fecha & Hora
                          </th>
                          <th className="py-2.5 px-3 font-semibold uppercase tracking-wider text-[11px] whitespace-nowrap">
                            Categoría
                          </th>
                          <th className="py-2.5 px-3 font-semibold uppercase tracking-wider text-[11px]">
                            Talento Humano / Autor
                          </th>
                          <th className="py-2.5 px-4 font-semibold uppercase tracking-wider text-[11px]">
                            Observación
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[var(--color-border)]/60">
                        {notasBitacoraPaginadas.map((item, idx) => {
                          const esRegistroAdmision = item.contenido.includes('[REGISTRO DEL RESIDENTE]');
                          const esCambioEstado = item.contenido.includes('[CAMBIO DE ESTADO]');
                          const datosIncidente = extraerDatosIncidente(item);
                          return (
                            <tr key={item.id || idx} className="hover:bg-[var(--color-page-bg)]/70 transition-colors">
                              <td className="py-2.5 px-3 font-sans text-[var(--color-text-sec)] whitespace-nowrap">
                                <div>{item.fecha}</div>
                                <div className="text-[10px] text-[var(--color-text-sec)]">{item.hora}</div>
                              </td>
                              <td className="py-2.5 px-3 whitespace-nowrap">
                                {esRegistroAdmision ? (
                                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[var(--color-primary-dark)] text-white">
                                    Admisión
                                  </span>
                                ) : esCambioEstado ? (
                                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[var(--color-pending-bg)] text-[var(--color-pending-text)]">
                                    Cambio
                                  </span>
                                ) : datosIncidente ? (
                                  <div className="flex items-center gap-1.5 flex-wrap">
                                    <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-[var(--color-alert-bg)] text-[var(--color-alert-text)] border border-[#F5C2BC] flex items-center gap-1 shadow-2xs">
                                      <ShieldAlert className="w-3 h-3 text-[var(--color-alert-text)] shrink-0" />
                                      <span>Incidente: {datosIncidente.tipo}</span>
                                    </span>
                                    <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-md border ${obtenerClasesSeveridad(datosIncidente.severidad)}`}>
                                      {datosIncidente.severidad}
                                    </span>
                                  </div>
                                ) : (
                                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#EAE7DC] text-[var(--color-primary)] border border-[var(--color-border)]">
                                    {item.categoria || 'Rutina'}
                                  </span>
                                )}
                              </td>
                              <td className="py-2.5 px-3 font-bold text-[var(--color-primary-dark)] whitespace-nowrap">
                                {item.nombreUsuario || item.nombreEmpleado || 'Administrador'}
                              </td>
                              <td className="py-2.5 px-4 text-[var(--color-primary-dark)] font-serif leading-relaxed max-w-[340px]">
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

              {/* Estado vacío si no hay notas */}
              {modoHistorialBitacora === 'fila' && notasFiltradasModal.length === 0 && (
                <div className="p-8 bg-[var(--color-page-bg)] rounded-2xl text-center text-xs text-[var(--color-text-sec)] border border-[var(--color-border)]">
                  {hayFiltrosActivosModal
                    ? 'No hay anotaciones con los filtros aplicados (fechas, categoría o autor).'
                    : 'No hay anotaciones registradas en la bitácora aún.'}
                </div>
              )}

              {/* Paginador */}
              {modoHistorialBitacora === 'fila' && (
                <PaginadorTabla
                  paginaActual={paginaBitacora}
                  totalPaginas={totalPaginasBitacora}
                  totalItems={notasFiltradasModal.length}
                  itemsPorPagina={itemsPorPaginaBitacora}
                  itemLabel="notas de bitácora"
                  onCambiarPagina={setPaginaBitacora}
                  className="rounded-xl border border-[var(--color-border)]"
                />
              )}
              </div>
            </div>
          )}

          {/* ========================================================================= */}
          {/* PESTAÑA 2: FARMACOTERAPIA & MEDICAMENTOS */}
          {/* ========================================================================= */}
          {tabActiva === 'medicamentos' && (
            <div className="space-y-4 animate-in fade-in duration-150">
              <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-3">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-[var(--color-success-bg)] text-[var(--color-success-text)] flex items-center justify-center">
                    <Pill className="w-4 h-4" />
                  </div>
                  <h4 className="font-serif font-bold text-sm text-[var(--color-text-main)]">
                    Farmacoterapia & Medicamentos Prescritos
                  </h4>
                </div>
                <span className="text-xs text-[var(--color-success-text)] font-sans font-bold bg-[var(--color-success-bg)] px-2.5 py-1 rounded-lg">
                  {selectedResidente.medicamentos?.length || 0} medicamento(s)
                </span>
              </div>

              {selectedResidente.medicamentos && selectedResidente.medicamentos.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {selectedResidente.medicamentos.map((med, idx) => (
                    <div
                      key={med.id || idx}
                      className="p-3.5 bg-[var(--color-page-bg)] rounded-xl border border-[var(--color-border)] flex flex-col justify-between space-y-2 hover:border-[var(--color-success-text)]/50 transition-colors shadow-2xs"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className="text-sm font-bold text-[var(--color-primary-dark)] block">
                            {med.medicamento}
                          </span>
                          <span className="text-xs text-[var(--color-primary-dark)] font-semibold">
                            Cantidad / Dosis: {med.cantidad}
                          </span>
                        </div>
                        <span className="text-[10px] font-sans px-2 py-0.5 rounded-md bg-white border border-[var(--color-border)] text-[var(--color-primary-dark)] font-bold">
                          Rx #{idx + 1}
                        </span>
                      </div>

                      <div className="pt-2 border-t border-[var(--color-border)]/60 text-xs text-[var(--color-text-sec)] space-y-1">
                        <div className="flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 text-[var(--color-primary)]" />
                          <span>Frecuencia: <strong className="text-[var(--color-primary-dark)]">{med.frecuencia}</strong></span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-[var(--color-accent)]" />
                          <span>
                            Hasta:{' '}
                            <strong className="text-[var(--color-primary-dark)]">
                              {med.fechaFin ? med.fechaFin : 'Tratamiento Continuo'}
                            </strong>
                          </span>
                        </div>
                        {med.indicaciones && (
                          <p className="text-[11px] text-[var(--color-text-sec)] italic mt-1 bg-white p-2 rounded-lg border border-[var(--color-border)]">
                            {med.indicaciones}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-8 bg-[var(--color-page-bg)] rounded-2xl text-center text-xs text-[var(--color-text-sec)] border border-[var(--color-border)]">
                  No tiene medicamentos prescritos actualmente.
                </div>
              )}
            </div>
          )}

          {/* ========================================================================= */}
          {/* PESTAÑA 3: FAMILIARES & ACUDIENTES */}
          {/* ========================================================================= */}
          {tabActiva === 'familiares' && (
            <div className="space-y-4 animate-in fade-in duration-150">
              <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-3">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-[var(--color-pending-bg)] text-[var(--color-pending-text)] flex items-center justify-center">
                    <HeartHandshake className="w-4 h-4" />
                  </div>
                  <h4 className="font-serif font-bold text-sm text-[var(--color-text-main)]">
                    Familiares & Acudientes Responsables
                  </h4>
                </div>
                <span className="text-xs text-[var(--color-pending-text)] font-sans font-bold bg-[var(--color-pending-bg)] px-2.5 py-1 rounded-lg">
                  {acudientesActualizados.length} registrado(s)
                </span>
              </div>

              {acudientesActualizados.length > 0 ? (
                <div className="space-y-3">
                  {acudientesActualizados.map((acu) => (
                    <div
                      key={acu.id}
                      className="p-4 bg-[var(--color-page-bg)] rounded-xl border border-[var(--color-border)] flex items-center justify-between gap-4 shadow-2xs hover:border-[var(--color-accent)] transition-colors"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-bold text-[var(--color-primary-dark)]">{acu.nombreCompleto}</span>
                          <span className="text-xs px-2.5 py-0.5 rounded-full bg-[var(--color-accent)]/30 text-[#694819] font-semibold">
                            {acu.parentesco}
                          </span>
                          {acu.esPrincipal && (
                            <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-[var(--color-success-text)] text-white font-bold">
                              Acudiente Principal
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-5 text-xs text-[var(--color-text-sec)] mt-2 flex-wrap">
                          <span className="flex items-center gap-1.5 font-medium">
                            <Phone className="w-4 h-4 text-[var(--color-primary)]" />
                            {acu.telefono}
                          </span>
                          {acu.email && (
                            <span className="flex items-center gap-1.5 font-medium">
                              <Mail className="w-4 h-4 text-[var(--color-primary)]" />
                              {acu.email}
                            </span>
                          )}
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          const fam = familiares.find(
                            (f) =>
                              f.id === acu.id ||
                              (f.email && acu.email && f.email.toLowerCase() === acu.email.toLowerCase()) ||
                              (f.nombreCompleto && f.nombreCompleto === acu.nombreCompleto)
                          );
                          if (fam) {
                            setEditingFamiliar(fam);
                            setIsEditFamiliarOpen(true);
                          }
                        }}
                        className="flex items-center gap-1.5 px-3 py-1.5 bg-[var(--color-pending-bg)] hover:bg-[#fcecd7] text-[var(--color-pending-text)] font-bold rounded-xl text-xs transition-colors cursor-pointer border border-[var(--color-accent)] shrink-0"
                        title="Editar información del familiar"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>Editar</span>
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-8 bg-[var(--color-page-bg)] rounded-2xl text-center text-xs text-[var(--color-text-sec)] border border-[var(--color-border)]">
                  No tiene acudientes registrados. Puedes vincular uno desde la sección de Familiares.
                </div>
              )}
            </div>
          )}

          {/* ========================================================================= */}
          {/* PESTAÑA 4: DOTACIÓN & ENSERES */}
          {/* ========================================================================= */}
          {tabActiva === 'dotacion' && (
            <div className="space-y-4 animate-in fade-in duration-150">
              <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-3 flex-wrap gap-2">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-[var(--color-pending-bg)] text-[var(--color-pending-text)] flex items-center justify-center">
                    <Package className="w-4 h-4" />
                  </div>
                  <h4 className="font-serif font-bold text-sm text-[var(--color-text-main)]">
                    Dotación & Artículos Entregados al Residente
                  </h4>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xs text-[var(--color-text-sec)] font-sans">
                    {dotacionesResidente.length} artículo(s)
                  </span>
                  {dotacionesSolicitadas.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setMostrarModalImprimir(true)}
                      className="min-h-[38px] flex items-center gap-1.5 px-3 py-1.5 bg-[var(--color-primary-dark)] hover:bg-[var(--color-primary)] text-white text-xs font-bold rounded-xl transition-colors cursor-pointer"
                      title="Imprimir solicitud de dotación pendiente en PDF o compartir por WhatsApp/Correo"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      <span>Imprimir Solicitud ({dotacionesSolicitadas.length})</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => abrirSolicitarDotacion(selectedResidente)}
                    className="min-h-[38px] flex items-center justify-center px-3.5 py-1.5 bg-[var(--color-primary-dark)] hover:bg-[var(--color-primary)] text-white text-xs font-bold rounded-xl transition-colors cursor-pointer"
                    title="Ingresar requerimiento o solicitud de dotación para este residente"
                  >
                    <span>Solicitar Dotación</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setMostrarFormAgregarDotacion(!mostrarFormAgregarDotacion)}
                    className="min-h-[38px] flex items-center gap-1 px-3 py-1.5 bg-[var(--color-primary-dark)] hover:bg-[var(--color-primary)] text-white text-xs font-bold rounded-xl transition-colors cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Entregar Artículo</span>
                  </button>
                </div>
              </div>

              {/* Formulario rápido para agregar artículo adicional */}
              {mostrarFormAgregarDotacion && (
                <div className="p-4 bg-[var(--color-page-bg)] rounded-xl border border-[var(--color-border)] space-y-3 animate-in fade-in duration-150">
                  <span className="text-xs font-bold text-[var(--color-primary-dark)] uppercase font-sans block">
                    Registrar Entrega de Artículo Adicional
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                    <div className="sm:col-span-2">
                      <label className="block text-[11px] font-bold text-[var(--color-text-sec)] mb-1">Nombre Artículo</label>
                      <input
                        type="text"
                        placeholder="Ej. Cobija extra, Paquete de toallas"
                        value={nuevoArticuloDotacion.nombre}
                        onChange={(e) => setNuevoArticuloDotacion({ ...nuevoArticuloDotacion, nombre: e.target.value })}
                        className="w-full px-3 py-1.5 rounded-lg border border-[var(--color-border)] bg-white text-xs text-[var(--color-primary-dark)] focus:outline-none focus:border-[var(--color-primary-dark)]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-[var(--color-text-sec)] mb-1">Categoría</label>
                      <select
                        value={nuevoArticuloDotacion.categoria}
                        onChange={(e) => setNuevoArticuloDotacion({ ...nuevoArticuloDotacion, categoria: e.target.value })}
                        className="w-full px-3 py-1.5 rounded-lg border border-[var(--color-border)] bg-white text-xs text-[var(--color-primary-dark)] focus:outline-none focus:border-[var(--color-primary-dark)]"
                      >
                        <option value="Lencería y Ropa de Cama">Lencería</option>
                        <option value="Aseo y Cuidado Personal">Aseo Personal</option>
                        <option value="Menaje">Menaje</option>
                        <option value="Ayudas Técnicas">Ayudas Técnicas</option>
                        <option value="Otro">Otro</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-[var(--color-text-sec)] mb-1">Periodicidad</label>
                      <select
                        value={nuevoArticuloDotacion.frecuenciaMeses ?? ''}
                        onChange={(e) => {
                          const val = e.target.value === '' ? null : parseInt(e.target.value);
                          setNuevoArticuloDotacion({ ...nuevoArticuloDotacion, frecuenciaMeses: val });
                        }}
                        className="w-full px-3 py-1.5 rounded-lg border border-[var(--color-border)] bg-white text-xs text-[var(--color-primary-dark)] focus:outline-none focus:border-[var(--color-primary-dark)]"
                      >
                        <option value="">Única vez</option>
                        <option value="6">6 meses</option>
                        <option value="12">12 meses (1 año)</option>
                        <option value="24">24 meses (2 años)</option>
                      </select>
                    </div>
                  </div>

                  <div className="flex items-center justify-end gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setMostrarFormAgregarDotacion(false)}
                      className="px-3 py-1 text-xs text-[var(--color-text-sec)] font-bold hover:bg-[#EFECE6] rounded-lg cursor-pointer"
                    >
                      Cancelar
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        if (!nuevoArticuloDotacion.nombre.trim()) {
                          alert('Ingrese el nombre del artículo.');
                          return;
                        }
                        await agregarArticuloDotacionResidente(selectedResidente.id, {
                          nombreElemento: nuevoArticuloDotacion.nombre.trim(),
                          categoria: nuevoArticuloDotacion.categoria,
                          cantidad: 1,
                          frecuenciaCambioMeses: nuevoArticuloDotacion.frecuenciaMeses,
                          condicionEntrega: 'Nuevo',
                          notas: 'Entrega física directa al residente'
                        });
                        setNuevoArticuloDotacion({
                          nombre: '',
                          categoria: 'Lencería y Ropa de Cama',
                          cantidad: 1,
                          frecuenciaMeses: 12
                        });
                        setMostrarFormAgregarDotacion(false);
                      }}
                      className="px-4 py-1.5 bg-[var(--color-primary-dark)] hover:bg-[var(--color-primary-dark)] text-white text-xs font-bold rounded-lg cursor-pointer"
                    >
                      Guardar y Entregar
                    </button>
                  </div>
                </div>
              )}

              {/* Modal flotante o diálogo para Registrar Recambio */}
              {itemParaRecambio && (
                <div className="p-4 bg-[var(--color-pending-bg)] rounded-xl border-2 border-[var(--color-accent)] space-y-3 animate-in fade-in duration-150">
                  <div className="flex items-center justify-between pb-2 border-b border-[var(--color-accent)]/40">
                    <span className="text-xs font-bold text-[var(--color-pending-text)] uppercase font-sans flex items-center gap-1.5">
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>Registrar Recambio: {itemParaRecambio.nombreElemento}</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => setItemParaRecambio(null)}
                      className="text-xs text-[var(--color-pending-text)] hover:text-[var(--color-primary-dark)] font-bold cursor-pointer"
                    >
                      Cerrar
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div>
                      <label className="block text-[11px] font-bold text-[var(--color-text-sec)] mb-1">Motivo de Renovación</label>
                      <input
                        type="text"
                        value={motivoRecambio}
                        onChange={(e) => setMotivoRecambio(e.target.value)}
                        placeholder="Ej. Cumplimiento de ciclo anual (12 meses)"
                        className="w-full px-3 py-1.5 rounded-lg border border-[var(--color-border)] bg-white text-xs focus:outline-none focus:border-[var(--color-primary-dark)]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-[var(--color-text-sec)] mb-1">Condición del Nuevo Artículo</label>
                      <select
                        value={condicionNuevo}
                        onChange={(e) => setCondicionNuevo(e.target.value)}
                        className="w-full px-3 py-1.5 rounded-lg border border-[var(--color-border)] bg-white text-xs focus:outline-none focus:border-[var(--color-primary-dark)]"
                      >
                        <option value="Nuevo de paquete">Nuevo de paquete</option>
                        <option value="Excelente estado (Lavandería)">Excelente estado (Lavandería)</option>
                        <option value="Reemplazo por donación">Reemplazo por donación</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-[var(--color-text-sec)] mb-1">Observaciones</label>
                    <input
                      type="text"
                      value={observacionesRecambio}
                      onChange={(e) => setObservacionesRecambio(e.target.value)}
                      placeholder="Ej. Se retira juego de sábanas anterior deteriorado y se entrega juego nuevo color beige."
                      className="w-full px-3 py-1.5 rounded-lg border border-[var(--color-border)] bg-white text-xs focus:outline-none focus:border-[var(--color-primary-dark)]"
                    />
                  </div>

                  <div className="flex items-center justify-between pt-2">
                    <span className="text-[11px] text-[var(--color-text-sec)]">
                      Próximo recambio calculado en: <strong>{itemParaRecambio.frecuenciaCambioMeses || 12} meses</strong>
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setItemParaRecambio(null)}
                        className="px-3 py-1 text-xs text-[var(--color-text-sec)] font-bold hover:bg-[#fcecd7] rounded-lg cursor-pointer"
                      >
                        Cancelar
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await registrarRecambioDotacion(itemParaRecambio.id, {
                            motivo: motivoRecambio,
                            condicionNuevo,
                            observaciones: observacionesRecambio
                          });
                          setItemParaRecambio(null);
                          setMotivoRecambio('Cumplimiento de ciclo de recambio programado');
                          setObservacionesRecambio('');
                        }}
                        className="px-4 py-1.5 bg-[var(--color-accent-strong)] hover:bg-[var(--color-accent-strong)] text-white text-xs font-bold rounded-lg cursor-pointer"
                      >
                        Confirmar y Renovar Ciclo
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Listado de Artículos con Semáforo de Recambio */}
              {dotacionesResidente.length > 0 ? (
                <div className="space-y-3">
                  {dotacionesResidente.map((dot) => {
                    const dias = dot.diasParaCambio;
                    const semaforo = dot.semaforoCambio;

                    return (
                      <div
                        key={dot.id}
                        className="p-3.5 bg-[var(--color-page-bg)] rounded-xl border border-[var(--color-border)] space-y-2.5 shadow-2xs"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="text-sm font-bold text-[var(--color-primary-dark)]">
                                {dot.nombreElemento}
                              </span>
                              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[var(--color-accent)]/30 text-[#694819]">
                                {dot.categoria}
                              </span>
                              <span className="text-[11px] font-sans px-2 py-0.5 rounded-md bg-white border border-[var(--color-border)] text-[var(--color-primary-dark)] font-bold">
                                {dot.cantidad} unidad(es)
                              </span>
                              {dot.estadoElemento === 'Solicitado' && (
                                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[var(--color-special-bg)] text-[var(--color-special-text)] border border-[var(--color-primary)]/30">
                                  SOLICITADO
                                </span>
                              )}
                            </div>

                            {dot.estadoElemento === 'Solicitado' ? (
                              <div className="text-xs text-[var(--color-text-sec)] mt-1.5 space-y-1">
                                <div className="flex items-center gap-3 flex-wrap">
                                  {dot.fechaSolicitud && (
                                    <span>
                                      Fecha Solicitud: <strong className="text-[var(--color-primary-dark)]">{dot.fechaSolicitud}</strong>
                                    </span>
                                  )}
                                  {dot.fechaRequerida && (
                                    <span>
                                      Requerido para: <strong className="text-[var(--color-primary-dark)]">{dot.fechaRequerida}</strong>
                                    </span>
                                  )}
                                  {dot.condicionEntrega && (
                                    <span className="font-semibold text-[var(--color-pending-text)]">
                                      {dot.condicionEntrega}
                                    </span>
                                  )}
                                </div>
                                {dot.notas && (
                                  <p className="text-[11px] text-[var(--color-text-sec)] italic">
                                    {dot.notas}
                                  </p>
                                )}
                              </div>
                            ) : (
                              <div className="flex items-center gap-4 text-xs text-[var(--color-text-sec)] mt-1.5 flex-wrap">
                                <span>
                                  Entrega inicial: <strong className="text-[var(--color-primary-dark)]">{dot.fechaEntrega}</strong>
                                </span>
                                {dot.frecuenciaCambioMeses ? (
                                  <span>
                                    Ciclo de reposición: <strong className="text-[var(--color-primary-dark)]">{dot.frecuenciaCambioMeses} meses</strong>
                                  </span>
                                ) : (
                                  <span>Entrega única</span>
                                )}
                                {dot.fechaUltimoCambio && dot.fechaUltimoCambio !== dot.fechaEntrega && (
                                  <span>
                                    Último recambio: <strong className="text-[var(--color-primary-dark)]">{dot.fechaUltimoCambio}</strong>
                                  </span>
                                )}
                              </div>
                            )}
                          </div>

                          {/* Semáforo de Estado de Recambio o Estado Solicitado */}
                          <div className="flex flex-col items-end gap-1.5 shrink-0">
                            {dot.estadoElemento === 'Solicitado' ? (
                              <>
                                <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full bg-[var(--color-special-bg)] text-[var(--color-special-text)] border border-[var(--color-primary)]/30">
                                  <Clock className="w-3 h-3 text-[var(--color-special-text)]" />
                                  <span>Pendiente Recibir</span>
                                </span>
                                <button
                                  type="button"
                                  onClick={() => entregarDotacionSolicitada(dot.id)}
                                  className="flex items-center gap-1 text-[11px] font-bold px-3 py-1.5 rounded-lg bg-[var(--color-primary-dark)] hover:bg-[var(--color-primary-dark)] text-white transition-all cursor-pointer shadow-2xs"
                                  title="Confirmar recepción física y entrega al residente"
                                >
                                  <CheckCircle2 className="w-3.5 h-3.5 text-[var(--color-accent)]" />
                                  <span>Marcar Entregado</span>
                                </button>
                              </>
                            ) : (
                              <>
                                {semaforo === 'VENCIDO' && (
                                  <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full bg-[var(--color-alert-bg)] text-[var(--color-alert-text)] border border-[var(--color-alert-text)]/30">
                                    <span className="w-2 h-2 rounded-full bg-[var(--color-alert-text)] animate-pulse" />
                                    <span>Vencido ({Math.abs(dias || 0)} días)</span>
                                  </span>
                                )}

                                {semaforo === 'PROXIMO' && (
                                  <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full bg-[var(--color-pending-bg)] text-[var(--color-pending-text)] border border-[var(--color-pending-border)]">
                                    <span className="w-2 h-2 rounded-full bg-[var(--color-accent-strong)]" />
                                    <span>Próximo recambio ({dias} días)</span>
                                  </span>
                                )}

                                {semaforo === 'VIGENTE' && (
                                  <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full bg-[var(--color-success-bg)] text-[var(--color-success-text)] border border-[var(--color-success-text)]/30">
                                    <span className="w-2 h-2 rounded-full bg-[var(--color-success-text)]" />
                                    <span>Vigente ({dias} días)</span>
                                  </span>
                                )}

                                {semaforo === 'SIN_VENCIMIENTO' && (
                                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full bg-[var(--color-surface-subtle)] text-[var(--color-text-main)]">
                                    Sin vencimiento
                                  </span>
                                )}

                                {/* Botón para registrar recambio */}
                                {dot.frecuenciaCambioMeses && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setItemParaRecambio(dot);
                                      setMotivoRecambio(
                                        semaforo === 'VENCIDO'
                                          ? 'Renovación por vencimiento de ciclo'
                                          : 'Recambio periódico programado'
                                      );
                                    }}
                                    className="flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-lg bg-white border border-[var(--color-border)] hover:border-[var(--color-primary-dark)] text-[var(--color-primary-dark)] hover:bg-[var(--color-primary-dark)] hover:text-white transition-all cursor-pointer shadow-2xs"
                                    title="Registrar nuevo recambio físico y resetear ciclo"
                                  >
                                    <RotateCcw className="w-3 h-3 text-[var(--color-accent)]" />
                                    <span>Registrar Recambio</span>
                                  </button>
                                )}
                              </>
                            )}
                          </div>
                        </div>

                        {/* Historial de recambios previos si existen */}
                        {dot.historial && dot.historial.length > 0 && (
                          <div className="pt-2 border-t border-[var(--color-border)]/60 text-[11px] text-[var(--color-text-sec)]">
                            <span className="font-bold text-[var(--color-primary-dark)] block mb-1">
                              Historial de Recambios ({dot.historial.length}):
                            </span>
                            <div className="space-y-1 pl-2 border-l-2 border-[var(--color-accent)]">
                              {dot.historial.map((h, i) => (
                                <div key={i} className="flex items-center justify-between">
                                  <span>
                                    <strong>{h.fechaCambio}</strong>: {h.motivo} ({h.condicionNuevo})
                                  </span>
                                  <span className="text-[10px] text-[var(--color-text-sec)]">{h.usuarioRegistra}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="p-8 bg-[var(--color-page-bg)] rounded-2xl text-center text-xs text-[var(--color-text-sec)] border border-[var(--color-border)]">
                  No tiene elementos de dotación asignados todavía. Utilice el botón "Entregar Artículo" para asignarle sábanas, cobijas o toallas.
                </div>
              )}
            </div>
          )}

          {/* ========================================================================= */}
          {/* PESTAÑA 5: DOCUMENTOS ADJUNTOS */}
          {/* ========================================================================= */}
          {tabActiva === 'documentos' && (
            <div className="space-y-4 animate-in fade-in duration-150">
              <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-3">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-[var(--color-special-bg)] text-[var(--color-special-text)] flex items-center justify-center">
                    <Paperclip className="w-4 h-4" />
                  </div>
                  <h4 className="font-serif font-bold text-sm text-[var(--color-text-main)]">
                    Documentos & Archivos Adjuntos
                  </h4>
                </div>
                <span className="text-xs text-[var(--color-special-text)] font-sans font-bold bg-[var(--color-special-bg)] px-2.5 py-1 rounded-lg">
                  {selectedResidente.archivosAdjuntos?.length || 0} archivo(s)
                </span>
              </div>

              {selectedResidente.archivosAdjuntos && selectedResidente.archivosAdjuntos.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {selectedResidente.archivosAdjuntos.map((arch, idx) => {
                    // Resolver la ruta oficial en la jerarquía: Samanya / {Sede} / Residentes / {id}_{identificacion} / Documentos / {nombre}
                    const sedeNombre = activeSede?.nombre || 'Sede Central Bogotá';
                    const docIdentificacion = selectedResidente.identificacion || 'SIN_DOC';
                    const sujetoFolder = `${selectedResidente.id || idx + 1}_${docIdentificacion}`;
                    const nombreFichero = arch.nombreAlmacenado || arch.nombreArchivo;

                    const rutaOficialCalculada = `Samanya/${sedeNombre}/Residentes/${sujetoFolder}/Documentos/${nombreFichero}`;
                    const rutaOficial = arch.rutaRelativa || rutaOficialCalculada;

                    // URL prioritaria: abrir directamente en Google Drive, con fallback a URL web o ruta oficial
                    let openUrl = arch.driveUrl || (arch.url && arch.url.includes('drive.google.com') ? arch.url : undefined);
                    if (!openUrl) {
                      if (arch.url && (arch.url.startsWith('http://') || arch.url.startsWith('https://'))) {
                        openUrl = arch.url;
                      } else {
                        openUrl = `/${encodeURI(rutaOficial.replace(/^\//, ''))}`;
                      }
                    }

                    return (
                      <div
                        key={arch.id || idx}
                        className="p-3.5 bg-[var(--color-page-bg)] rounded-xl border border-[var(--color-border)] flex items-center justify-between gap-3 shadow-2xs hover:border-[var(--color-primary)]/50 transition-colors"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="w-8 h-8 rounded-lg bg-white border border-[var(--color-border)] flex items-center justify-center shrink-0">
                            <FileText className="w-4 h-4 text-[var(--color-primary)]" />
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="text-xs font-bold text-[var(--color-primary-dark)] truncate block max-w-[170px]" title={arch.nombreArchivo}>
                                {arch.nombreArchivo}
                              </span>
                            </div>
                            <div className="flex items-center gap-1.5 mt-0.5">
                              <span className="text-[10px] font-bold px-2 py-0.2 rounded-full bg-[var(--color-primary)]/10 text-[var(--color-primary)] border border-[var(--color-primary)]/20">
                                {arch.claseArchivo}
                              </span>
                              {arch.tamanoBytes && (
                                <span className="text-[10px] text-[var(--color-text-sec)]">
                                  {(arch.tamanoBytes / 1024).toFixed(1)} KB
                                </span>
                              )}
                            </div>
                            {arch.descripcion && (
                              <p className="text-[11px] text-[var(--color-text-sec)] truncate mt-0.5">
                                {arch.descripcion}
                              </p>
                            )}
                            {/* Ruta oficial del archivo en el sistema */}
                            <div className="mt-1 flex items-center gap-1 text-[10px] font-sans text-[var(--color-primary)] bg-[#EAE7DC]/70 px-2 py-0.5 rounded border border-[var(--color-border)] truncate max-w-[280px]" title={rutaOficial}>
                              <span className="shrink-0"></span>
                              <span className="truncate">{rutaOficial}</span>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <a
                            href={openUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="p-1.5 bg-white hover:bg-[var(--color-surface-subtle)] border border-[var(--color-border)] rounded-lg text-[var(--color-primary)] transition-colors flex items-center gap-1 text-[11px] font-bold shadow-2xs"
                            title="Abrir en Google Drive"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                            <span>Abrir</span>
                          </a>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="p-8 bg-[var(--color-page-bg)] rounded-2xl text-center text-xs text-[var(--color-text-sec)] border border-[var(--color-border)]">
                  No se adjuntaron documentos durante la admisión del residente.
                </div>
              )}
            </div>
          )}

          {/* ========================================================================= */}
          {/* PESTAÑA 7: INVENTARIO & INSUMOS EN CUSTODIA (Condicional a sede) */}
          {/* ========================================================================= */}
          {activeSede?.manejaInventario !== false && tabActiva === 'inventario' && (
            <ResidentInventoryTabContent
              resident={resident}
              activeSede={activeSede}
              familiares={familiares}
              movimientosInventario={movimientosInventario}
              articulosCatalogo={articulosCatalogo}
              bodegasSede={bodegasSede}
              registrarMovimientoStock={registrarMovimientoStock}
            />
          )}
        </div>
      </div>

      {/* Modal para Imprimir Solicitud de Dotación */}
      <ImprimirSolicitudDotacionModal
        isOpen={mostrarModalImprimir}
        onClose={() => setMostrarModalImprimir(false)}
        residente={selectedResidente}
        articulos={dotacionesSolicitadas}
        activeSede={activeSede}
      />
    </div>
  );
};
