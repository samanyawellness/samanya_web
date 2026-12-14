import React, { useState, useMemo, useEffect } from 'react';
import { useAdmin } from '../../context/AdminContext';
import {
  X,
  ShieldAlert,
  AlertTriangle,
  User,
  Clock,
  Calendar,
  HeartHandshake,
  CheckCircle2,
  BookOpen,
  Phone,
  Activity,
  Ambulance,
  Brain,
  HelpCircle,
  FileText,
  Camera
} from 'lucide-react';
import { resolverAvatarUrl, DEFAULT_AVATAR } from '../../utils/avatarUtils';
import { obtenerFechaBogota, obtenerHoraBogota } from '../../context/AdminContext';
import { IncidenteOperativo } from '../../types';
import { ESTADOS_INCIDENTE, SEVERIDADES_INCIDENTE, TIPOS_INCIDENTE } from '../../data/catalogos';
import { useUnsavedClose } from '../../hooks/useUnsavedClose';
import { reducirFoto } from '../../utils/imagenUtils';
import { BOTON_SECUNDARIO } from '../common/Ventana';

export const RegisterIncidentModal: React.FC = () => {
  const {
    isRegisterIncidentOpen,
    setIsRegisterIncidentOpen,
    residentes,
    trabajadores,
    activeSede,
    currentUser,
    registrarIncidente,
    showAlert
  } = useAdmin();

  // Filtrar residentes pertenecientes a la sede activa
  const residentesSede = useMemo(() => {
    return residentes.filter((r) => r.idCentro === activeSede.id);
  }, [residentes, activeSede.id]);

  // Filtrar talento humano / colaboradores de la sede activa
  const trabajadoresSede = useMemo(() => {
    return trabajadores
      .filter((t) => (t.idCentro === activeSede.id || t.idCentro === undefined) && t.estado !== 'Inactivo')
      .sort((a, b) => a.nombreCompleto.localeCompare(b.nombreCompleto));
  }, [trabajadores, activeSede.id]);

  // Estados del formulario
  const [selectedResidenteId, setSelectedResidenteId] = useState<number | ''>('');
  const [tipo, setTipo] = useState<IncidenteOperativo['tipo']>('Caída');
  const [severidad, setSeveridad] = useState<IncidenteOperativo['severidad']>('Moderada');
  const [fecha, setFecha] = useState<string>('');
  const [hora, setHora] = useState<string>('');
  const [reporterSelectValue, setReporterSelectValue] = useState<string>('ADMIN');
  const [reportadoPorManual, setReportadoPorManual] = useState<string>('');
  const [reportadoPor, setReportadoPor] = useState<string>('');
  const [descripcion, setDescripcion] = useState<string>('');
  const [accionesTomadas, setAccionesTomadas] = useState<string>('');
  const [estadoInicial, setEstadoInicial] = useState<IncidenteOperativo['estado']>('Recibido');
  const [notificadoFamiliar, setNotificadoFamiliar] = useState<boolean>(false);
  const [registrarEnBitacora, setRegistrarEnBitacora] = useState<boolean>(true);
  const [visibleAcudiente, setVisibleAcudiente] = useState<boolean>(true);
  const [fotoUrl, setFotoUrl] = useState<string | undefined>();
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [searchResidente, setSearchResidente] = useState<string>('');

  // Inicializar fecha, hora y reportante al abrir
  useEffect(() => {
    if (isRegisterIncidentOpen) {
      setFecha(obtenerFechaBogota());
      setHora(obtenerHoraBogota());
      setReporterSelectValue('ADMIN');
      setReportadoPorManual('');
      setReportadoPor(currentUser?.nombreCompleto || 'Administrador de Sede');
      setTipo('Caída');
      setSeveridad('Moderada');
      setDescripcion('');
      setAccionesTomadas('');
      setEstadoInicial('Recibido');
      setNotificadoFamiliar(false);
      setRegistrarEnBitacora(true);
      setVisibleAcudiente(true);
      setFotoUrl(undefined);
      setSearchResidente('');
      // Si no hay seleccionado, resetear
      if (!selectedResidenteId && residentesSede.length > 0) {
        setSelectedResidenteId(residentesSede[0].id);
      }
    }
  }, [isRegisterIncidentOpen, currentUser, residentesSede]);

  // Residente seleccionado
  const selectedResidente = useMemo(() => {
    if (!selectedResidenteId) return null;
    return residentesSede.find((r) => r.id === Number(selectedResidenteId)) || null;
  }, [selectedResidenteId, residentesSede]);

  // Acudiente principal del residente si existe
  const acudientePrincipal = useMemo(() => {
    if (!selectedResidente || !selectedResidente.acudientes) return null;
    return (
      selectedResidente.acudientes.find((a) => a.esPrincipal) ||
      selectedResidente.acudientes[0] ||
      null
    );
  }, [selectedResidente]);

  // Residentes filtrados por búsqueda
  const residentesFiltrados = useMemo(() => {
    if (!searchResidente.trim()) return residentesSede;
    const term = searchResidente.toLowerCase();
    return residentesSede.filter(
      (r) =>
        r.nombreCompleto.toLowerCase().includes(term) ||
        r.identificacion.toLowerCase().includes(term) ||
        r.habitacion.toLowerCase().includes(term)
    );
  }, [residentesSede, searchResidente]);

  const cerrarSinPerder = useUnsavedClose(Boolean(descripcion.trim() || accionesTomadas.trim() || fotoUrl), () =>
    setIsRegisterIncidentOpen(false)
  );

  if (!isRegisterIncidentOpen) return null;

  const adjuntarFoto = async (archivo?: File) => {
    if (!archivo) return;
    try {
      setFotoUrl(await reducirFoto(archivo));
    } catch {
      showAlert('El archivo no es una imagen válida.', 'No se pudo adjuntar la foto', 'warning');
    }
  };

  const handleClose = () => {
    if (isSubmitting) return;
    cerrarSinPerder();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedResidenteId) {
      showAlert('Por favor seleccione el residente involucrado en el incidente.', 'Residente requerido', 'warning');
      return;
    }

    if (!descripcion.trim()) {
      showAlert('Por favor ingrese la descripción detallada del evento o incidente.', 'Descripción requerida', 'warning');
      return;
    }

    if (!accionesTomadas.trim()) {
      showAlert('Por favor especifique las acciones inmediatas o protocolos de atención tomados.', 'Acciones requeridas', 'warning');
      return;
    }

    if (!reportadoPor.trim()) {
      showAlert('Por favor seleccione o ingrese quién reporta el incidente (Administrador o colaborador de Talento Humano).', 'Reportante requerido', 'warning');
      return;
    }

    setIsSubmitting(true);
    try {
      const fechaHoraFormateada = `${fecha} ${hora}`;

      await registrarIncidente({
        idResidente: Number(selectedResidenteId),
        tipo,
        severidad,
        descripcion: descripcion.trim(),
        accionesTomadas: accionesTomadas.trim(),
        reportadoPor: reportadoPor.trim() || 'Administrador de Sede',
        fechaHora: fechaHoraFormateada,
        estado: estadoInicial,
        notificadoFamiliar,
        registrarEnBitacora,
        visibleAcudiente,
        fotoUrl
      });

      setIsRegisterIncidentOpen(false);
    } catch (err: any) {
      console.error('[RegisterIncidentModal] Error al registrar incidente:', err);
      showAlert(
        `Ocurrió un error al registrar el incidente: ${err.message || 'Error desconocido'}`,
        'Error de Registro',
        'alert'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60  animate-in fade-in duration-200"
      role="dialog"
      aria-modal="true"
    >
      <div className="bg-[#FAF9F5] border border-[var(--color-border)] rounded-2xl shadow-2xl w-full max-w-2xl max-h-[92vh] flex flex-col overflow-hidden text-[var(--color-text-main)]">
        {/* Cabecera del Modal */}
        <div className="px-6 py-4 border-b border-[var(--color-border)] bg-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-[var(--color-alert-bg)] text-[var(--color-alert-text)] border border-[var(--color-alert-text)]/30 flex items-center justify-center shadow-xs">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-serif font-bold text-lg text-[var(--color-text-main)] leading-tight">
                Reportar Incidente
              </h3>
              <p className="text-xs text-[var(--color-text-sec)]">
                <strong className="text-[var(--color-text-main)]">{activeSede.nombre}</strong>
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleClose}
            disabled={isSubmitting}
            className="p-2 rounded-xl text-[var(--color-text-sec)] hover:text-[var(--color-primary-dark)] hover:bg-[var(--color-page-bg)] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Contenido del Formulario Scrolleable */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-5">
          {/* 1. SELECCIÓN DEL RESIDENTE */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-[var(--color-text-main)] font-sans flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <User className="w-3.5 h-3.5" />
                <span>Residente Involucrado *</span>
              </span>
              <span className="text-xs text-[var(--color-text-sec)] font-normal normal-case">
                ({residentesSede.length} en sede activa)
              </span>
            </label>

            <select
              value={selectedResidenteId}
              onChange={(e) => setSelectedResidenteId(e.target.value ? Number(e.target.value) : '')}
              required
              className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--color-border)] bg-white text-xs font-semibold text-[var(--color-text-main)] focus:outline-none focus:border-[var(--color-primary)] focus:ring-1 focus:ring-[var(--color-primary)]"
            >
              <option value="">-- Seleccionar Residente --</option>
              {residentesSede.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.nombreCompleto} — Hab. {r.habitacion} (Cama {r.cama}) — Doc: {r.identificacion}
                </option>
              ))}
            </select>

            {/* Ficha Resumen del Residente Seleccionado */}
            {selectedResidente && (
              <div className="p-3 bg-white rounded-2xl border border-[var(--color-border)] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-3">
                  <img
                    src={resolverAvatarUrl(selectedResidente.fotoUrl)}
                    alt={selectedResidente.nombreCompleto}
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = DEFAULT_AVATAR;
                    }}
                    className="w-10 h-10 rounded-xl object-cover border border-[var(--color-border)] shrink-0"
                  />
                  <div>
                    <h5 className="font-serif font-bold text-sm text-[var(--color-text-main)]">
                      {selectedResidente.nombreCompleto}
                    </h5>
                    <p className="text-xs text-[var(--color-text-sec)]">
                      Habitación <strong>{selectedResidente.habitacion}</strong> • Cama{' '}
                      <strong>{selectedResidente.cama}</strong> • EPS: {selectedResidente.eps}
                    </p>
                  </div>
                </div>

                {acudientePrincipal && (
                  <div className="bg-[var(--color-page-bg)] px-3 py-1.5 rounded-xl border border-[var(--color-border)] text-xs text-[var(--color-text-sec)] shrink-0">
                    <span className="font-bold text-[var(--color-text-main)] block">
                      Acudiente: {acudientePrincipal.nombreCompleto} ({acudientePrincipal.parentesco})
                    </span>
                    <span className="flex items-center gap-1 text-[var(--color-text-sec)]">
                      <Phone className="w-3 h-3" />
                      {acudientePrincipal.telefono}
                    </span>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* 2. TIPO Y SEVERIDAD */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Tipo de Incidente */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[var(--color-text-main)] font-sans flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5" />
                <span>Tipo de Incidente *</span>
              </label>
              <select
                value={tipo}
                onChange={(e) => setTipo(e.target.value as IncidenteOperativo['tipo'])}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--color-border)] bg-white text-xs font-bold text-[var(--color-text-main)] focus:outline-none focus:border-[var(--color-primary)]"
              >
                {TIPOS_INCIDENTE.map((o) => (
                  <option key={o} value={o}>{o}</option>
                ))}
              </select>
            </div>

            {/* Severidad */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[var(--color-text-main)] font-sans flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5" />
                <span>Severidad *</span>
              </label>
              <div className="grid grid-cols-3 gap-1.5">
                {SEVERIDADES_INCIDENTE.map((sev) => {
                  const isSel = severidad === sev;
                  const colorClasses =
                    sev === 'Leve'
                      ? isSel
                        ? 'bg-[var(--color-success-bg)] text-[var(--color-success-text)] border-[var(--color-success-text)]'
                        : 'bg-white text-[var(--color-success-text)] border-[var(--color-border)] hover:bg-[var(--color-success-bg)]/40'
                      : sev === 'Moderada'
                      ? isSel
                        ? 'bg-[var(--color-pending-bg)] text-[var(--color-pending-text)] border-[var(--color-pending-text)]'
                        : 'bg-white text-[var(--color-pending-text)] border-[var(--color-border)] hover:bg-[var(--color-pending-bg)]/40'
                      : isSel
                      ? 'bg-[var(--color-alert-text)] text-white border-[var(--color-alert-text)]'
                      : 'bg-white text-[var(--color-alert-text)] border-[var(--color-border)] hover:bg-[var(--color-alert-bg)]/60';

                  return (
                    <button
                      key={sev}
                      type="button"
                      onClick={() => setSeveridad(sev)}
                      className={`py-2 rounded-xl text-xs font-bold border transition-all text-center cursor-pointer ${colorClasses}`}
                    >
                      {sev}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* 3. FECHA, HORA Y REPORTADO POR */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-start">
            <div className="sm:col-span-3 space-y-1">
              <label className="text-xs font-bold text-[var(--color-text-main)] font-sans flex items-center gap-1">
                <Calendar className="w-3 h-3" />
                <span>Fecha del Evento</span>
              </label>
              <input
                type="date"
                value={fecha}
                onChange={(e) => setFecha(e.target.value)}
                required
                className="w-full px-3 py-2 rounded-xl border border-[var(--color-border)] bg-white text-xs font-semibold text-[var(--color-text-main)] focus:outline-none focus:border-[var(--color-primary)]"
              />
            </div>

            <div className="sm:col-span-3 space-y-1">
              <label className="text-xs font-bold text-[var(--color-text-main)] font-sans flex items-center gap-1">
                <Clock className="w-3 h-3" />
                <span>Hora del Evento</span>
              </label>
              <input
                type="time"
                value={hora}
                onChange={(e) => setHora(e.target.value)}
                required
                className="w-full px-3 py-2 rounded-xl border border-[var(--color-border)] bg-white text-xs font-semibold text-[var(--color-text-main)] focus:outline-none focus:border-[var(--color-primary)]"
              />
            </div>

            <div className="sm:col-span-6 space-y-1">
              <label className="text-xs font-bold text-[var(--color-text-main)] font-sans flex items-center justify-between">
                <span className="flex items-center gap-1">
                  <User className="w-3 h-3" />
                  <span>Reportado Por *</span>
                </span>
                <span className="text-xs text-[var(--color-text-sec)] normal-case font-normal">
                  (Admin o Talento Humano)
                </span>
              </label>
              <select
                value={reporterSelectValue}
                onChange={(e) => {
                  const val = e.target.value;
                  setReporterSelectValue(val);
                  if (val === 'ADMIN') {
                    setReportadoPor(currentUser?.nombreCompleto || 'Administrador de Sede');
                  } else if (val.startsWith('TRAB_')) {
                    const id = Number(val.replace('TRAB_', ''));
                    const trab = trabajadoresSede.find((t) => t.id === id);
                    if (trab) {
                      setReportadoPor(trab.nombreCompleto);
                    }
                  } else if (val === 'OTRO') {
                    setReportadoPor(reportadoPorManual);
                  }
                }}
                required
                className="w-full px-3 py-2 rounded-xl border border-[var(--color-border)] bg-white text-xs font-semibold text-[var(--color-text-main)] focus:outline-none focus:border-[var(--color-primary)]"
              >
                <optgroup label="Administración de Sede">
                  <option value="ADMIN">
                    {currentUser?.nombreCompleto || 'Administrador de Sede'} (Administrador)
                  </option>
                </optgroup>
                <optgroup label={`Talento Humano (${trabajadoresSede.length} colaboradores)`}>
                  {trabajadoresSede.map((t) => (
                    <option key={t.id} value={`TRAB_${t.id}`}>
                      {t.nombreCompleto} — {t.cargo} ({t.area})
                    </option>
                  ))}
                </optgroup>
                <optgroup label="Otro Profesional / Persona">
                  <option value="OTRO">Otra persona</option>
                </optgroup>
              </select>

              {reporterSelectValue === 'OTRO' && (
                <input
                  type="text"
                  value={reportadoPorManual}
                  onChange={(e) => {
                    setReportadoPorManual(e.target.value);
                    setReportadoPor(e.target.value);
                  }}
                  placeholder="Nombre y cargo de quien reporta"
                  required
                  className="w-full mt-1.5 px-3 py-2 rounded-xl border border-[var(--color-border)] bg-white text-xs font-semibold text-[var(--color-text-main)] focus:outline-none"
                />
              )}
            </div>
          </div>

          {/* 4. DESCRIPCIÓN DEL EVENTO */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-[var(--color-text-main)] font-sans flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5" />
              <span>Qué ocurrió *</span>
            </label>
            <textarea
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
              required
              rows={3}
              placeholder="Qué ocurrió, lugar y estado del residente"
              className="w-full p-3 rounded-xl border border-[var(--color-border)] bg-white text-xs text-[var(--color-text-main)] placeholder:text-[var(--color-text-sec)] focus:outline-none focus:border-[var(--color-primary)]"
            />
          </div>

          {/* 5. ACCIONES TOMADAS / PROTOCOLO */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-[var(--color-text-main)] font-sans flex items-center gap-1.5">
              <ShieldAlert className="w-3.5 h-3.5" />
              <span>Acciones Tomadas *</span>
            </label>
            <textarea
              value={accionesTomadas}
              onChange={(e) => setAccionesTomadas(e.target.value)}
              required
              rows={3}
              placeholder="Primeros auxilios, signos vitales o traslado"
              className="w-full p-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-page-bg)] text-xs text-[var(--color-text-main)] placeholder:text-[var(--color-text-sec)] focus:outline-none focus:border-[var(--color-primary)]"
            />
          </div>

          {/* FOTO */}
          <div className="flex items-center gap-3">
            {fotoUrl && (
              <img src={fotoUrl} alt="Foto adjunta del incidente" className="w-20 h-20 object-cover rounded-xl border border-[var(--color-border)]" />
            )}
            <label className={`${BOTON_SECUNDARIO} focus-within:ring-2`}>
              <Camera className="w-4 h-4" />
              {fotoUrl ? 'Cambiar foto' : 'Agregar foto (opcional)'}
              <input type="file" accept="image/*" onChange={(e) => adjuntarFoto(e.target.files?.[0])} className="sr-only" />
            </label>
            {fotoUrl && (
              <button type="button" onClick={() => setFotoUrl(undefined)} className="min-h-[44px] px-2 text-sm font-bold text-[var(--color-alert-text)] hover:underline cursor-pointer">
                Quitar
              </button>
            )}
          </div>

          {/* 6. ESTADO Y NOTIFICACIONES */}
          <div className="p-4 bg-white rounded-2xl border border-[var(--color-border)] space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-0.5">
                <span className="text-xs font-bold text-[var(--color-text-main)] block">Estado Inicial del Caso</span>
              </div>
              <div className="flex items-center gap-2">
                {ESTADOS_INCIDENTE.map((est) => (
                  <button
                    key={est}
                    type="button"
                    onClick={() => setEstadoInicial(est)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                      estadoInicial === est
                        ? 'bg-[var(--color-primary-dark)] text-white border-[var(--color-primary-dark)]'
                        : 'bg-[var(--color-page-bg)] text-[var(--color-text-sec)] border-[var(--color-border)] hover:bg-[var(--color-surface-hover)]'
                    }`}
                  >
                    {est}
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-2 border-t border-[var(--color-border)] space-y-2">
              {/* Notificación a familiar */}
              <label className="flex items-center gap-2.5 cursor-pointer select-none text-xs">
                <input
                  type="checkbox"
                  checked={notificadoFamiliar}
                  onChange={(e) => setNotificadoFamiliar(e.target.checked)}
                  className="rounded border-[var(--color-border)] text-[var(--color-success-text)] focus:ring-[var(--color-success-text)] w-4 h-4 cursor-pointer"
                />
                <span className="text-[var(--color-text-main)] font-medium flex items-center gap-1.5">
                  <HeartHandshake className="w-3.5 h-3.5" />
                  <span>Ya se avisó al acudiente</span>
                </span>
              </label>

              <label className="flex items-center gap-2.5 cursor-pointer select-none text-xs">
                <input
                  type="checkbox"
                  checked={visibleAcudiente}
                  onChange={(e) => setVisibleAcudiente(e.target.checked)}
                  className="w-4 h-4 accent-[var(--color-primary-dark)] cursor-pointer"
                />
                <span className="text-[var(--color-text-main)] font-medium">Visible para la familia</span>
              </label>

              {/* Registro automático en bitácora */}
              <label className="flex items-center gap-2.5 cursor-pointer select-none text-xs">
                <input
                  type="checkbox"
                  checked={registrarEnBitacora}
                  onChange={(e) => setRegistrarEnBitacora(e.target.checked)}
                  className="rounded border-[var(--color-border)] text-[var(--color-primary-dark)] focus:ring-[var(--color-primary-dark)] w-4 h-4 cursor-pointer"
                />
                <span className="text-[var(--color-text-main)] font-medium flex items-center gap-1.5">
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>Agregar una nota en la bitácora del residente</span>
                </span>
              </label>
            </div>
          </div>
        </form>

        {/* Pie del Modal con Botones de Acción */}
        <div className="px-6 py-4 border-t border-[var(--color-border)] bg-white flex items-center justify-between shrink-0">
          <button
            type="button"
            onClick={handleClose}
            disabled={isSubmitting}
            className="px-4 py-2 text-xs font-bold text-[var(--color-text-sec)] hover:text-[var(--color-primary-dark)] hover:bg-[var(--color-page-bg)] rounded-xl transition-colors cursor-pointer border border-[var(--color-border)]"
          >
            Cancelar
          </button>

          <button
            type="button"
            onClick={handleSubmit}
            disabled={isSubmitting}
            className="px-5 py-2.5 bg-[var(--color-alert-text)] hover:bg-[#8B3A31] text-white rounded-xl text-xs font-bold transition-all shadow-xs flex items-center gap-2 cursor-pointer disabled:opacity-50"
          >
            {isSubmitting ? (
              <>
                <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>Registrando Incidente...</span>
              </>
            ) : (
              <>
                <ShieldAlert className="w-4 h-4" />
                <span>Guardar y Registrar Incidente</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
