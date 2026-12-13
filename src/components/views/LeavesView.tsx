import { usePersistedViewState } from '../../hooks/usePersistedViewState';
import React, { useState } from 'react';
import { useAdmin } from '../../context/AdminContext';
import {
  FileCheck2,
  CheckCircle2,
  XCircle,
  Clock,
  Calendar,
  User,
  AlertCircle,
  PlusCircle,
  Search,
  Filter,
  Paperclip,
  Eye,
  FolderOpen,
  ExternalLink,
  FileText
} from 'lucide-react';
import { LeaveAttachmentModal } from '../modals/LeaveAttachmentModal';
import { PermisoAusencia } from '../../types';

export const LeavesView: React.FC = () => {
  const {
    permisos,
    aprobarPermiso,
    rechazarPermiso,
    activeSede,
    setIsRegisterLeaveOpen
  } = useAdmin();

  const [selectedPermisoId, setSelectedPermisoId] = useState<number | null>(null);
  const [comentario, setComentario] = useState('');
  const [actionType, setActionType] = useState<'aprobar' | 'rechazar' | null>(null);
  const [filtroEstado, setFiltroEstado] = usePersistedViewState<'Todos' | 'Pendiente' | 'Aprobado' | 'Rechazado'>('permisos.filtroEstado', 'Todos');
  const [busqueda, setBusqueda] = usePersistedViewState('permisos.busqueda', '');
  const [selectedPermisoAttachment, setSelectedPermisoAttachment] = useState<PermisoAusencia | null>(null);

  const permisosFiltrados = permisos.filter((permiso) => {
    if (filtroEstado !== 'Todos' && permiso.estado !== filtroEstado) {
      return false;
    }
    if (busqueda.trim()) {
      const q = busqueda.toLowerCase();
      const matchNombre = permiso.nombreTrabajador.toLowerCase().includes(q);
      const matchTipo = permiso.tipo.toLowerCase().includes(q);
      const matchMotivo = permiso.motivo.toLowerCase().includes(q);
      const matchArea = permiso.area.toLowerCase().includes(q);
      return matchNombre || matchTipo || matchMotivo || matchArea;
    }
    return true;
  });

  const handleAction = async () => {
    if (!selectedPermisoId || !actionType) return;

    try {
      if (actionType === 'aprobar') {
        await aprobarPermiso(selectedPermisoId, comentario || 'Aprobado por administración.');
      } else {
        if (!comentario.trim()) {
          alert('Por favor especifique el motivo del rechazo.');
          return;
        }
        await rechazarPermiso(selectedPermisoId, comentario.trim());
      }
    } catch (err) {
      console.error('Error al procesar acción de permiso:', err);
    } finally {
      setSelectedPermisoId(null);
      setActionType(null);
      setComentario('');
    }
  };

  return (
    <div className="space-y-6">
      {/* Encabezado con Botón de Registro */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h2 className="font-serif font-bold text-2xl text-[var(--color-text-main)]">
          Permisos
        </h2>

        <button
          type="button"
          onClick={() => setIsRegisterLeaveOpen(true)}
          className="min-h-[44px] flex items-center justify-center gap-2 px-4 py-2 bg-[var(--color-primary-dark)] hover:bg-[var(--color-primary)] text-white font-bold rounded-xl text-xs transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Registrar Permiso</span>
        </button>
      </div>

      {/* Barra de Filtros y Búsqueda */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-4 bg-white rounded-2xl border border-[var(--color-border)]">
        <div className="flex items-center gap-2 flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-[var(--color-text-sec)]" />
          <input
            type="text"
            placeholder="Buscar por colaborador, área, tipo o motivo..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            className="w-full text-xs text-[var(--color-primary-dark)] bg-transparent focus:outline-none placeholder:text-[var(--color-text-sec)]"
          />
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-[var(--color-primary-dark)] font-sans">ESTADO:</span>
          <div className="flex items-center gap-1">
            {(['Todos', 'Pendiente', 'Aprobado', 'Rechazado'] as const).map((est) => (
              <button
                key={est}
                type="button"
                onClick={() => setFiltroEstado(est)}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  filtroEstado === est
                    ? 'bg-[var(--color-primary-dark)] text-[var(--color-page-bg)]'
                    : 'bg-[var(--color-page-bg)] text-[var(--color-text-sec)] hover:bg-[#EAE7DC]'
                }`}
              >
                {est}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Lista de Solicitudes */}
      <div className="space-y-3">
        {permisosFiltrados.map((permiso) => (
          <div
            key={permiso.id}
            className="admin-card p-5 space-y-3 hover:border-[var(--color-primary)]/50 hover:shadow-md transition-all group"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[var(--color-border)] pb-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[var(--color-primary-dark)]/15 flex items-center justify-center text-[var(--color-primary-dark)] border border-[var(--color-primary-dark)]/30 shrink-0">
                  <User className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-serif font-bold text-base text-[var(--color-primary-dark)]">
                    {permiso.nombreTrabajador}
                  </h4>
                  <div className="text-xs text-[var(--color-text-sec)]">
                    Área: <span className="font-bold text-[var(--color-primary)]">{permiso.area}</span> • Solicitado el {permiso.fechaSolicitud}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3">
                {permiso.soporteUrl && (
                  <div className="relative group/soporte">
                    <button
                      type="button"
                      onClick={() => setSelectedPermisoAttachment(permiso)}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[var(--color-primary-dark)]/10 hover:bg-[var(--color-primary)] text-[var(--color-primary)] hover:text-white border border-[var(--color-primary)]/30 hover:border-[var(--color-primary)] text-xs font-bold transition-all shadow-xs cursor-pointer"
                      title="Ver soporte adjunto"
                    >
                      <Paperclip className="w-3.5 h-3.5" />
                      <span>Soporte Adjunto</span>
                      <Eye className="w-3 h-3 ml-0.5" />
                    </button>

                    {/* Popover flotante al pararse sobre el botón de soporte */}
                    <div className="absolute right-0 top-full mt-2 w-80 p-3 bg-white rounded-2xl shadow-xl border border-[var(--color-border)] z-30 hidden group-hover/soporte:block pointer-events-auto transition-all animate-in fade-in zoom-in-95 duration-150">
                      <div className="flex items-center justify-between pb-2 border-b border-[var(--color-border)] text-[11px]">
                        <span className="font-bold text-[var(--color-primary-dark)] flex items-center gap-1">
                          <Paperclip className="w-3 h-3 text-[var(--color-primary)]" />
                          Archivo Adjunto
                        </span>
                        <span className="font-sans text-[10px] px-1.5 py-0.5 rounded bg-[var(--color-primary)]/10 text-[var(--color-primary)] font-semibold">
                          SMY_ARCHIVOS
                        </span>
                      </div>

                      <div className="py-2 space-y-1.5 text-xs">
                        <div className="flex items-center gap-2 font-sans font-bold text-[var(--color-primary-dark)] truncate">
                          <FileText className="w-4 h-4 text-[var(--color-primary)] shrink-0" />
                          <span className="truncate" title={permiso.soporteUrl.split('/').pop() || permiso.soporteUrl}>
                            {permiso.soporteUrl.split('/').pop() || permiso.soporteUrl}
                          </span>
                        </div>
                        <div className="text-[10px] text-[var(--color-text-sec)] font-sans truncate" title={permiso.rutaDrive}>
                          {permiso.rutaDrive || `Samanya/Talento_humano/${permiso.idTrabajador}_DOC`}
                        </div>
                      </div>

                      <div className="pt-2 border-t border-[var(--color-border)] flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedPermisoAttachment(permiso);
                          }}
                          className="flex-1 py-1.5 bg-[var(--color-primary-dark)] hover:bg-[var(--color-primary-dark)] text-white rounded-lg text-xs font-bold flex items-center justify-center gap-1 transition-colors cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Ver Soporte</span>
                        </button>
                        {permiso.driveUrl && (
                          <a
                            href={permiso.driveUrl}
                            target="_blank"
                            rel="noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="p-1.5 border border-[var(--color-border)] hover:bg-[var(--color-page-bg)] text-[var(--color-text-sec)] rounded-lg transition-colors cursor-pointer"
                            title="Abrir en Google Drive"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                <span className="text-xs font-sans font-bold px-2.5 py-1 rounded-lg bg-[var(--color-page-bg)] border border-[var(--color-border)] text-[var(--color-primary-dark)]">
                  {permiso.tipo}
                </span>

                <span
                  className={`text-xs font-bold px-3 py-1 rounded-full ${
                    permiso.estado === 'Aprobado'
                      ? 'bg-[var(--color-success-bg)] text-[var(--color-success-text)]'
                      : permiso.estado === 'Pendiente'
                      ? 'bg-[var(--color-pending-bg)] text-[var(--color-pending-text)]'
                      : 'bg-[var(--color-alert-bg)] text-[var(--color-alert-text)]'
                  }`}
                >
                  {permiso.estado}
                </span>
              </div>
            </div>

            {/* Motivo y Fechas */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
              <div className="col-span-2 space-y-1">
                <span className="text-[var(--color-text-sec)] font-sans uppercase font-bold">Motivo / Justificación:</span>
                <p className="text-[var(--color-text-main)] font-medium">{permiso.motivo}</p>
                {permiso.soporteUrl ? (
                  <div className="pt-2">
                    <div
                      onClick={() => setSelectedPermisoAttachment(permiso)}
                      className="group/attach flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 p-3 rounded-2xl bg-[var(--color-primary)]/5 hover:bg-[var(--color-primary)]/15 border border-[var(--color-primary)]/25 hover:border-[var(--color-primary)] transition-all cursor-pointer shadow-xs"
                      title="Haga clic para previsualizar el documento completo"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-9 h-9 rounded-xl bg-[var(--color-primary-dark)]/15 group-hover/attach:bg-[var(--color-primary)] flex items-center justify-center text-[var(--color-primary)] group-hover/attach:text-white transition-colors shrink-0">
                          <Paperclip className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-xs text-[var(--color-primary)] group-hover/attach:underline truncate">
                              {permiso.soporteUrl.split('/').pop()}
                            </span>
                            <span className="text-[10px] font-sans font-semibold px-2 py-0.5 rounded bg-white text-[var(--color-primary)] border border-[var(--color-primary)]/30">
                              SMY_ARCHIVOS
                            </span>
                          </div>
                          <span className="text-[10px] text-[var(--color-text-sec)] font-sans block truncate mt-0.5">
                            {permiso.rutaDrive || `Samanya/Talento_humano/${permiso.idTrabajador}_DOC`}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-[var(--color-primary)]/30 text-xs font-bold text-[var(--color-primary)] group-hover/attach:bg-[var(--color-primary-dark)] group-hover/attach:text-white transition-all shadow-xs">
                          <Eye className="w-3.5 h-3.5" />
                          <span>Ver Archivo</span>
                        </span>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="pt-1 text-[11px] text-[var(--color-text-sec)] italic flex items-center gap-1.5">
                    <Paperclip className="w-3.5 h-3.5 text-[var(--color-text-sec)]/60" />
                    <span>Sin documento o soporte adjunto</span>
                  </div>
                )}
                {permiso.comentariosAdmin && (
                  <div className="mt-2 p-2 bg-[var(--color-page-bg)] rounded-lg border border-[var(--color-border)] text-[11px] text-[var(--color-text-sec)]">
                    <strong>Nota administración:</strong> {permiso.comentariosAdmin}
                  </div>
                )}
              </div>

              <div className="p-3 bg-[var(--color-page-bg)] rounded-xl border border-[var(--color-border)] flex flex-col justify-center space-y-1">
                <div className="flex items-center gap-2 text-[var(--color-primary-dark)] font-semibold">
                  <Calendar className="w-3.5 h-3.5 text-[var(--color-accent)]" />
                  <span>Desde: <strong>{permiso.fechaInicio}</strong></span>
                </div>
                <div className="flex items-center gap-2 text-[var(--color-primary-dark)] font-semibold">
                  <Calendar className="w-3.5 h-3.5 text-[var(--color-accent)]" />
                  <span>Hasta: <strong>{permiso.fechaFin}</strong></span>
                </div>
              </div>
            </div>

            {/* Acciones de Aprobación */}
            {permiso.estado === 'Pendiente' && (
              <div className="pt-3 border-t border-[var(--color-border)] flex flex-wrap items-center justify-end gap-3">
                {selectedPermisoId === permiso.id ? (
                  <div className="w-full space-y-2 p-3 bg-[var(--color-page-bg)] rounded-xl border border-[var(--color-accent)]">
                    <label className="block text-xs font-bold text-[var(--color-primary-dark)]">
                      {actionType === 'aprobar' ? 'Comentarios de aprobación:' : 'Motivo del rechazo *:'}
                    </label>
                    <input
                      type="text"
                      value={comentario}
                      onChange={(e) => setComentario(e.target.value)}
                      placeholder={
                        actionType === 'aprobar'
                          ? 'Opcional: agregue notas sobre turnos de refuerzo...'
                          : 'Indique por qué se rechaza la solicitud...'
                      }
                      className="w-full px-3 py-1.5 bg-white border border-[var(--color-border)] rounded-lg text-xs focus:outline-none focus:border-[var(--color-accent)]"
                    />
                    <div className="flex items-center justify-end gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => setSelectedPermisoId(null)}
                        className="px-3 py-1.5 text-xs text-[var(--color-text-sec)] hover:text-[var(--color-primary-dark)] font-semibold cursor-pointer"
                      >
                        Cancelar
                      </button>
                      <button
                        type="button"
                        onClick={handleAction}
                        className={`px-4 py-1.5 text-white font-bold rounded-lg text-xs cursor-pointer ${
                          actionType === 'aprobar'
                            ? 'bg-[var(--color-success-text)] hover:bg-[var(--color-success-text)]'
                            : 'bg-[var(--color-alert-text)] hover:bg-[#85372e]'
                        }`}
                      >
                        Confirmar {actionType === 'aprobar' ? 'Aprobación' : 'Rechazo'}
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedPermisoId(permiso.id);
                        setActionType('rechazar');
                        setComentario('');
                      }}
                      className="flex items-center gap-1.5 px-3.5 py-2 bg-[var(--color-alert-bg)] hover:bg-[#f6d2ce] text-[var(--color-alert-text)] font-bold rounded-xl text-xs transition-colors cursor-pointer border border-[var(--color-alert-text)]/30"
                    >
                      <XCircle className="w-4 h-4" />
                      <span>Rechazar</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setSelectedPermisoId(permiso.id);
                        setActionType('aprobar');
                        setComentario('');
                      }}
                      className="flex items-center gap-1.5 px-3.5 py-2 bg-[var(--color-success-bg)] hover:bg-[#cdecd8] text-[var(--color-success-text)] font-bold rounded-xl text-xs transition-colors cursor-pointer border border-[var(--color-success-text)]/30"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Aprobar Permiso</span>
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        ))}

        {permisos.length === 0 && (
          <div className="p-12 text-center bg-white rounded-2xl border border-[var(--color-border)] space-y-2">
            <FileCheck2 className="w-8 h-8 text-[var(--color-text-sec)] mx-auto" />
            <h4 className="font-serif font-bold text-base text-[var(--color-primary-dark)]">
              No hay solicitudes de permiso registradas
            </h4>
          </div>
        )}
      </div>

      {/* Modal visor de soporte adjunto */}
      {selectedPermisoAttachment && (
        <LeaveAttachmentModal
          permiso={selectedPermisoAttachment}
          onClose={() => setSelectedPermisoAttachment(null)}
        />
      )}
    </div>
  );
};
