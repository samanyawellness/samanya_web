import React, { useState } from 'react';
import {
  X,
  FileText,
  FileCheck2,
  ExternalLink,
  Download,
  Calendar,
  User,
  ShieldCheck,
  FolderOpen,
  Image as ImageIcon,
  AlertCircle
} from 'lucide-react';
import { PermisoAusencia } from '../../types';

interface LeaveAttachmentModalProps {
  permiso: PermisoAusencia | null;
  onClose: () => void;
}

export const LeaveAttachmentModal: React.FC<LeaveAttachmentModalProps> = ({
  permiso,
  onClose
}) => {
  if (!permiso || !permiso.soporteUrl) return null;

  const fileName = permiso.soporteUrl.split('/').pop() || permiso.soporteUrl;
  const isImage = /\.(jpg|jpeg|png|webp|gif)$/i.test(fileName);
  const isPdf = /\.pdf$/i.test(fileName);

  // Extraer ID de archivo en Google Drive si está presente
  let driveFileId = '';
  if (permiso.driveUrl) {
    const match = permiso.driveUrl.match(/id=([a-zA-Z0-9_-]+)/) || permiso.driveUrl.match(/\/d\/([a-zA-Z0-9_-]+)/);
    if (match) {
      driveFileId = match[1];
    }
  }

  // Fuentes ordenadas para visualización embebida:
  // 1. Copia local servida por Vite (sin bloqueos CORS ni cookies de terceros)
  // 2. CDN de Google lh3 si existe driveFileId
  // 3. URL directa de driveUrl
  const localUrl = `/uploads/talento_humano/${fileName}`;
  const googleCdnUrl = driveFileId ? `https://lh3.googleusercontent.com/d/${driveFileId}` : '';
  const externalDriveUrl = permiso.driveUrl || '';

  const candidateUrls: string[] = [
    localUrl,
    googleCdnUrl,
    externalDriveUrl
  ].filter((u): u is string => Boolean(u && u.trim()));

  const [currentUrlIndex, setCurrentUrlIndex] = useState(0);
  const [loadError, setLoadError] = useState(false);

  const currentDisplayUrl = candidateUrls[currentUrlIndex] || localUrl;
  const openExternalUrl = externalDriveUrl || localUrl;

  const rutaDrive =
    permiso.rutaDrive ||
    `Samanya/Talento_humano/${permiso.idTrabajador}_DOC/${fileName}`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60  overflow-y-auto animate-in fade-in duration-150">
      <div className="bg-white rounded-2xl border border-[var(--color-border)] shadow-2xl max-w-3xl w-full overflow-hidden my-6 flex flex-col max-h-[90vh]">
        {/* Cabecera */}
        <div className="px-5 py-4 bg-[var(--color-card-bg)] text-[var(--color-text-main)] border-b border-[var(--color-border)] flex items-center justify-between shrink-0">
          <div>
            <h3 className="font-serif font-bold text-base text-[var(--color-text-main)] leading-tight">
              Soporte Adjunto de Novedad Laboral
            </h3>
            <p className="text-xs text-[var(--color-text-sec)] mt-0.5">
              {permiso.nombreTrabajador} • {permiso.tipo}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-11 h-11 rounded-full hover:bg-[var(--color-page-bg)] text-[var(--color-text-sec)] flex items-center justify-center transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Ficha de Metadatos y Trazabilidad */}
        <div className="p-4 bg-[var(--color-page-bg)] border-b border-[var(--color-border)] grid grid-cols-1 md:grid-cols-2 gap-3 text-xs shrink-0">
          <div className="space-y-1">
            <div className="flex items-center gap-1.5 text-[var(--color-text-sec)]">
              <User className="w-3.5 h-3.5 text-[var(--color-primary-dark)]" />
              <span className="font-bold text-[var(--color-primary-dark)]">Colaborador:</span>
              <span>{permiso.nombreTrabajador} ({permiso.area})</span>
            </div>
            <div className="flex items-center gap-1.5 text-[var(--color-text-sec)]">
              <Calendar className="w-3.5 h-3.5 text-[var(--color-accent)]" />
              <span className="font-bold text-[var(--color-primary-dark)]">Vigencia:</span>
              <span>{permiso.fechaInicio} al {permiso.fechaFin}</span>
            </div>
            <div className="text-[11px] text-[var(--color-text-sec)]">
              <strong>Motivo:</strong> {permiso.motivo}
            </div>
          </div>

          <div className="space-y-1 p-2.5 bg-white rounded-xl border border-[var(--color-border)] text-[11px]">
            <div className="flex items-center gap-1.5 text-[var(--color-primary)] font-sans font-semibold truncate">
              <FolderOpen className="w-3.5 h-3.5 text-[var(--color-primary)] shrink-0" />
              <span className="truncate" title={rutaDrive}>
                {rutaDrive}
              </span>
            </div>
            <div className="flex items-center justify-between text-[var(--color-text-sec)] font-sans">
              <span className="flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-[var(--color-success-text)]" />
                Tabla: <strong>SMY_ARCHIVOS</strong>
              </span>
              <span className="px-2 py-0.5 rounded bg-[var(--color-success-bg)] text-[var(--color-success-text)] font-bold">
                {permiso.estado}
              </span>
            </div>
          </div>
        </div>

        {/* Área del Visor de Archivo */}
        <div className="flex-1 p-6 overflow-y-auto bg-[var(--color-text-main)]/5 flex flex-col items-center justify-center min-h-[320px]">
          {isImage ? (
            !loadError ? (
              <div className="max-w-full max-h-[500px] rounded-2xl overflow-hidden shadow-lg border border-[var(--color-border)] bg-white p-2">
                <img
                  src={currentDisplayUrl}
                  alt={fileName}
                  className="max-h-[460px] w-auto object-contain mx-auto rounded-xl"
                  onError={() => {
                    if (currentUrlIndex + 1 < candidateUrls.length) {
                      setCurrentUrlIndex((prev) => prev + 1);
                    } else {
                      setLoadError(true);
                    }
                  }}
                />
              </div>
            ) : (
              <div className="text-center p-8 bg-white rounded-2xl border border-[var(--color-border)] shadow-xs space-y-3 max-w-md w-full">
                <div className="w-16 h-16 rounded-2xl bg-[var(--color-primary)]/10 text-[var(--color-primary)] flex items-center justify-center mx-auto">
                  <ImageIcon className="w-8 h-8" />
                </div>
                <div>
                  <h4 className="font-serif font-bold text-base text-[var(--color-primary-dark)]">
                    {fileName}
                  </h4>
                  <p className="text-xs text-[var(--color-text-sec)] mt-1">
                    Archivo gráfico respaldado en Google Drive. Pulse el botón inferior para abrirlo en tamaño completo.
                  </p>
                </div>
              </div>
            )
          ) : isPdf ? (
            <div className="w-full h-[450px] bg-white rounded-2xl border border-[var(--color-border)] shadow-xs flex flex-col overflow-hidden">
              <div className="px-4 py-2 bg-[var(--color-page-bg)] border-b border-[var(--color-border)] flex items-center justify-between text-xs">
                <div className="flex items-center gap-2 font-sans text-[var(--color-primary-dark)] font-bold">
                  <FileText className="w-4 h-4 text-[var(--color-alert-text)]" />
                  <span>{fileName}</span>
                </div>
                <span className="text-[11px] text-[var(--color-text-sec)]">Documento PDF</span>
              </div>
              <iframe
                src={`${driveFileId ? `https://drive.google.com/file/d/${driveFileId}/preview` : localUrl}#toolbar=0`}
                title={fileName}
                className="w-full flex-1 border-0"
              />
            </div>
          ) : (
            <div className="text-center p-8 bg-white rounded-2xl border border-[var(--color-border)] shadow-xs space-y-3 max-w-md w-full">
              <div className="w-16 h-16 rounded-2xl bg-[var(--color-primary)]/10 text-[var(--color-primary)] flex items-center justify-center mx-auto">
                <FileText className="w-8 h-8" />
              </div>
              <div>
                <h4 className="font-serif font-bold text-base text-[var(--color-primary-dark)]">
                  {fileName}
                </h4>
                <p className="text-xs text-[var(--color-text-sec)] mt-1">
                  Archivo de soporte adjuntado y respaldado en Google Drive y tabla SMY_ARCHIVOS
                </p>
              </div>
              <div className="p-2.5 bg-[var(--color-page-bg)] rounded-xl border border-[var(--color-border)] text-[11px] font-sans text-[var(--color-primary)] text-left">
                {rutaDrive}
              </div>
            </div>
          )}
        </div>

        {/* Pie del Modal con Acciones */}
        <div className="px-6 py-4 bg-white border-t border-[var(--color-border)] flex items-center justify-between shrink-0">
          <div className="text-xs font-sans text-[var(--color-text-sec)]">
            Archivo: <strong className="text-[var(--color-primary-dark)]">{fileName}</strong>
          </div>

          <div className="flex items-center gap-3">
            <a
              href={openExternalUrl}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-2 px-4 py-2 bg-[var(--color-primary-dark)] hover:bg-[var(--color-primary-dark)] text-white font-bold rounded-xl text-xs transition-colors cursor-pointer shadow-xs"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Abrir Archivo Completo</span>
            </a>

            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-[var(--color-border)] text-xs font-bold text-[var(--color-text-sec)] hover:bg-[var(--color-page-bg)] rounded-xl transition-colors cursor-pointer"
            >
              Cerrar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
