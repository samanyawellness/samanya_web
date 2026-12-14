import React, { useState } from 'react';
import { useAdmin } from '../../context/AdminContext';
import { useUnsavedClose } from '../../hooks/useUnsavedClose';
import { X, UserCheck, Briefcase, Camera } from 'lucide-react';
import { subirFotoTalentoHumano } from '../../services/driveService';
import { limpiarIdentificacion } from '../../utils/formatters';
import { AREAS_TRABAJO, TIPOS_CONTRATO, TIPOS_IDENTIFICACION, TURNOS_HABITUALES } from '../../data/catalogos';

export const RegisterWorkerModal: React.FC = () => {
  const { isRegisterWorkerOpen, setIsRegisterWorkerOpen, registrarTrabajador, activeSede, showAlert } = useAdmin();

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [fotoPreview, setFotoPreview] = useState<string | undefined>(undefined);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  // Form State
  const [formData, setFormData] = useState({
    tipoIdentificacion: 'CC',
    identificacion: '',
    nombres: '',
    apellidos: '',
    cargo: 'Cuidador(a) Gerontológico',
    area: 'Cuidado Asistencial' as const,
    unidadAsignada: 'Piso 1',
    telefono: '',
    email: '',
    tipoContrato: 'Término Indefinido' as const,
    eps: '',
    arl: '',
    estado: 'Activo' as 'Activo' | 'En Permiso' | 'Inactivo',
    turnoHabitual: TURNOS_HABITUALES[0]
  });

  const [hasEdited, setHasEdited] = useState(false);

  const handleClose = useUnsavedClose(hasEdited, () => {
    setHasEdited(false);
    setIsRegisterWorkerOpen(false);
  });

  if (!isRegisterWorkerOpen) return null;

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setFotoPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.nombres || !formData.apellidos || !formData.identificacion || !formData.telefono) {
      showAlert('Por favor complete los campos obligatorios del trabajador.', 'Revise los datos', 'warning');
      return;
    }

    setIsSubmitting(true);
    try {
      let avatarFinalUrl = fotoPreview || '';
      let idArchivoFotoPerfilFinal: number | undefined = undefined;

      // Si se seleccionó archivo físico, ejecutar flujo Google Drive y PKGLN_ARCHIVOS
      if (selectedFile) {
        try {
          const uploadRes = await subirFotoTalentoHumano({
            file: selectedFile,
            idUsuario: Math.floor(Math.random() * 9000) + 1000,
            identificacion: limpiarIdentificacion(formData.identificacion),
            idCentro: activeSede.id,
            nombreSede: activeSede?.nombre || 'Sede Central Bogotá',
            nombreCompleto: `${formData.nombres} ${formData.apellidos}`.trim()
          });
          if (uploadRes.avatarUrl) {
            avatarFinalUrl = uploadRes.avatarUrl;
            idArchivoFotoPerfilFinal = uploadRes.idArchivo;
          }
        } catch (uploadErr) {
          console.warn('Carga a Google Drive / PKGLN_ARCHIVOS en modo local:', uploadErr);
        }
      }

      await registrarTrabajador({
        idCentro: activeSede.id,
        tipoIdentificacion: formData.tipoIdentificacion,
        identificacion: limpiarIdentificacion(formData.identificacion),
        nombres: formData.nombres,
        apellidos: formData.apellidos,
        cargo: formData.cargo,
        area: formData.area,
        unidadAsignada: formData.unidadAsignada,
        telefono: formData.telefono,
        email: formData.email,
        tipoContrato: formData.tipoContrato,
        eps: formData.eps,
        arl: formData.arl,
        estado: formData.estado,
        turnoHabitual: formData.turnoHabitual,
        avatarUrl: avatarFinalUrl,
        idArchivoFotoPerfil: idArchivoFotoPerfilFinal
      });

      setHasEdited(false);
      setIsRegisterWorkerOpen(false);
      setFotoPreview(undefined);
      setSelectedFile(null);
      setFormData({
        tipoIdentificacion: 'CC',
        identificacion: '',
        nombres: '',
        apellidos: '',
        cargo: 'Cuidador(a) Gerontológico',
        area: 'Cuidado Asistencial',
        unidadAsignada: 'Piso 1',
        telefono: '',
        email: '',
        tipoContrato: 'Término Indefinido',
        eps: '',
        arl: '',
        estado: 'Activo',
        turnoHabitual: TURNOS_HABITUALES[0]
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 modal-backdrop animate-in fade-in duration-150">
      <div className="bg-white rounded-2xl max-w-xl w-full border border-[var(--color-border)] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header Modal */}
        <div className="px-5 py-4 bg-[var(--color-card-bg)] text-[var(--color-text-main)] border-b border-[var(--color-border)] flex items-center justify-between shrink-0">
          <h3 className="font-serif text-base font-bold text-[var(--color-text-main)]">
            Registrar Colaborador
          </h3>
          <button
            type="button"
            onClick={handleClose}
            className="w-11 h-11 rounded-full hover:bg-[var(--color-page-bg)] text-[var(--color-text-sec)] flex items-center justify-center transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} onChange={() => setHasEdited(true)} className="p-6 overflow-y-auto flex-1 space-y-4">
          {/* Foto del Trabajador (Opcional) */}
          <div className="p-4 bg-[var(--color-page-bg)] rounded-2xl border border-[var(--color-border)] flex items-center gap-4">
            <div className="relative">
              {fotoPreview ? (
                <img
                  src={fotoPreview}
                  alt="Vista previa colaborador"
                  className="w-16 h-16 rounded-2xl object-cover border-2 border-[var(--color-primary-dark)] shadow-xs"
                />
              ) : (
                <div className="w-16 h-16 rounded-2xl bg-[var(--color-surface-subtle)] flex items-center justify-center text-[var(--color-text-sec)] border border-[var(--color-border)]">
                  <Camera className="w-7 h-7 text-[var(--color-text-sec)]" />
                </div>
              )}
            </div>

            <div className="flex-1">
              <label className="block text-xs font-bold text-[var(--color-text-main)] mb-1">
                Foto del Colaborador <span className="text-[var(--color-text-sec)] font-normal">(Opcional)</span>
              </label>
              <div className="flex items-center gap-2">
                <label className="px-3 py-1.5 bg-white hover:bg-[var(--color-surface-subtle)] border border-[var(--color-border)] rounded-xl text-xs font-semibold text-[var(--color-primary-dark)] cursor-pointer transition-colors inline-flex items-center gap-1.5 shadow-2xs">
                  <Camera className="w-3.5 h-3.5" />
                  <span>{fotoPreview ? 'Cambiar Foto' : 'Seleccionar Archivo'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoUpload}
                    className="hidden"
                  />
                </label>
                {fotoPreview && (
                  <button
                    type="button"
                    onClick={() => setFotoPreview(undefined)}
                    className="px-2.5 py-1.5 text-xs text-[var(--color-alert-text)] hover:bg-[var(--color-alert-bg)] rounded-xl transition-colors cursor-pointer"
                  >
                    Quitar
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-[var(--color-text-main)] mb-1">
                Nombres *
              </label>
              <input
                type="text"
                required
                placeholder="Ej. Sandra Milena"
                value={formData.nombres}
                onChange={(e) => setFormData({ ...formData, nombres: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-page-bg)] text-sm focus:outline-none focus:border-[var(--color-primary)] focus:bg-white"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[var(--color-text-main)] mb-1">
                Apellidos *
              </label>
              <input
                type="text"
                required
                placeholder="Ej. Torres Beltrán"
                value={formData.apellidos}
                onChange={(e) => setFormData({ ...formData, apellidos: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-page-bg)] text-sm focus:outline-none focus:border-[var(--color-primary)] focus:bg-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-[var(--color-text-main)] mb-1">
                Tipo Doc.
              </label>
              <select
                value={formData.tipoIdentificacion}
                onChange={(e) => setFormData({ ...formData, tipoIdentificacion: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-page-bg)] text-sm focus:outline-none focus:border-[var(--color-primary)]"
              >
                {TIPOS_IDENTIFICACION.map((t) => (
                  <option key={t.valor} value={t.valor}>{t.nombre}</option>
                ))}
              </select>
            </div>
            <div className="col-span-2">
              <label className="block text-xs font-bold text-[var(--color-text-main)] mb-1">
                Número de Identificación *
              </label>
              <input
                type="text"
                required
                placeholder="Ej. 1020789456"
                value={formData.identificacion}
                onChange={(e) => setFormData({ ...formData, identificacion: limpiarIdentificacion(e.target.value) })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-page-bg)] text-sm focus:outline-none focus:border-[var(--color-primary)] focus:bg-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-[var(--color-text-main)] mb-1">
                Área *
              </label>
              <select
                value={formData.area}
                onChange={(e) => setFormData({ ...formData, area: e.target.value as any })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-page-bg)] text-sm focus:outline-none focus:border-[var(--color-primary)]"
              >
                {AREAS_TRABAJO.map((o) => (
                  <option key={o} value={o}>{o}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-[var(--color-text-main)] mb-1">
                Cargo *
              </label>
              <input
                type="text"
                required
                placeholder="Ej. Auxiliar de Enfermería"
                value={formData.cargo}
                onChange={(e) => setFormData({ ...formData, cargo: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-page-bg)] text-sm focus:outline-none focus:border-[var(--color-primary)]"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="nuevo-colab-unidad" className="block text-xs font-bold text-[var(--color-text-main)] mb-1">
                Unidad / Piso Asignado
              </label>
              <input
                id="nuevo-colab-unidad"
                type="text"
                placeholder="Ej. Piso 1, Torre A"
                value={formData.unidadAsignada}
                onChange={(e) => setFormData({ ...formData, unidadAsignada: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-page-bg)] text-sm focus:outline-none focus:border-[var(--color-primary)]"
              />
            </div>
            <div>
              <label htmlFor="nuevo-colab-estado" className="block text-xs font-bold text-[var(--color-text-main)] mb-1">
                Estado
              </label>
              <select
                id="nuevo-colab-estado"
                value={formData.estado}
                onChange={(e) => setFormData({ ...formData, estado: e.target.value as typeof formData.estado })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-page-bg)] text-sm focus:outline-none focus:border-[var(--color-primary)]"
              >
                <option value="Activo">Activo</option>
                <option value="En Permiso">En Permiso</option>
                <option value="Inactivo">Inactivo</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-[var(--color-text-main)] mb-1">
                Teléfono Móvil *
              </label>
              <input
                type="text"
                required
                placeholder="311 234 5678"
                value={formData.telefono}
                onChange={(e) => setFormData({ ...formData, telefono: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-page-bg)] text-sm focus:outline-none focus:border-[var(--color-primary)]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[var(--color-text-main)] mb-1">
                Correo Electrónico
              </label>
              <input
                type="email"
                placeholder="colaborador@samanyacare.com"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-page-bg)] text-sm focus:outline-none focus:border-[var(--color-primary)]"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-[var(--color-text-main)] mb-1">
                Tipo de Contrato
              </label>
              <select
                value={formData.tipoContrato}
                onChange={(e) => setFormData({ ...formData, tipoContrato: e.target.value as any })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-page-bg)] text-sm focus:outline-none focus:border-[var(--color-primary)]"
              >
                {TIPOS_CONTRATO.map((o) => (
                  <option key={o} value={o}>{o}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-[var(--color-text-main)] mb-1">
                EPS
              </label>
              <input
                type="text"
                placeholder="Sanitas, Sura..."
                value={formData.eps}
                onChange={(e) => setFormData({ ...formData, eps: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-page-bg)] text-sm focus:outline-none focus:border-[var(--color-primary)]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[var(--color-text-main)] mb-1">
                ARL
              </label>
              <input
                type="text"
                placeholder="Sura, Positiva..."
                value={formData.arl}
                onChange={(e) => setFormData({ ...formData, arl: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-page-bg)] text-sm focus:outline-none focus:border-[var(--color-primary)]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[var(--color-text-main)] mb-1">
              Turno Habitual
            </label>
            <select
              value={formData.turnoHabitual}
              onChange={(e) => setFormData({ ...formData, turnoHabitual: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-page-bg)] text-sm focus:outline-none focus:border-[var(--color-primary)]"
            >
              {TURNOS_HABITUALES.map((o) => (
                <option key={o} value={o}>{o}</option>
              ))}
            </select>
          </div>

          {/* Footer Modal */}
          <div className="pt-4 border-t border-[var(--color-border)] flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={() => setIsRegisterWorkerOpen(false)}
              className="px-4 py-2.5 rounded-xl text-sm font-semibold text-[var(--color-text-sec)] hover:bg-[var(--color-page-bg)] transition-colors cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2.5 bg-[var(--color-primary-dark)] hover:bg-[var(--color-primary-dark)] text-white font-bold rounded-xl text-sm shadow-xs transition-all cursor-pointer disabled:opacity-50"
            >
              {isSubmitting ? 'Guardando...' : 'Registrar Colaborador'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
