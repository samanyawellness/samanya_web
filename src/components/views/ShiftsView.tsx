import { fechaBogota } from '../../utils/fechas';
import { usePersistedViewState } from '../../hooks/usePersistedViewState';
import React, { useState, useMemo } from 'react';
import { useAdmin } from '../../context/AdminContext';
import {
  CalendarDays,
  LayoutGrid,
  Clock,
  Users,
  AlertTriangle,
  UserPlus,
  CheckCircle2,
  CalendarPlus,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Filter,
  Search,
  X,
  Trash2,
  Calendar as CalendarIcon,
  ShieldAlert,
  Sparkles,
  Building,
  ListTodo
} from 'lucide-react';
import { resolverAvatarUrl, DEFAULT_AVATAR } from '../../utils/avatarUtils';
import { TurnoAsignado } from '../../types';
import { HORARIOS_TURNO } from '../../data/catalogos';
import { DetalleTurnoModal } from '../modals/DetalleTurnoModal';

const NOMBRES_MESES = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
];

const DIAS_SEMANA_HEADERS = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];

export const ShiftsView: React.FC = () => {
  const {
    turnos,
    trabajadores,
    asignarTrabajadorATurno,
    desasignarTrabajadorDeTurno,
    activeSede,
    setIsProgramarTurnosOpen,
    setTurnoModalFechaInicial,
    showAlert
  } = useAdmin();

  // Modo de visualización principal: 'calendario' o 'cuadrantes'
  const [modoVista, setModoVista] = usePersistedViewState<'calendario' | 'cuadrantes'>('turnos.modoVista', 'calendario');

  // Sub-vista dentro del Calendario: 'mes' | 'dia' | 'agenda'
  const [subVistaCalendario, setSubVistaCalendario] = usePersistedViewState<'mes' | 'dia' | 'agenda'>('turnos.subVistaCalendario', 'mes');

  // Fecha seleccionada para la sub-vista Día
  const [fechaDiaVista, setFechaDiaVista] = useState<string>(() => {
    return fechaBogota();
  });

  // Datos para el hover popover de turno en el calendario
  const [hoveredTurnoData, setHoveredTurnoData] = useState<{
    turno: TurnoAsignado;
    top: number;
    left: number;
  } | null>(null);

  // Control del mes en el calendario
  const hoy = new Date();
  const [currentYear, setCurrentYear] = usePersistedViewState<number>('turnos.currentYear', hoy.getFullYear());
  const [currentMonth, setCurrentMonth] = usePersistedViewState<number>('turnos.currentMonth', hoy.getMonth());

  // Filtros del calendario
  const [filtroTipoTurno, setFiltroTipoTurno] = usePersistedViewState<string>('turnos.filtroTipoTurno', 'TODOS');
  const [filtroTrabajadorId, setFiltroTrabajadorId] = usePersistedViewState<number>('turnos.filtroTrabajadorId', 0);
  const [filtroFechaTurnos, setFiltroFechaTurnos] = usePersistedViewState<string>('turnos.filtroFechaTurnos', '');

  // Inspección de un día específico
  const [diaSeleccionadoStr, setDiaSeleccionadoStr] = useState<string | null>(null);

  // Asignación rápida en vista cuadrantes o día
  const [selectedTurnoId, setSelectedTurnoId] = useState<number | null>(null);
  const [idTurnoDetalle, setIdTurnoDetalle] = useState<number | null>(null);
  const turnoDetalle = turnos.find((t) => t.id === idTurnoDetalle);
  const [selectedWorkerId, setSelectedWorkerId] = useState<number>(0);

  // Turnos pertenecientes a la sede activa
  const sedeTurnos = useMemo(() => {
    return turnos.filter((t) => t.idCentro === activeSede.id);
  }, [turnos, activeSede.id]);

  // Turnos filtrados
  const turnosFiltrados = useMemo(() => {
    return sedeTurnos.filter((t) => {
      const matchFecha = !filtroFechaTurnos || t.fecha === filtroFechaTurnos;
      const matchTipo = filtroTipoTurno === 'TODOS' || t.tipo === filtroTipoTurno;
      const matchTrabajador =
        filtroTrabajadorId === 0 ||
        t.trabajadoresAsignados.some((w) => w.idTrabajador === filtroTrabajadorId);

      return matchFecha && matchTipo && matchTrabajador;
    });
  }, [sedeTurnos, filtroFechaTurnos, filtroTipoTurno, filtroTrabajadorId]);

  const formatFechaFiltroLabel = (dateStr: string) => {
    if (!dateStr) return 'Todas las fechas';
    const [y, m, d] = dateStr.split('-').map(Number);
    if (!y || !m || !d) return dateStr;
    const dateObj = new Date(y, m - 1, d);
    const hoyDate = new Date();
    const toYMD = (dt: Date) =>
      `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
    const ayerDate = new Date(hoyDate);
    ayerDate.setDate(hoyDate.getDate() - 1);
    const mananaDate = new Date(hoyDate);
    mananaDate.setDate(hoyDate.getDate() + 1);

    let prefix = '';
    if (dateStr === toYMD(hoyDate)) prefix = 'Hoy · ';
    else if (dateStr === toYMD(ayerDate)) prefix = 'Ayer · ';
    else if (dateStr === toYMD(mananaDate)) prefix = 'Mañana · ';

    const dayName = dateObj.toLocaleDateString('es-CO', { weekday: 'long' });
    const monthName = dateObj.toLocaleDateString('es-CO', { month: 'long' });
    const capDay = dayName.charAt(0).toUpperCase() + dayName.slice(1);
    return `${prefix}${capDay}, ${d} de ${monthName}`;
  };

  // Mapa de turnos por fecha YYYY-MM-DD
  const turnosPorFecha = useMemo(() => {
    const map: Record<string, TurnoAsignado[]> = {};
    for (const t of turnosFiltrados) {
      if (!map[t.fecha]) {
        map[t.fecha] = [];
      }
      map[t.fecha].push(t);
    }
    return map;
  }, [turnosFiltrados]);

  // Navegación de meses
  const handlePrevMonth = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear((y) => y - 1);
    } else {
      setCurrentMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear((y) => y + 1);
    } else {
      setCurrentMonth((m) => m + 1);
    }
  };

  const handleGoToToday = () => {
    const now = new Date();
    setCurrentYear(now.getFullYear());
    setCurrentMonth(now.getMonth());
  };

  // Fechas ordenadas para la vista Agenda
  const fechasConTurnosAgenda = useMemo(() => {
    return Object.keys(turnosPorFecha).sort();
  }, [turnosPorFecha]);

  // Navegación de la sub-vista Día
  const handlePrevDay = () => {
    const [y, m, d] = fechaDiaVista.split('-').map(Number);
    const date = new Date(y, m - 1, d);
    date.setDate(date.getDate() - 1);
    const yStr = date.getFullYear();
    const mStr = String(date.getMonth() + 1).padStart(2, '0');
    const dStr = String(date.getDate()).padStart(2, '0');
    setFechaDiaVista(`${yStr}-${mStr}-${dStr}`);
  };

  const handleNextDay = () => {
    const [y, m, d] = fechaDiaVista.split('-').map(Number);
    const date = new Date(y, m - 1, d);
    date.setDate(date.getDate() + 1);
    const yStr = date.getFullYear();
    const mStr = String(date.getMonth() + 1).padStart(2, '0');
    const dStr = String(date.getDate()).padStart(2, '0');
    setFechaDiaVista(`${yStr}-${mStr}-${dStr}`);
  };

  const handleGoToTodayDay = () => {
    setFechaDiaVista(fechaBogota());
  };

  // Formateo de fecha en español (ej: "Lunes, 22 de Septiembre de 2026")
  const formatearFechaLarga = (fechaStr: string) => {
    if (!fechaStr) return '';
    const partes = fechaStr.split('-');
    if (partes.length !== 3) return fechaStr;
    const d = new Date(Number(partes[0]), Number(partes[1]) - 1, Number(partes[2]));
    return d.toLocaleDateString('es-CO', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  };

  // Control del hover popover para ver personas asignadas
  const handleTurnoMouseEnter = (e: React.MouseEvent, turno: TurnoAsignado) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const popoverWidth = 330;
    const popoverEstimatedHeight = 240;

    let left = rect.left;
    let top = rect.bottom + 8;

    if (left + popoverWidth > window.innerWidth - 16) {
      left = window.innerWidth - popoverWidth - 16;
    }
    if (top + popoverEstimatedHeight > window.innerHeight - 16) {
      top = Math.max(16, rect.top - popoverEstimatedHeight - 8);
    }

    setHoveredTurnoData({
      turno,
      top,
      left
    });
  };

  const handleTurnoMouseLeave = () => {
    setHoveredTurnoData(null);
  };

  // Construcción de la matriz de días para el calendario
  const calendarDays = useMemo(() => {
    const primerDiaMes = new Date(currentYear, currentMonth, 1);
    const ultimoDiaMes = new Date(currentYear, currentMonth + 1, 0);

    // En JS: 0 = Domingo, 1 = Lunes, ..., 6 = Sábado
    // Queremos que la semana inicie en Lunes (0 en nuestra matriz)
    let diaInicioSemana = primerDiaMes.getDay() - 1;
    if (diaInicioSemana === -1) diaInicioSemana = 6; // Domingo pasa a ser 6

    const totalDiasMes = ultimoDiaMes.getDate();

    // Días del mes anterior para rellenar
    const mesAnteriorUltimoDia = new Date(currentYear, currentMonth, 0).getDate();
    const days: Array<{
      dateStr: string;
      dayNumber: number;
      isCurrentMonth: boolean;
      isToday: boolean;
    }> = [];

    // Días previos
    for (let i = diaInicioSemana - 1; i >= 0; i--) {
      const d = mesAnteriorUltimoDia - i;
      const prevMonth = currentMonth === 0 ? 11 : currentMonth - 1;
      const prevYear = currentMonth === 0 ? currentYear - 1 : currentYear;
      const mStr = String(prevMonth + 1).padStart(2, '0');
      const dStr = String(d).padStart(2, '0');
      const dateStr = `${prevYear}-${mStr}-${dStr}`;

      days.push({
        dateStr,
        dayNumber: d,
        isCurrentMonth: false,
        isToday: false
      });
    }

    // Días del mes actual
    const todayStr = fechaBogota();
    for (let d = 1; d <= totalDiasMes; d++) {
      const mStr = String(currentMonth + 1).padStart(2, '0');
      const dStr = String(d).padStart(2, '0');
      const dateStr = `${currentYear}-${mStr}-${dStr}`;

      days.push({
        dateStr,
        dayNumber: d,
        isCurrentMonth: true,
        isToday: dateStr === todayStr
      });
    }

    // Días siguientes para completar múltiplos de 7 (hasta 35 o 42 celdas)
    const remaining = (7 - (days.length % 7)) % 7;
    for (let d = 1; d <= remaining; d++) {
      const nextMonth = currentMonth === 11 ? 0 : currentMonth + 1;
      const nextYear = currentMonth === 11 ? currentYear + 1 : currentYear;
      const mStr = String(nextMonth + 1).padStart(2, '0');
      const dStr = String(d).padStart(2, '0');
      const dateStr = `${nextYear}-${mStr}-${dStr}`;

      days.push({
        dateStr,
        dayNumber: d,
        isCurrentMonth: false,
        isToday: false
      });
    }

    return days;
  }, [currentYear, currentMonth]);

  // Manejo de asignación rápida en vista cuadrantes o modal
  const handleAsignar = async (turnoId: number) => {
    if (!selectedWorkerId) {
      showAlert('Seleccione un colaborador para asignar.', 'Revise los datos', 'warning');
      return;
    }
    await asignarTrabajadorATurno(turnoId, selectedWorkerId);
    setSelectedTurnoId(null);
    setSelectedWorkerId(0);
  };

  // Abrir modal con fecha preseleccionada
  const handleProgramarEnFecha = (fecha: string) => {
    setTurnoModalFechaInicial(fecha);
    setIsProgramarTurnosOpen(true);
  };

  // Todos los turnos se ven igual; el punto de color avisa si falta personal
  const getBadgeStyle = (_tipo: TurnoAsignado['tipo']) =>
    'bg-[var(--color-surface-hover)] text-[var(--color-text-main)] border-transparent';

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Header Principal */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h2 className="font-serif text-2xl font-bold text-[var(--color-text-main)]">
          Turnos
        </h2>

        <button
          type="button"
          onClick={() => {
            setTurnoModalFechaInicial(undefined);
            setIsProgramarTurnosOpen(true);
          }}
          className="min-h-[44px] flex items-center gap-2 px-4 py-2 bg-[var(--color-primary-dark)] hover:bg-[var(--color-primary)] text-white font-bold rounded-xl text-xs transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <CalendarPlus className="w-4 h-4" />
          <span>Programar Turnos</span>
        </button>
      </div>

      {/* Barra de Filtros */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-4 bg-white rounded-2xl border border-[var(--color-border)]">
        <div className="flex flex-wrap items-center gap-3">
          {/* 1. Filtro de Fecha (estilo móvil) */}
          <div className="flex items-center gap-1.5">
            <div className="relative min-w-[210px]">
              <div className="w-full min-h-[40px] inline-flex items-center justify-between gap-2 text-xs font-bold text-[var(--color-text-main)] bg-[var(--color-page-bg)] hover:bg-white px-3.5 py-2 rounded-xl border border-[var(--color-border)] transition-all pointer-events-none">
                <span className="truncate">{formatFechaFiltroLabel(filtroFechaTurnos)}</span>
                <ChevronDown className="w-4 h-4 shrink-0" />
              </div>
              <input
                type="date"
                value={filtroFechaTurnos}
                onChange={(e) => setFiltroFechaTurnos(e.target.value)}
                onClick={(e) => {
                  try {
                    (e.target as any).showPicker?.();
                  } catch {}
                }}
                aria-label="Seleccionar fecha de turnos"
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
              />
            </div>
            {filtroFechaTurnos && (
              <button
                type="button"
                onClick={() => setFiltroFechaTurnos('')}
                title="Mostrar todas las fechas"
                className="w-9 h-9 rounded-xl bg-[var(--color-page-bg)] hover:bg-[var(--color-surface-subtle)] text-[var(--color-text-sec)] flex items-center justify-center cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* 2. Filtro por Tipo */}
          <select
            value={filtroTipoTurno}
            onChange={(e) => setFiltroTipoTurno(e.target.value)}
            className="min-h-[40px] px-3 py-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-page-bg)] text-xs font-semibold text-[var(--color-text-main)] focus:outline-none focus:border-[var(--color-primary)]"
          >
            <option value="TODOS">Todos los Tipos de Turno</option>
            <option value="Mañana">Mañana ({HORARIOS_TURNO.Mañana})</option>
            <option value="Tarde">Tarde ({HORARIOS_TURNO.Tarde})</option>
            <option value="Noche">Noche ({HORARIOS_TURNO.Noche})</option>
            <option value="24 Horas">24 Horas / Guardia</option>
          </select>

          {/* 3. Filtro por Colaborador */}
          <select
            value={filtroTrabajadorId}
            onChange={(e) => setFiltroTrabajadorId(Number(e.target.value))}
            className="min-h-[40px] px-3 py-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-page-bg)] text-xs font-semibold text-[var(--color-text-main)] focus:outline-none focus:border-[var(--color-primary)] max-w-xs truncate"
          >
            <option value={0}>Todos los Colaboradores</option>
            {trabajadores
              .filter((t) => t.estado === 'Activo')
              .map((t) => (
                <option key={t.id} value={t.id}>
                  {t.nombreCompleto} ({t.cargo})
                </option>
              ))}
          </select>
        </div>

        <div className="text-xs text-[var(--color-text-sec)] font-sans">
          Mostrando <strong>{turnosFiltrados.length}</strong> turno(s) programado(s)
        </div>
      </div>

      {/* Barra de Selectores de Vista justo arriba de lo que se muestra */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-3 bg-[var(--color-card-bg)] rounded-2xl border border-[var(--color-border)]">
        <div className="flex flex-wrap items-center gap-2">
          {/* Selector principal a la izquierda: Calendario / Tarjetas (sin íconos) */}
          <div className="flex items-center bg-[#ECECEC] p-1 rounded-2xl border border-[var(--color-border)] gap-1">
            <button
              type="button"
              onClick={() => setModoVista('calendario')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                modoVista === 'calendario'
                  ? 'bg-[var(--color-card-bg)] text-[var(--color-text-main)] shadow-xs'
                  : 'text-[var(--color-text-sec)] hover:text-[var(--color-text-main)]'
              }`}
            >
              Calendario
            </button>
            <button
              type="button"
              onClick={() => setModoVista('cuadrantes')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                modoVista === 'cuadrantes'
                  ? 'bg-[var(--color-card-bg)] text-[var(--color-text-main)] shadow-xs'
                  : 'text-[var(--color-text-sec)] hover:text-[var(--color-text-main)]'
              }`}
            >
              Tarjetas ({sedeTurnos.length})
            </button>
          </div>

          {modoVista === 'calendario' && (
            <div className="flex items-center bg-[#ECECEC] p-1 rounded-2xl border border-[var(--color-border)] gap-1">
              <button
                type="button"
                onClick={() => setSubVistaCalendario('mes')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  subVistaCalendario === 'mes'
                    ? 'bg-[var(--color-card-bg)] text-[var(--color-text-main)] shadow-xs'
                    : 'text-[var(--color-text-sec)] hover:text-[var(--color-text-main)]'
                }`}
              >
                Mes
              </button>
              <button
                type="button"
                onClick={() => setSubVistaCalendario('dia')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  subVistaCalendario === 'dia'
                    ? 'bg-[var(--color-card-bg)] text-[var(--color-text-main)] shadow-xs'
                    : 'text-[var(--color-text-sec)] hover:text-[var(--color-text-main)]'
                }`}
              >
                Día
              </button>
              <button
                type="button"
                onClick={() => setSubVistaCalendario('agenda')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  subVistaCalendario === 'agenda'
                    ? 'bg-[var(--color-card-bg)] text-[var(--color-text-main)] shadow-xs'
                    : 'text-[var(--color-text-sec)] hover:text-[var(--color-text-main)]'
                }`}
              >
                Agenda
              </button>
            </div>
          )}
        </div>

        {modoVista === 'calendario' && subVistaCalendario === 'mes' && (
          <button
            type="button"
            title="Ubica el ratón sobre un turno para ver los colaboradores asignados."
            aria-label="Ayuda del calendario"
            className="w-7 h-7 rounded-full bg-[var(--color-page-bg)] border border-[var(--color-border)] text-[var(--color-text-sec)] hover:text-[var(--color-primary)] flex items-center justify-center text-xs font-bold cursor-help"
          >
            ?
          </button>
        )}
      </div>

      {/* ============================================================== */}
      {/* MODO 1: VISTA CALENDARIO (MES / DÍA / AGENDA) */}
      {/* ============================================================== */}
      {modoVista === 'calendario' && (
        <div className="space-y-4">

          {/* SUB-VISTA 1: MES */}
          {subVistaCalendario === 'mes' && (
            <div className="bg-white rounded-2xl border border-[var(--color-border)] shadow-xs overflow-hidden">
              {/* Cabecera del Mes & Navegación */}
              <div className="p-5 border-b border-[var(--color-border)] flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#FAF9F5]">
                <div className="flex items-center gap-3">
                  <h3 className="font-serif text-xl sm:text-2xl font-bold text-[var(--color-text-main)] first-letter:uppercase">
                    {NOMBRES_MESES[currentMonth]} {currentYear}
                  </h3>
                  <button
                    type="button"
                    onClick={handleGoToToday}
                    className="px-2.5 py-1 text-xs font-bold text-[var(--color-primary)] bg-white border border-[var(--color-border)] rounded-lg hover:bg-[var(--color-primary-dark)] hover:text-white transition-colors cursor-pointer"
                  >
                    Hoy
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handlePrevMonth}
                    className="p-2 rounded-xl border border-[var(--color-border)] bg-white text-[var(--color-primary-dark)] hover:bg-[var(--color-page-bg)] transition-colors cursor-pointer"
                    title="Mes anterior"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={handleNextMonth}
                    className="p-2 rounded-xl border border-[var(--color-border)] bg-white text-[var(--color-primary-dark)] hover:bg-[var(--color-page-bg)] transition-colors cursor-pointer"
                    title="Mes siguiente"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Días de la Semana (Headers) */}
              <div className="grid grid-cols-7 border-b border-[var(--color-border)] bg-[var(--color-page-bg)] text-center text-xs font-sans font-bold text-[var(--color-text-sec)] py-2.5">
                {DIAS_SEMANA_HEADERS.map((dia) => (
                  <div key={dia} className="">
                    {dia}
                  </div>
                ))}
              </div>

              {/* Matriz del Calendario */}
              <div className="grid grid-cols-7 divide-x divide-y divide-[var(--color-border)] bg-white">
                {calendarDays.map((dia, idx) => {
                  const turnosDelDia = turnosPorFecha[dia.dateStr] || [];
                  const tieneTurnos = turnosDelDia.length > 0;
                  const hayAlertaCobertura = turnosDelDia.some(
                    (t) => t.trabajadoresAsignados.length < t.coberturaMinimaRequerida
                  );

                  return (
                    <div
                      key={idx}
                      onClick={() => setDiaSeleccionadoStr(dia.dateStr)}
                      className={`min-h-[125px] p-2 flex flex-col justify-between transition-colors cursor-pointer group relative ${
                        dia.isCurrentMonth ? 'bg-white hover:bg-[var(--color-page-bg)]' : 'bg-[#FAFAFA] text-[#A39E93]'
                      } ${dia.isToday ? 'ring-2 ring-inset ring-[var(--color-primary)]' : ''}`}
                    >
                      {/* Número del día y acciones rápidas */}
                      <div className="flex items-center justify-between mb-1.5">
                        <span
                          className={`text-xs font-bold w-6 h-6 rounded-full flex items-center justify-center ${
                            dia.isToday
                              ? 'bg-[var(--color-primary-dark)] text-white'
                              : dia.isCurrentMonth
                              ? 'text-[var(--color-primary-dark)]'
                              : 'text-[var(--color-text-sec)]'
                          }`}
                        >
                          {dia.dayNumber}
                        </span>

                        <div className="flex items-center gap-1">
                          {hayAlertaCobertura && (
                            <span
                              title="Alerta de cobertura deficitaria en este día"
                              className="w-2 h-2 rounded-full bg-[var(--color-alert-text)]"
                            />
                          )}

                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleProgramarEnFecha(dia.dateStr);
                            }}
                            className="opacity-0 group-hover:opacity-100 p-1 hover:bg-[var(--color-primary-dark)] hover:text-white text-[var(--color-text-sec)] rounded-md transition-all cursor-pointer"
                            title="Programar turnos en esta fecha"
                          >
                            <CalendarPlus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      {/* Badges de Turnos del Día */}
                      <div className="space-y-1 overflow-y-auto flex-1 max-h-[85px]">
                        {turnosDelDia.map((t) => {
                          const totalWorkers = t.trabajadoresAsignados.length;
                          const cumple = totalWorkers >= t.coberturaMinimaRequerida;

                          return (
                            <div
                              key={t.id}
                              onMouseEnter={(e) => handleTurnoMouseEnter(e, t)}
                              onMouseLeave={handleTurnoMouseLeave}
                              className={`px-1.5 py-1 rounded-lg border text-xs leading-tight flex items-center justify-between transition-transform hover:scale-[1.02] shadow-2xs cursor-pointer ${getBadgeStyle(
                                t.tipo
                              )}`}
                            >
                              <div className="truncate font-semibold flex items-center gap-1">
                                <span
                                  className="w-1.5 h-1.5 rounded-full shrink-0"
                                  style={{
                                    backgroundColor: cumple ? 'var(--color-success-text)' : 'var(--color-alert-text)'
                                  }}
                                />
                                <span className="truncate">{t.tipo}</span>
                              </div>

                              <span className="font-sans text-xs font-bold shrink-0 ml-1">
                                {totalWorkers}/{t.coberturaMinimaRequerida}
                              </span>
                            </div>
                          );
                        })}

                        {!tieneTurnos && dia.isCurrentMonth && (
                          <div className="h-full flex items-center justify-center opacity-0 group-hover:opacity-100 text-xs text-[#A39E93]">
                            + Programar
                          </div>
                        )}
                      </div>

                      {/* Resumen inferior de cuidadores si hay turnos */}
                      {tieneTurnos && (
                        <div className="pt-1 mt-1 border-t border-[var(--color-border)]/40 flex items-center justify-between text-xs text-[var(--color-text-sec)]">
                          <span className="flex items-center gap-1 font-sans">
                            <Users className="w-2.5 h-2.5 text-[var(--color-text-sec)]" />
                            <span>
                              {turnosDelDia.reduce((acc, t) => acc + t.trabajadoresAsignados.length, 0)}
                            </span>
                          </span>

                          <span className="text-xs text-[var(--color-primary)] font-bold">
                            {turnosDelDia.length} turno(s)
                          </span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* SUB-VISTA 2: DÍA */}
          {subVistaCalendario === 'dia' && (
            <div className="bg-white rounded-2xl border border-[var(--color-border)] shadow-xs overflow-hidden">
              {/* Cabecera del Día */}
              <div className="p-5 border-b border-[var(--color-border)] flex flex-col md:flex-row md:items-center justify-between gap-4 bg-[#FAF9F5]">
                <div className="flex items-center gap-2 sm:gap-3">
                  <button
                    type="button"
                    onClick={handlePrevDay}
                    className="p-2 rounded-xl border border-[var(--color-border)] bg-white text-[var(--color-primary-dark)] hover:bg-[var(--color-page-bg)] transition-colors cursor-pointer"
                    title="Día anterior"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>

                  <div>
                    <span className="text-xs font-sans font-bold text-[var(--color-text-sec)] ">
                      Turnos del día
                    </span>
                    <h3 className="font-serif text-lg sm:text-xl font-bold text-[var(--color-text-main)] first-letter:uppercase">
                      {formatearFechaLarga(fechaDiaVista)}
                    </h3>
                  </div>

                  <button
                    type="button"
                    onClick={handleNextDay}
                    className="p-2 rounded-xl border border-[var(--color-border)] bg-white text-[var(--color-primary-dark)] hover:bg-[var(--color-page-bg)] transition-colors cursor-pointer"
                    title="Día siguiente"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={handleGoToTodayDay}
                    className="px-2.5 py-1 text-xs font-bold text-[var(--color-primary)] bg-white border border-[var(--color-border)] rounded-lg hover:bg-[var(--color-primary-dark)] hover:text-white transition-colors cursor-pointer ml-1"
                  >
                    Hoy
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <input
                    type="date"
                    value={fechaDiaVista}
                    onChange={(e) => e.target.value && setFechaDiaVista(e.target.value)}
                    className="px-3 py-1.5 rounded-xl border border-[var(--color-border)] bg-white text-xs font-bold text-[var(--color-text-main)] focus:outline-none"
                  />

                  <button
                    type="button"
                    onClick={() => handleProgramarEnFecha(fechaDiaVista)}
                    className="flex items-center gap-1.5 px-4 py-2 bg-[var(--color-primary-dark)] hover:bg-[var(--color-primary-dark)] text-white text-xs font-bold rounded-xl shadow-xs transition-colors cursor-pointer"
                  >
                    <CalendarPlus className="w-3.5 h-3.5" />
                    <span>Programar en Este Día</span>
                  </button>
                </div>
              </div>

              {/* Contenido del Día */}
              <div className="p-6">
                {turnosPorFecha[fechaDiaVista] && turnosPorFecha[fechaDiaVista].length > 0 ? (
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {turnosPorFecha[fechaDiaVista].map((turno) => {
                      const personalCount = turno.trabajadoresAsignados.length;
                      const cumple = personalCount >= turno.coberturaMinimaRequerida;

                      return (
                        <div
                          key={turno.id}
                          className="p-5 bg-white rounded-2xl border border-[var(--color-border)] space-y-4 shadow-2xs"
                        >
                          <div className="flex items-start justify-between">
                            <div>
                              <div className="flex items-center gap-2">
                                <span className={`px-2 py-0.5 rounded-md text-xs font-bold border ${getBadgeStyle(turno.tipo)}`}>
                                  {turno.tipo}
                                </span>
                                <h4 className="font-serif font-bold text-base text-[var(--color-text-main)]">
                                  {turno.nombre}
                                </h4>
                              </div>
                              <div className="text-xs text-[var(--color-text-main)] font-bold mt-1.5 flex items-center gap-2">
                                <Clock className="w-3.5 h-3.5" />
                                <span>{turno.horario}</span>
                                {turno.area && <span className="text-[var(--color-text-sec)] font-normal">• {turno.area}</span>}
                              </div>
                            </div>

                            <span
                              className={`text-xs font-sans font-bold px-2.5 py-1 rounded-lg ${
                                cumple
                                  ? 'bg-[var(--color-success-bg)] text-[var(--color-success-text)]'
                                  : 'bg-[var(--color-pending-bg)] text-[var(--color-pending-text)] border border-[var(--color-pending-border)]'
                              }`}
                            >
                              {personalCount} / Mín. {turno.coberturaMinimaRequerida}
                            </span>
                          </div>

                          {turno.observaciones && (
                            <p className="text-xs text-[var(--color-text-sec)] italic bg-[#FEFBF6] p-2 rounded-lg border border-[var(--color-border)]/60">
                              "{turno.observaciones}"
                            </p>
                          )}

                          {/* Lista de Colaboradores Asignados en este turno */}
                          <div className="space-y-2 pt-2 border-t border-[var(--color-border)]">
                            <div className="flex items-center justify-between text-xs font-sans font-bold text-[var(--color-text-sec)]">
                              <span>PERSONAS ASIGNADAS ({personalCount}):</span>
                            </div>

                            <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                              {turno.trabajadoresAsignados.map((worker) => {
                                const master = trabajadores.find((t) => t.id === worker.idTrabajador);
                                const nombre = master?.nombreCompleto || worker.nombre;
                                const cargo = master?.cargo || worker.cargo;
                                const area = master?.area || worker.area;
                                const avatar = master?.avatarUrl || worker.avatarUrl;

                                return (
                                  <div
                                    key={worker.idTrabajador}
                                    className="p-2.5 bg-[var(--color-page-bg)] rounded-xl border border-[var(--color-border)] flex items-center justify-between"
                                  >
                                    <div className="flex items-center gap-2.5">
                                      <img
                                        src={resolverAvatarUrl(avatar)}
                                        alt={nombre}
                                        onError={(e) => {
                                          e.currentTarget.onerror = null;
                                          e.currentTarget.src = DEFAULT_AVATAR;
                                        }}
                                        className="w-8 h-8 rounded-full object-cover border border-[var(--color-border)]"
                                      />
                                      <div>
                                        <div className="text-xs font-bold text-[var(--color-text-main)]">{nombre}</div>
                                        <div className="text-xs text-[var(--color-text-sec)]">{cargo} • {area}</div>
                                      </div>
                                    </div>

                                    <button
                                      type="button"
                                      onClick={() => desasignarTrabajadorDeTurno(turno.id, worker.idTrabajador)}
                                      disabled={turno.estado === 'Finalizado'}
                                      className="p-1.5 text-[var(--color-alert-text)] hover:text-[var(--color-alert-text)] hover:bg-[var(--color-alert-bg)] rounded-lg transition-colors cursor-pointer disabled:hidden"
                                      title="Quitar de este turno"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                );
                              })}

                              {personalCount === 0 && (
                                <div className="p-4 text-center text-xs text-[var(--color-text-main)] bg-[var(--color-page-bg)] rounded-xl border border-dashed border-[var(--color-border)]">
                                  Sin personal asignado para este turno.
                                </div>
                              )}
                            </div>
                          </div>

                          <button
                          type="button"
                          onClick={() => setIdTurnoDetalle(turno.id)}
                          className="w-full min-h-[44px] px-3 rounded-xl border border-[var(--color-border)] text-sm font-bold text-[var(--color-primary-dark)] hover:bg-[var(--color-page-bg)] cursor-pointer"
                        >
                          {turno.estado === 'Finalizado' ? 'Ver turno cerrado' : 'Ver detalle y cerrar turno'}
                        </button>

                          {/* Asignación rápida de personal */}
                          <div className={`pt-2 border-t border-[var(--color-border)]/60 ${turno.estado === 'Finalizado' ? 'hidden' : ''}`}>
                            {selectedTurnoId === turno.id ? (
                              <div className="space-y-2 p-3 bg-[var(--color-page-bg)] rounded-xl border border-[var(--color-border)]">
                                <label className="block text-xs font-bold text-[var(--color-text-main)]">
                                  Seleccionar colaborador activo:
                                </label>
                                <select
                                  value={selectedWorkerId}
                                  onChange={(e) => setSelectedWorkerId(Number(e.target.value))}
                                  className="w-full px-2.5 py-1.5 rounded-lg border border-[var(--color-border)] bg-white text-xs focus:outline-none"
                                >
                                  <option value={0}>Seleccionar colaborador...</option>
                                  {trabajadores
                                    .filter(
                                      (t) =>
                                        t.estado === 'Activo' &&
                                        !turno.trabajadoresAsignados.some((w) => w.idTrabajador === t.id)
                                    )
                                    .map((t) => (
                                      <option key={t.id} value={t.id}>
                                        {t.nombreCompleto} ({t.cargo} - {t.area})
                                      </option>
                                    ))}
                                </select>

                                <div className="flex items-center justify-end gap-2 pt-1">
                                  <button
                                    type="button"
                                    onClick={() => setSelectedTurnoId(null)}
                                    className="px-2.5 py-1 text-xs text-[var(--color-text-sec)] hover:bg-white rounded-lg cursor-pointer"
                                  >
                                    Cancelar
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleAsignar(turno.id)}
                                    className="px-3 py-1 bg-[var(--color-primary-dark)] hover:bg-[var(--color-primary-dark)] text-white font-bold rounded-lg text-xs cursor-pointer"
                                  >
                                    Confirmar Asignación
                                  </button>
                                </div>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => {
                                  setSelectedTurnoId(turno.id);
                                  setSelectedWorkerId(0);
                                }}
                                className="w-full py-2 px-3 bg-[var(--color-page-bg)] hover:bg-[var(--color-surface-subtle)] text-[var(--color-primary-dark)] font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer border border-[var(--color-border)]"
                              >
                                <UserPlus className="w-3.5 h-3.5" />
                                <span>Asignar Colaborador Adicional</span>
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="p-12 text-center bg-[#FAF9F5] rounded-2xl border border-dashed border-[var(--color-border)] space-y-4 max-w-lg mx-auto">
                    <div className="w-12 h-12 rounded-2xl bg-[var(--color-special-bg)] text-[var(--color-primary-dark)] mx-auto flex items-center justify-center">
                      <Clock className="w-6 h-6" />
                    </div>
                    <div>
                      <h4 className="font-serif font-bold text-lg text-[var(--color-text-main)]">
                        Sin Turnos Programados para Este Día
                      </h4>
                      <p className="text-xs text-[var(--color-text-sec)] mt-1">
                        No hay turnos registrados en la sede para el {formatearFechaLarga(fechaDiaVista)}.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleProgramarEnFecha(fechaDiaVista)}
                      className="px-4 py-2 bg-[var(--color-primary-dark)] text-white font-bold text-xs rounded-xl hover:bg-[var(--color-primary-dark)] cursor-pointer inline-flex items-center gap-1.5"
                    >
                      <CalendarPlus className="w-3.5 h-3.5" />
                      <span>Programar Turno en Este Día</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* SUB-VISTA 3: AGENDA */}
          {subVistaCalendario === 'agenda' && (
            <div className="space-y-6">
              {fechasConTurnosAgenda.length > 0 ? (
                fechasConTurnosAgenda.map((fecha) => {
                  const turnosFecha = turnosPorFecha[fecha] || [];
                  const totalAsistentes = turnosFecha.reduce(
                    (acc, t) => acc + t.trabajadoresAsignados.length,
                    0
                  );
                  const hayAlerta = turnosFecha.some(
                    (t) => t.trabajadoresAsignados.length < t.coberturaMinimaRequerida
                  );

                  return (
                    <div
                      key={fecha}
                      className="bg-white rounded-2xl border border-[var(--color-border)] shadow-xs overflow-hidden"
                    >
                      {/* Header de la Fecha */}
                      <div className="p-4 sm:p-5 bg-[#FAF9F5] border-b border-[var(--color-border)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-[var(--color-primary-dark)] text-white flex flex-col items-center justify-center shrink-0">
                            <span className="text-xs font-sans font-bold leading-none">
                              {fecha.split('-')[2]}
                            </span>
                            <span className="text-xs font-bold text-[var(--color-text-sec)] mt-0.5">
                              {NOMBRES_MESES[Number(fecha.split('-')[1]) - 1]?.slice(0, 3)}
                            </span>
                          </div>

                          <div>
                            <h4 className="font-serif font-bold text-base sm:text-lg text-[var(--color-text-main)] first-letter:uppercase">
                              {formatearFechaLarga(fecha)}
                            </h4>
                            <div className="flex items-center gap-3 text-xs text-[var(--color-text-sec)] mt-0.5 font-sans">
                              <span>{turnosFecha.length} turno(s)</span>
                              <span>•</span>
                              <span className="flex items-center gap-1">
                                <Users className="w-3 h-3" />
                                {totalAsistentes} personas asignadas
                              </span>
                              {hayAlerta && (
                                <span className="text-[var(--color-pending-text)] font-bold flex items-center gap-1">
                                  • Cobertura pendiente
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setFechaDiaVista(fecha);
                              setSubVistaCalendario('dia');
                            }}
                            className="px-3 py-1.5 text-xs font-bold text-[var(--color-primary)] bg-white border border-[var(--color-border)] rounded-xl hover:bg-[var(--color-primary-dark)] hover:text-white transition-colors cursor-pointer"
                          >
                            Ver en Día
                          </button>

                          <button
                            type="button"
                            onClick={() => handleProgramarEnFecha(fecha)}
                            className="px-3 py-1.5 text-xs font-bold text-white bg-[var(--color-primary-dark)] hover:bg-[var(--color-primary)] rounded-xl shadow-xs transition-colors cursor-pointer flex items-center gap-1"
                          >
                            <CalendarPlus className="w-3.5 h-3.5" />
                            <span>+ Turno</span>
                          </button>
                        </div>
                      </div>

                      {/* Listado de Turnos en esa Fecha */}
                      <div className="p-4 sm:p-5 divide-y divide-[var(--color-border)]">
                        {turnosFecha.map((turno) => {
                          const totalWorkers = turno.trabajadoresAsignados.length;
                          const cumple = totalWorkers >= turno.coberturaMinimaRequerida;

                          return (
                            <div
                              key={turno.id}
                              className="py-4 first:pt-0 last:pb-0 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                            >
                              <div className="space-y-1 lg:max-w-xs">
                                <div className="flex items-center gap-2">
                                  <span className={`px-2 py-0.5 rounded-md text-xs font-bold border ${getBadgeStyle(turno.tipo)}`}>
                                    {turno.tipo}
                                  </span>
                                  <h5 className="font-serif font-bold text-sm text-[var(--color-text-main)]">
                                    {turno.nombre}
                                  </h5>
                                </div>
                                <div className="text-xs text-[var(--color-text-main)] font-bold flex items-center gap-1.5">
                                  <Clock className="w-3.5 h-3.5" />
                                  <span>{turno.horario}</span>
                                  {turno.area && (
                                    <span className="text-[var(--color-text-sec)] font-normal">• {turno.area}</span>
                                  )}
                                </div>
                                <span
                                  className={`inline-block text-xs font-sans font-bold px-2 py-0.5 rounded-md mt-1 ${
                                    cumple
                                      ? 'bg-[var(--color-success-bg)] text-[var(--color-success-text)] border border-[var(--color-success-text)]/30'
                                      : 'bg-[var(--color-pending-bg)] text-[var(--color-pending-text)] border border-[var(--color-pending-border)]'
                                  }`}
                                >
                                  Cobertura: {totalWorkers} / Mín. {turno.coberturaMinimaRequerida}
                                </span>
                              </div>

                              {/* Personas Asignadas */}
                              <div className="flex-1">
                                <div className="text-xs font-sans font-bold text-[var(--color-text-sec)] mb-1.5">
                                  Personas Asignadas ({totalWorkers}):
                                </div>

                                {totalWorkers > 0 ? (
                                  <div className="flex flex-wrap items-center gap-2">
                                    {turno.trabajadoresAsignados.map((worker) => {
                                      const master = trabajadores.find((t) => t.id === worker.idTrabajador);
                                      const nombre = master?.nombreCompleto || worker.nombre;
                                      const cargo = master?.cargo || worker.cargo;
                                      const area = master?.area || worker.area;
                                      const avatar = master?.avatarUrl || worker.avatarUrl;

                                      return (
                                        <div
                                          key={worker.idTrabajador}
                                          className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-[var(--color-page-bg)] border border-[var(--color-border)]"
                                        >
                                          <img
                                            src={resolverAvatarUrl(avatar)}
                                            alt={nombre}
                                            onError={(e) => {
                                              e.currentTarget.onerror = null;
                                              e.currentTarget.src = DEFAULT_AVATAR;
                                            }}
                                            className="w-6 h-6 rounded-full object-cover border border-[var(--color-border)]"
                                          />
                                          <div className="text-left">
                                            <div className="text-xs font-bold text-[var(--color-text-main)] leading-tight">
                                              {nombre}
                                            </div>
                                            <div className="text-xs text-[var(--color-text-sec)] leading-tight">
                                              {cargo} {area ? `• ${area}` : ''}
                                            </div>
                                          </div>
                                        </div>
                                      );
                                    })}
                                  </div>
                                ) : (
                                  <div className="text-xs text-[var(--color-pending-text)] bg-[var(--color-pending-bg)] px-3 py-2 rounded-xl border border-dashed border-[var(--color-border)] inline-block">
                                    Sin colaboradores asignados para este turno
                                  </div>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="p-12 text-center bg-white rounded-2xl border border-[var(--color-border)] space-y-3 max-w-lg mx-auto shadow-xs">
                  <Clock className="w-10 h-10 text-[#A39E93] mx-auto" />
                  <h4 className="font-serif font-bold text-lg text-[var(--color-text-main)]">
                    Sin Turnos en la Agenda
                  </h4>
                  <p className="text-xs text-[var(--color-text-sec)]">
                    No hay turnos que coincidan con los filtros de búsqueda actuales.
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* ============================================================== */}
      {/* MODO 2: VISTA TARJETAS (Diseño adaptado de móvil) */}
      {/* ============================================================== */}
      {modoVista === 'cuadrantes' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {turnosFiltrados.map((turno) => {
            const personalCount = turno.trabajadoresAsignados.length;
            const isActive = turno.estado === 'Activo';
            const isClosed = turno.estado === 'Finalizado';
            const workerNames = turno.trabajadoresAsignados
              .map((w) => {
                const master = trabajadores.find((t) => t.id === w.idTrabajador);
                const fullName = master?.nombreCompleto || w.nombre || '';
                return fullName.split(' ')[0];
              })
              .filter(Boolean)
              .join(', ');

            return (
              <div
                key={turno.id}
                onClick={() => setDiaSeleccionadoStr(turno.fecha)}
                className={`rounded-2xl transition-all cursor-pointer p-5 bg-[var(--color-card-bg)] ${
                  isActive
                    ? 'ring-2 ring-[var(--color-primary)]/40 shadow-sm'
                    : 'hover:shadow-md'
                }`}
              >
                {/* Fila superior: Nombre, Tag de estado, Horario y Chevron */}
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-serif font-bold text-base text-[var(--color-text-main)]">
                        {turno.nombre}
                      </h3>
                      {isActive ? (
                        <span className="inline-flex items-center gap-1 text-xs font-bold px-2 py-0.5 rounded-lg bg-[var(--color-success-bg)] text-[var(--color-success-text)]">
                          <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-success-text)] animate-pulse" />
                          Activo ahora
                        </span>
                      ) : isClosed ? (
                        <span className="text-xs font-bold px-2 py-0.5 rounded-lg bg-[var(--color-page-bg)] text-[var(--color-text-sec)]">
                          Cerrado
                        </span>
                      ) : (
                        <span className="text-xs font-bold px-2 py-0.5 rounded-lg bg-[var(--color-special-bg)] text-[var(--color-special-text)]">
                          Próximo
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5 text-xs text-[var(--color-text-sec)] mt-1">
                      <Clock className="w-3.5 h-3.5 shrink-0" />
                      <span className="font-semibold">{turno.horario}</span>
                      <span>•</span>
                      <span>{turno.fecha}</span>
                    </div>
                  </div>

                  <div className="w-8 h-8 rounded-full bg-[var(--color-page-bg)] flex items-center justify-center text-[var(--color-text-sec)] shrink-0">
                    <ChevronRight className="w-4 h-4" />
                  </div>
                </div>

                {/* Fila inferior: Personal asignado */}
                <div className="mt-3 pt-3 border-t border-[var(--color-border)]/60 flex items-center justify-between text-xs text-[var(--color-text-sec)]">
                  <span className="flex items-center gap-1.5 truncate">
                    <Users className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">
                      {workerNames || 'Sin personal asignado'}
                    </span>
                  </span>
                  <span className="text-xs font-semibold text-[var(--color-special-text)] bg-[var(--color-special-bg)] px-2 py-0.5 rounded-lg shrink-0 ml-2">
                    {personalCount} {personalCount === 1 ? 'persona' : 'personas'}
                  </span>
                </div>
              </div>
            );
          })}

          {turnosFiltrados.length === 0 && (
            <div className="col-span-full p-12 text-center bg-white rounded-2xl border border-[var(--color-border)] space-y-4 max-w-xl mx-auto shadow-xs">
              <div className="w-14 h-14 rounded-2xl bg-[var(--color-special-bg)] text-[var(--color-primary-dark)] mx-auto flex items-center justify-center">
                <Clock className="w-7 h-7" />
              </div>
              <div className="space-y-1">
                <h4 className="font-serif font-bold text-lg text-[var(--color-text-main)]">
                  Sin Turnos con los Filtros Seleccionados
                </h4>
                <p className="text-xs text-[var(--color-text-sec)] max-w-md mx-auto leading-relaxed">
                  Ningún turno coincide con los filtros.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setFiltroFechaTurnos('');
                  setFiltroTipoTurno('TODOS');
                  setFiltroTrabajadorId(0);
                }}
                className="px-4 py-2 bg-[var(--color-page-bg)] text-[var(--color-text-main)] font-bold text-xs rounded-xl hover:bg-[var(--color-surface-subtle)] cursor-pointer"
              >
                Limpiar Filtros
              </button>
            </div>
          )}
        </div>
      )}

      {/* ============================================================== */}
      {/* MODAL / DRAWER DE INSPECCIÓN DE DÍA SELECCIONADO EN CALENDARIO */}
      {/* ============================================================== */}
      {diaSeleccionadoStr && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 modal-backdrop animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl max-w-2xl w-full border border-[var(--color-border)] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            {/* Header del Día */}
            <div className="p-6 bg-[var(--color-primary-dark)] text-white flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[var(--color-primary)] flex items-center justify-center text-white border border-transparent">
                  <CalendarDays className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-serif text-lg font-bold text-white">
                    Turnos del día: {diaSeleccionadoStr}
                  </h3>
                  <p className="text-xs text-[var(--color-text-sec)]">
                    {activeSede.nombre} • Personal asignado y cobertura de guardia
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setDiaSeleccionadoStr(null)}
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-[var(--color-border)] hover:text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Contenido del Día */}
            <div className="p-6 overflow-y-auto space-y-4 flex-1">
              {/* Botón rápido para programar en esta fecha */}
              <div className="flex items-center justify-between p-3.5 bg-[var(--color-page-bg)] rounded-2xl border border-[var(--color-border)]">
                <div className="text-xs text-[var(--color-pending-text)]">
                  <strong>¿Desea agregar un turno a esta fecha?</strong>
                  <div className="text-xs text-[var(--color-text-sec)] mt-0.5">
                    Se abrirá el programador con la fecha {diaSeleccionadoStr} pre-seleccionada.
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setFechaDiaVista(diaSeleccionadoStr);
                      setSubVistaCalendario('dia');
                      setDiaSeleccionadoStr(null);
                    }}
                    className="px-3.5 py-1.5 bg-white hover:bg-[var(--color-page-bg)] text-[var(--color-primary-dark)] font-bold rounded-xl text-xs flex items-center gap-1.5 cursor-pointer border border-[var(--color-border)] transition-colors"
                  >
                    <CalendarIcon className="w-3.5 h-3.5" />
                    <span>Ver en Vista Día</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      handleProgramarEnFecha(diaSeleccionadoStr);
                      setDiaSeleccionadoStr(null);
                    }}
                    className="px-3.5 py-1.5 bg-[var(--color-primary-dark)] hover:bg-[var(--color-primary-dark)] text-white font-bold rounded-xl text-xs flex items-center gap-1.5 cursor-pointer shrink-0 transition-colors"
                  >
                    <CalendarPlus className="w-3.5 h-3.5" />
                    <span>Programar Turno</span>
                  </button>
                </div>
              </div>

              {/* Lista de Turnos de esa fecha */}
              {turnosPorFecha[diaSeleccionadoStr] && turnosPorFecha[diaSeleccionadoStr].length > 0 ? (
                <div className="space-y-4">
                  {turnosPorFecha[diaSeleccionadoStr].map((turno) => {
                    const personalCount = turno.trabajadoresAsignados.length;
                    const cumple = personalCount >= turno.coberturaMinimaRequerida;

                    return (
                      <div
                        key={turno.id}
                        className="p-4 bg-white rounded-2xl border border-[var(--color-border)] space-y-3 shadow-2xs"
                      >
                        <div className="flex items-start justify-between">
                          <div>
                            <div className="flex items-center gap-2">
                              <span className={`px-2 py-0.5 rounded-md text-xs font-bold border ${getBadgeStyle(turno.tipo)}`}>
                                {turno.tipo}
                              </span>
                              <span className="text-xs font-bold text-[var(--color-text-main)]">
                                {turno.nombre}
                              </span>
                            </div>
                            <div className="text-xs text-[var(--color-text-main)] font-bold mt-1 flex items-center gap-1.5">
                              <Clock className="w-3.5 h-3.5" />
                              <span>{turno.horario}</span>
                              {turno.area && (
                                <span className="text-[var(--color-text-sec)] font-normal">• {turno.area}</span>
                              )}
                            </div>
                          </div>

                          <div className="text-right">
                            <span
                              className={`text-xs font-sans font-bold px-2 py-0.5 rounded-md ${
                                cumple
                                  ? 'bg-[var(--color-success-bg)] text-[var(--color-success-text)]'
                                  : 'bg-[var(--color-pending-bg)] text-[var(--color-pending-text)] border border-[var(--color-pending-border)]'
                              }`}
                            >
                              {personalCount} / Mín. {turno.coberturaMinimaRequerida}
                            </span>
                          </div>
                        </div>

                        <button
                        type="button"
                        onClick={() => setIdTurnoDetalle(turno.id)}
                        className="w-full min-h-[44px] px-3 rounded-xl border border-[var(--color-border)] text-sm font-bold text-[var(--color-primary-dark)] hover:bg-[var(--color-page-bg)] cursor-pointer"
                      >
                        {turno.estado === 'Finalizado' ? 'Ver turno cerrado' : 'Ver detalle y cerrar turno'}
                      </button>

                        {/* Lista de personal asignado */}
                        <div className="space-y-1.5 pt-2 border-t border-[var(--color-border)]">
                          <div className="text-xs font-sans font-bold text-[var(--color-text-sec)] ">
                            Colaboradores en turno ({personalCount}):
                          </div>

                          {turno.trabajadoresAsignados.map((worker) => {
                            const master = trabajadores.find((t) => t.id === worker.idTrabajador);
                            const nombre = master?.nombreCompleto || worker.nombre;
                            const cargo = master?.cargo || worker.cargo;
                            const avatar = master?.avatarUrl || worker.avatarUrl;

                            return (
                              <div
                                key={worker.idTrabajador}
                                className="p-2 bg-[var(--color-page-bg)] rounded-xl flex items-center justify-between"
                              >
                                <div className="flex items-center gap-2">
                                  <img
                                    src={resolverAvatarUrl(avatar)}
                                    alt={nombre}
                                    onError={(e) => {
                                      e.currentTarget.onerror = null;
                                      e.currentTarget.src = DEFAULT_AVATAR;
                                    }}
                                    className="w-7 h-7 rounded-full object-cover border border-[var(--color-border)]"
                                  />
                                  <div>
                                    <div className="text-xs font-bold text-[var(--color-text-main)]">{nombre}</div>
                                    <div className="text-xs text-[var(--color-text-sec)]">{cargo}</div>
                                  </div>
                                </div>

                                <button
                                  type="button"
                                  onClick={() => desasignarTrabajadorDeTurno(turno.id, worker.idTrabajador)}
                                      disabled={turno.estado === 'Finalizado'}
                                  className="p-1 text-[var(--color-alert-text)] hover:text-[var(--color-alert-text)] hover:bg-[var(--color-alert-bg)] rounded-lg transition-colors cursor-pointer disabled:hidden"
                                  title="Quitar colaborador"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            );
                          })}

                          {personalCount === 0 && (
                            <div className="p-3 text-center text-xs text-[var(--color-text-sec)]">
                              No hay cuidadores asignados a este turno.
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="p-8 text-center bg-[var(--color-page-bg)] rounded-2xl border border-dashed border-[var(--color-border)] space-y-2">
                  <Clock className="w-8 h-8 text-[#A39E93] mx-auto" />
                  <div className="text-xs font-bold text-[var(--color-text-main)]">
                    No hay turnos programados para el {diaSeleccionadoStr}
                  </div>
                  <p className="text-xs text-[var(--color-text-sec)]">
                    Puede programar una franja horaria individual o masiva para esta fecha.
                  </p>
                </div>
              )}
            </div>

            {/* Footer Modal de Inspección */}
            <div className="p-4 bg-[var(--color-page-bg)] border-t border-[var(--color-border)] flex justify-end">
              <button
                type="button"
                onClick={() => setDiaSeleccionadoStr(null)}
                className="px-4 py-2 bg-[var(--color-primary-dark)] text-white font-bold text-xs rounded-xl hover:bg-[var(--color-primary-dark)] cursor-pointer"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* POPOVER FLOTANTE EN HOVER: PERSONAS ASIGNADAS AL TURNO */}
      {/* ============================================================== */}
      {hoveredTurnoData && (
        <div
          style={{
            position: 'fixed',
            top: hoveredTurnoData.top,
            left: hoveredTurnoData.left,
            zIndex: 9999
          }}
          className="w-80 bg-white rounded-2xl border border-[var(--color-border)] shadow-2xl p-4 space-y-3 pointer-events-none animate-in fade-in zoom-in-95 duration-150"
        >
          {/* Cabecera del Turno */}
          <div className="border-b border-[var(--color-border)]/60 pb-2">
            <div className="flex items-center justify-between gap-2">
              <span
                className={`px-2 py-0.5 rounded-md text-xs font-bold border ${getBadgeStyle(
                  hoveredTurnoData.turno.tipo
                )}`}
              >
                {hoveredTurnoData.turno.tipo}
              </span>
              <span
                className={`text-xs font-sans font-bold px-2 py-0.5 rounded-md ${
                  hoveredTurnoData.turno.trabajadoresAsignados.length >=
                  hoveredTurnoData.turno.coberturaMinimaRequerida
                    ? 'bg-[var(--color-success-bg)] text-[var(--color-success-text)]'
                    : 'bg-[var(--color-pending-bg)] text-[var(--color-pending-text)] border border-[var(--color-pending-border)]'
                }`}
              >
                {hoveredTurnoData.turno.trabajadoresAsignados.length} / Mín.{' '}
                {hoveredTurnoData.turno.coberturaMinimaRequerida}
              </span>
            </div>

            <h5 className="font-serif font-bold text-sm text-[var(--color-text-main)] mt-1.5 leading-snug">
              {hoveredTurnoData.turno.nombre}
            </h5>

            <div className="text-xs text-[var(--color-text-main)] font-bold mt-1 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5" />
              <span>{hoveredTurnoData.turno.horario}</span>
              {hoveredTurnoData.turno.area && (
                <span className="text-[var(--color-text-sec)] font-normal">• {hoveredTurnoData.turno.area}</span>
              )}
            </div>
          </div>

          {/* Lista de Personas Asignadas */}
          <div className="space-y-1.5">
            <div className="text-xs font-sans font-bold text-[var(--color-text-sec)] flex items-center gap-1">
              <Users className="w-3 h-3" />
              <span>
                Personas Asignadas ({hoveredTurnoData.turno.trabajadoresAsignados.length}):
              </span>
            </div>

            {hoveredTurnoData.turno.trabajadoresAsignados.length > 0 ? (
              <div className="space-y-1.5 max-h-44 overflow-y-auto pr-1">
                {hoveredTurnoData.turno.trabajadoresAsignados.map((worker) => {
                  const master = trabajadores.find((t) => t.id === worker.idTrabajador);
                  const nombre = master?.nombreCompleto || worker.nombre;
                  const cargo = master?.cargo || worker.cargo;
                  const area = master?.area || worker.area;
                  const avatar = master?.avatarUrl || worker.avatarUrl;

                  return (
                    <div
                      key={worker.idTrabajador}
                      className="flex items-center gap-2.5 p-1.5 bg-[var(--color-page-bg)] rounded-xl border border-[var(--color-border)]"
                    >
                      <img
                        src={resolverAvatarUrl(avatar)}
                        alt={nombre}
                        onError={(e) => {
                          e.currentTarget.onerror = null;
                          e.currentTarget.src = DEFAULT_AVATAR;
                        }}
                        className="w-7 h-7 rounded-full object-cover border border-[var(--color-border)] shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-bold text-[var(--color-text-main)] truncate">{nombre}</div>
                        <div className="text-xs text-[var(--color-text-sec)] truncate">
                          {cargo} {area ? `• ${area}` : ''}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="p-2.5 bg-[var(--color-page-bg)] rounded-xl border border-dashed border-[var(--color-border)] text-xs text-[var(--color-text-main)] text-center font-medium">
                Sin colaboradores asignados a este turno
              </div>
            )}
          </div>

          <div className="text-xs text-[var(--color-text-sec)] text-center pt-1 border-t border-[var(--color-border)]/40">
            Clic en el día para ver opciones completas
          </div>
        </div>
      )}
      {turnoDetalle && <DetalleTurnoModal turno={turnoDetalle} onCerrar={() => setIdTurnoDetalle(null)} />}
    </div>
  );
};
