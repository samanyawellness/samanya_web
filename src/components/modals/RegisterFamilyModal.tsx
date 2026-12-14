import React, { useEffect, useState } from 'react';
import { useAdmin } from '../../context/AdminContext';
import { useUnsavedClose } from '../../hooks/useUnsavedClose';
import { X, HeartHandshake, MapPin, Camera, Star } from 'lucide-react';
import { limpiarIdentificacion } from '../../utils/formatters';
import { PARENTESCOS, TIPOS_IDENTIFICACION } from '../../data/catalogos';

export const RegisterFamilyModal: React.FC = () => {
  const { isRegisterFamilyOpen, setIsRegisterFamilyOpen, registrarFamiliar, residentes, editingResidente, activeSede, showAlert } = useAdmin();

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [fotoPreview, setFotoPreview] = useState<string | undefined>(undefined);

  // Form State
  const [formData, setFormData] = useState({
    tipoIdentificacion: 'CC',
    identificacion: '',
    nombres: '',
    apellidos: '',
    telefonoPrincipal: '',
    telefonoSecundario: '',
    email: '',
    direccion: '',
    ciudad: 'Bogotá D.C.',
    canalNotificacionPref: 'WhatsApp' as const,
    idResidenteVinculado: 0,
    parentesco: 'Hijo/a',
    esPrincipal: true,
    autorizadoSalidas: false,
    responsablePago: false
  });

  const [hasEdited, setHasEdited] = useState(false);

  const handleClose = useUnsavedClose(hasEdited, () => {
    setHasEdited(false);
    setIsRegisterFamilyOpen(false);
  });

  // Si se abre desde un residente, queda ya elegido; si no, hay que escogerlo
  useEffect(() => {
    if (isRegisterFamilyOpen) {
      setFormData((prev) => ({ ...prev, idResidenteVinculado: editingResidente?.id || 0 }));
    }
  }, [isRegisterFamilyOpen, editingResidente?.id]);

  if (!isRegisterFamilyOpen) return null;

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFotoPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemovePhoto = () => {
    setFotoPreview(undefined);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.nombres?.trim() || !formData.apellidos?.trim() || !formData.telefonoPrincipal?.trim() || !formData.email?.trim()) {
      showAlert('Por favor complete los campos obligatorios del familiar: nombres, apellidos, teléfono y correo electrónico.', 'Revise los datos', 'warning');
      return;
    }

    if (!formData.idResidenteVinculado) {
      showAlert('Por favor seleccione el residente del que será acudiente.', 'Revise los datos', 'warning');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email.trim())) {
      showAlert('Por favor ingrese un correo electrónico válido (ej. nombre@dominio.com).', 'Revise los datos', 'warning');
      return;
    }

    setIsSubmitting(true);
    try {
      await registrarFamiliar({
        tipoIdentificacion: formData.tipoIdentificacion,
        identificacion: limpiarIdentificacion(formData.identificacion).trim(),
        nombres: formData.nombres.trim(),
        apellidos: formData.apellidos.trim(),
        telefonoPrincipal: formData.telefonoPrincipal.trim(),
        telefonoSecundario: formData.telefonoSecundario?.trim(),
        email: formData.email.trim(),
        direccion: formData.direccion,
        ciudad: formData.ciudad || activeSede.ciudad,
        canalNotificacionPref: formData.canalNotificacionPref,
        idResidenteVinculado: formData.idResidenteVinculado && Number(formData.idResidenteVinculado) > 0 ? Number(formData.idResidenteVinculado) : undefined,
        parentesco: formData.parentesco,
        esPrincipal: formData.esPrincipal,
        autorizadoSalidas: formData.autorizadoSalidas,
        responsablePago: formData.responsablePago,
        fotoUrl: fotoPreview,
        residentesAsociados: []
      });

      setHasEdited(false);
      setIsRegisterFamilyOpen(false);
      setFormData({
        tipoIdentificacion: 'CC',
        identificacion: '',
        nombres: '',
        apellidos: '',
        telefonoPrincipal: '',
        telefonoSecundario: '',
        email: '',
        direccion: '',
        ciudad: 'Bogotá D.C.',
        canalNotificacionPref: 'WhatsApp',
        idResidenteVinculado: 0,
        parentesco: 'Hijo/a',
        esPrincipal: true,
        autorizadoSalidas: false,
        responsablePago: false
      });
      setFotoPreview(undefined);
    } catch (err: any) {
      console.warn('[RegisterFamilyModal] No se pudo completar el registro del familiar:', err);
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
            Registrar Acudiente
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
        <form
          onSubmit={handleSubmit}
          onChange={() => setHasEdited(true)}
          autoComplete="off"
          data-lpignore="true"
          data-form-type="other"
          className="p-6 overflow-y-auto flex-1 space-y-4"
        >
          {/* Foto del Familiar (Opcional) */}
          <div className="p-4 bg-[var(--color-page-bg)] rounded-2xl border border-[var(--color-border)] flex items-center gap-4">
            <div className="relative">
              {fotoPreview ? (
                <img
                  src={fotoPreview}
                  alt="Vista previa"
                  className="w-16 h-16 rounded-2xl object-cover border-2 border-[var(--color-border)] shadow-xs"
                />
              ) : (
                <div className="w-16 h-16 rounded-2xl bg-[var(--color-surface-subtle)] flex items-center justify-center text-[var(--color-text-sec)] border border-[var(--color-border)]">
                  <Camera className="w-7 h-7 text-[var(--color-text-sec)]" />
                </div>
              )}
            </div>

            <div className="flex-1">
              <label className="block text-xs font-bold text-[var(--color-text-main)] mb-1">
                Foto del Familiar / Acudiente <span className="text-[var(--color-text-sec)] font-normal">(Opcional)</span>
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
                    onClick={handleRemovePhoto}
                    className="px-2.5 py-1.5 text-xs text-[var(--color-alert-text)] hover:bg-[var(--color-alert-bg)] rounded-xl transition-colors cursor-pointer"
                  >
                    Quitar
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* 1. Nombres y Documento */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-[var(--color-text-main)] mb-1">
                Nombres *
              </label>
              <input
                type="text"
                required
                placeholder="Ej. Mauricio Andrés"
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
                placeholder="Ej. Restrepo Gómez"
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
                Documento de Identidad
              </label>
              <input
                type="text"
                placeholder="Ej. 79345889"
                value={formData.identificacion}
                onChange={(e) => setFormData({ ...formData, identificacion: limpiarIdentificacion(e.target.value) })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-page-bg)] text-sm focus:outline-none focus:border-[var(--color-primary)] focus:bg-white"
              />
            </div>
          </div>

          {/* 2. Contacto */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-[var(--color-text-main)] mb-1">
                Teléfono Principal / WhatsApp *
              </label>
              <input
                type="text"
                required
                placeholder="315 678 1234"
                value={formData.telefonoPrincipal}
                onChange={(e) => setFormData({ ...formData, telefonoPrincipal: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-page-bg)] text-sm focus:outline-none focus:border-[var(--color-primary)] focus:bg-white"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[var(--color-text-main)] mb-1">
                Teléfono Secundario
              </label>
              <input
                type="text"
                placeholder="601 345 6789"
                value={formData.telefonoSecundario}
                onChange={(e) => setFormData({ ...formData, telefonoSecundario: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-page-bg)] text-sm focus:outline-none focus:border-[var(--color-primary)] focus:bg-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[var(--color-text-main)] mb-1 flex items-center justify-between">
              <span>Correo Electrónico *</span>
              <span className="text-xs text-[var(--color-text-sec)] font-semibold">Obligatorio</span>
            </label>
            <input
              type="email"
              required
              placeholder="contacto@correo.com"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className={`w-full px-3.5 py-2.5 rounded-xl border text-sm focus:outline-none ${
                !formData.email?.trim()
                  ? 'border-[var(--color-pending-border)] bg-[var(--color-pending-bg)]/20 focus:border-[var(--color-primary)]'
                  : 'border-[var(--color-border)] bg-[var(--color-page-bg)] focus:border-[var(--color-primary)] focus:bg-white'
              }`}
            />
            <span className="text-xs text-[var(--color-text-sec)] mt-1 block">
              Obligatorio para la cuenta y notificaciones del familiar.
            </span>
          </div>

          {/* 3. Dirección de Residencia */}
          <div className="p-4 bg-[var(--color-page-bg)] border border-[var(--color-border)] rounded-2xl space-y-3">
            <div className="text-xs font-sans font-bold text-[var(--color-text-main)] flex items-center gap-1.5">
              <MapPin className="w-4 h-4" />
              Dirección de Residencia
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-[var(--color-text-main)] mb-1">
                  Dirección
                </label>
                <input
                  type="text"
                  placeholder="Ej. Calle 127 # 19-45 Apto 302"
                  value={formData.direccion}
                  onChange={(e) => setFormData({ ...formData, direccion: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-[var(--color-border)] bg-white text-sm focus:outline-none focus:border-[var(--color-primary)]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[var(--color-text-main)] mb-1">
                  Ciudad
                </label>
                <input
                  type="text"
                  placeholder="Bogotá D.C."
                  value={formData.ciudad}
                  onChange={(e) => setFormData({ ...formData, ciudad: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-[var(--color-border)] bg-white text-sm focus:outline-none focus:border-[var(--color-primary)]"
                />
              </div>
            </div>
          </div>

          {/* 4. Vinculación y Contacto Principal */}
          <div className="p-4 bg-[var(--color-page-bg)] border border-[var(--color-border)] rounded-2xl space-y-3">
            <div className="text-xs font-sans font-bold text-[var(--color-text-main)] ">
              Vinculación a Residente y Rol
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-[var(--color-text-main)] mb-1">
                  Residente Vinculado *
                </label>
                <select
                  value={formData.idResidenteVinculado}
                  onChange={(e) => setFormData({ ...formData, idResidenteVinculado: Number(e.target.value) })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--color-border)] bg-white text-sm focus:outline-none focus:border-[var(--color-primary)]"
                >
                  <option value={0}>Seleccione un residente...</option>
                  {residentes.map((res) => (
                    <option key={res.id} value={res.id}>
                      {res.nombreCompleto} (Hab. {res.habitacion})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-[var(--color-text-main)] mb-1">
                  Parentesco / Relación
                </label>
                <select
                  value={formData.parentesco}
                  onChange={(e) => setFormData({ ...formData, parentesco: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--color-border)] bg-white text-sm focus:outline-none focus:border-[var(--color-primary)]"
                >
                  {PARENTESCOS.map((o) => (
                    <option key={o} value={o}>{o}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
              <div>
                <label className="block text-xs font-bold text-[var(--color-text-main)] mb-1">
                  Canal de Notificación Preferido
                </label>
                <select
                  value={formData.canalNotificacionPref}
                  onChange={(e) => setFormData({ ...formData, canalNotificacionPref: e.target.value as any })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--color-border)] bg-white text-sm focus:outline-none focus:border-[var(--color-primary)]"
                >
                  <option value="WhatsApp">WhatsApp (Inmediato)</option>
                  <option value="Correo">Correo Electrónico</option>
                  <option value="Push App">Notificación Móvil</option>
                  <option value="Llamada">Llamada Telefónica</option>
                </select>
              </div>

              {/* Indicador de Contacto Principal */}
              <div className="flex items-center pt-5">
                <label className="flex items-center gap-2.5 text-xs font-bold text-[var(--color-primary-dark)] cursor-pointer bg-white px-3 py-2 rounded-xl border border-[var(--color-border)] w-full">
                  <input
                    type="checkbox"
                    checked={formData.esPrincipal}
                    onChange={(e) => setFormData({ ...formData, esPrincipal: e.target.checked })}
                    className="w-4 h-4 accent-[var(--color-primary)] rounded"
                  />
                  <Star className={`w-4 h-4 ${formData.esPrincipal ? 'text-[var(--color-text-sec)] fill-current' : 'text-[var(--color-text-sec)]'}`} />
                  <span>Contacto / Acudiente Principal</span>
                </label>
              </div>
            </div>

            <div className="flex flex-wrap gap-4 pt-2 border-t border-[var(--color-border)]/60">
              <label className="flex items-center gap-2 text-xs font-semibold text-[var(--color-primary-dark)] cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.autorizadoSalidas}
                  onChange={(e) => setFormData({ ...formData, autorizadoSalidas: e.target.checked })}
                  className="w-4 h-4 accent-[var(--color-primary)] rounded"
                />
                <span>Autorizado para retirar al residente</span>
              </label>
              <label className="flex items-center gap-2 text-xs font-semibold text-[var(--color-primary-dark)] cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.responsablePago}
                  onChange={(e) => setFormData({ ...formData, responsablePago: e.target.checked })}
                  className="w-4 h-4 accent-[var(--color-primary)] rounded"
                />
                <span>Responsable de pagos/facturación</span>
              </label>
            </div>
          </div>

          {/* Footer Modal */}
          <div className="pt-4 border-t border-[var(--color-border)] flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={() => setIsRegisterFamilyOpen(false)}
              className="px-4 py-2.5 rounded-xl text-sm font-semibold text-[var(--color-text-sec)] hover:bg-[var(--color-page-bg)] transition-colors cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2.5 bg-[var(--color-primary-dark)] hover:bg-[var(--color-primary)] text-white font-bold rounded-xl text-sm shadow-xs transition-all cursor-pointer disabled:opacity-50"
            >
              {isSubmitting ? 'Guardando...' : 'Registrar Familiar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
