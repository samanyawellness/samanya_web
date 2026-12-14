import React, { useState, useEffect } from 'react';
import { useAdmin } from '../../context/AdminContext';
import { useUnsavedClose } from '../../hooks/useUnsavedClose';
import { X, Save, HeartHandshake, Phone, Mail, MapPin, Trash2, Camera, Star, KeyRound } from 'lucide-react';
import { FamiliarAcudiente } from '../../types';
import { limpiarIdentificacion } from '../../utils/formatters';
import {
  PARENTESCOS,
  TIPOS_IDENTIFICACION,
  normalizarParentesco,
  normalizarTipoIdentificacion
} from '../../data/catalogos';
import { AvisoSinConexion } from '../common/AvisoSinConexion';
import { AdminResetPasswordPanel } from '../common/AdminResetPasswordPanel';

export const EditFamilyModal: React.FC = () => {
  const {
    editingFamiliar,
    setEditingFamiliar,
    isEditFamiliarOpen,
    setIsEditFamiliarOpen,
    actualizarFamiliar,
    eliminarFamiliar,
    showConfirm,
    showAlert,
    currentUser,
    residentes,
    sincronizarTodoConOracle
  } = useAdmin();

  const [formData, setFormData] = useState<Partial<FamiliarAcudiente>>({});
  const [vinculos, setVinculos] = useState<FamiliarAcudiente['residentesAsociados']>([]);
  const [fotoPreview, setFotoPreview] = useState<string | undefined>(undefined);
  const [loading, setLoading] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (editingFamiliar) {
      setFormData({
        nombres: editingFamiliar.nombres,
        apellidos: editingFamiliar.apellidos,
        tipoIdentificacion: editingFamiliar.tipoIdentificacion,
        identificacion: limpiarIdentificacion(editingFamiliar.identificacion),
        telefonoPrincipal: editingFamiliar.telefonoPrincipal,
        telefonoSecundario: editingFamiliar.telefonoSecundario || '',
        email: editingFamiliar.email,
        direccion: editingFamiliar.direccion || '',
        ciudad: editingFamiliar.ciudad || 'Bogotá D.C.',
        canalNotificacionPref: editingFamiliar.canalNotificacionPref,
        fotoUrl: editingFamiliar.fotoUrl
      });
      setVinculos(
        (editingFamiliar.residentesAsociados || []).map((v) => ({
          ...v,
          parentesco: normalizarParentesco(v.parentesco),
          esPrincipal: Boolean(v.esPrincipal),
          autorizadoSalidas: Boolean(v.autorizadoSalidas),
          responsablePago: Boolean(v.responsablePago)
        }))
      );
      setFotoPreview(editingFamiliar.fotoUrl);
      setHasEdited(false);
    }
  }, [editingFamiliar]);

  const [hasEdited, setHasEdited] = useState(false);

  const doClose = () => {
    setIsEditFamiliarOpen(false);
    setEditingFamiliar(null);
    setHasEdited(false);
  };

  const handleClose = useUnsavedClose(hasEdited, doClose);

  if (!isEditFamiliarOpen || !editingFamiliar) return null;

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result as string;
        setFotoPreview(base64);
        setFormData((prev) => ({ ...prev, fotoUrl: base64 }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemovePhoto = () => {
    setFotoPreview(undefined);
    setFormData((prev) => ({ ...prev, fotoUrl: undefined }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.nombres?.trim() || !formData.apellidos?.trim() || !formData.identificacion?.trim() || !formData.telefonoPrincipal?.trim() || !formData.email?.trim()) {
      showAlert('Por favor complete los campos obligatorios: nombres, apellidos, identificación, teléfono y correo electrónico.', 'Campos Requeridos', 'warning');
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email.trim())) {
      showAlert('Por favor ingrese un correo electrónico válido (ej. nombre@dominio.com).', 'Correo Inválido', 'warning');
      return;
    }

    if (vinculos.some((v) => !v.idResidente)) {
      showAlert('Seleccione el residente o quite el vínculo vacío.', 'Residente pendiente', 'warning');
      return;
    }

    setLoading(true);
    try {
      await actualizarFamiliar(editingFamiliar.id, {
        ...formData,
        nombres: formData.nombres.trim(),
        apellidos: formData.apellidos.trim(),
        identificacion: limpiarIdentificacion(formData.identificacion).trim(),
        telefonoPrincipal: formData.telefonoPrincipal.trim(),
        telefonoSecundario: formData.telefonoSecundario?.trim(),
        email: formData.email.trim(),
        fotoUrl: fotoPreview,
        residentesAsociados: vinculos
      });
      doClose();
    } catch (err: any) {
      console.error(err);
      showAlert(`Error al actualizar el familiar:\n${err.message || 'Error al procesar la solicitud'}`, 'Error al Guardar', 'alert');
    } finally {
      setLoading(false);
    }
  };

  const cambiarVinculo = (indice: number, cambio: Partial<FamiliarAcudiente['residentesAsociados'][number]>) => {
    setHasEdited(true);
    setVinculos((prev) => prev.map((v, i) => (i === indice ? { ...v, ...cambio } : v)));
  };

  const handleDelete = async () => {
    const confirmDelete = await showConfirm({
      title: 'Eliminar Familiar / Acudiente',
      message: `¿Está seguro de eliminar al familiar/acudiente ${editingFamiliar.nombreCompleto}?\n\nEsta acción lo desvinculará de los residentes asociados y lo removerá del directorio institucional.`,
      type: 'danger',
      confirmText: 'Sí, Eliminar',
      cancelText: 'Cancelar'
    });
    if (!confirmDelete) return;

    setDeleting(true);
    try {
      await eliminarFamiliar(editingFamiliar.id);
      doClose();
    } catch (err: any) {
      console.error(err);
      showAlert(`Error al eliminar el familiar:\n${err?.message || 'Error en el servidor'}`, 'Error al Eliminar', 'alert');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 modal-backdrop animate-in fade-in duration-150">
      <div className="bg-white rounded-2xl max-w-xl w-full border border-[var(--color-border)] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header Modal */}
        <div className="px-5 py-4 bg-[var(--color-card-bg)] text-[var(--color-text-main)] border-b border-[var(--color-border)] flex items-center justify-between shrink-0">
          <div>
            <h3 className="font-serif text-base font-bold text-[var(--color-text-main)]">
              Editar Información del Acudiente
            </h3>
            <p className="text-xs text-[var(--color-text-sec)] mt-0.5">
              {editingFamiliar.nombreCompleto} • {editingFamiliar.tipoIdentificacion} {editingFamiliar.identificacion}
            </p>
          </div>

          <button
            type="button"
            onClick={handleClose}
            className="w-11 h-11 rounded-full hover:bg-[var(--color-page-bg)] text-[var(--color-text-sec)] flex items-center justify-center transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Formulario */}
        <form onSubmit={handleSubmit} onChange={() => setHasEdited(true)} className="flex-1 overflow-y-auto p-6 space-y-5">
          {/* Foto del Familiar (Opcional) */}
          <div className="p-4 bg-[var(--color-page-bg)] rounded-2xl border border-[var(--color-border)] flex items-center gap-4">
            <div className="relative">
              {fotoPreview ? (
                <img
                  src={fotoPreview}
                  alt={editingFamiliar.nombreCompleto}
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

          {/* Residentes a cargo y permisos: los mismos datos que se piden al registrar */}
          <div className="space-y-3">
            <h4 className="text-sm font-bold text-[var(--color-text-main)] flex items-center gap-1.5">
              <Star className="w-4 h-4" />
              Residentes a cargo
            </h4>
            <AvisoSinConexion parte="vinculoAcudiente" />
            {vinculos.length === 0 && (
              <p className="text-sm text-[var(--color-text-sec)]">Este acudiente no tiene residentes vinculados.</p>
            )}
            {vinculos.map((v, i) => {
              const yaVinculado = (editingFamiliar.residentesAsociados || []).some(
                (o) => o.idResidente === v.idResidente
              );
              return (
                <div
                  key={`${v.idResidente}-${i}`}
                  className="p-4 bg-[var(--color-page-bg)] rounded-2xl border border-[var(--color-border)] space-y-3"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label htmlFor={`vinculo-res-${i}`} className="block text-xs font-bold mb-1">
                        Residente
                      </label>
                      <select
                        id={`vinculo-res-${i}`}
                        value={v.idResidente}
                        disabled={yaVinculado}
                        onChange={(e) => {
                          const res = residentes.find((r) => r.id === Number(e.target.value));
                          cambiarVinculo(i, {
                            idResidente: res?.id || 0,
                            nombreResidente: res?.nombreCompleto || ''
                          });
                        }}
                        className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-[var(--color-border)] bg-white text-sm text-[var(--color-text-main)] focus:outline-none focus:border-[var(--color-primary)] disabled:opacity-70"
                      >
                        {yaVinculado ? (
                          <option value={v.idResidente}>{v.nombreResidente}</option>
                        ) : (
                          <>
                            <option value={0}>Seleccione un residente</option>
                            {residentes
                              .filter((r) => r.id === v.idResidente || !vinculos.some((o) => o.idResidente === r.id))
                              .map((r) => (
                                <option key={r.id} value={r.id}>
                                  {r.nombreCompleto} (Hab. {r.habitacion})
                                </option>
                              ))}
                          </>
                        )}
                      </select>
                    </div>
                    <div>
                      <label htmlFor={`vinculo-par-${i}`} className="block text-xs font-bold mb-1">
                        Parentesco
                      </label>
                      <select
                        id={`vinculo-par-${i}`}
                        value={v.parentesco}
                        onChange={(e) => cambiarVinculo(i, { parentesco: e.target.value })}
                        className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-[var(--color-border)] bg-white text-sm text-[var(--color-text-main)] focus:outline-none focus:border-[var(--color-primary)]"
                      >
                        {!(PARENTESCOS as readonly string[]).includes(v.parentesco) && (
                          <option value={v.parentesco}>{v.parentesco}</option>
                        )}
                        {PARENTESCOS.map((p) => (
                          <option key={p} value={p}>{p}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-x-5 gap-y-1">
                    {(
                      [
                        ['esPrincipal', 'Acudiente principal'],
                        ['autorizadoSalidas', 'Autorizado para retirar al residente'],
                        ['responsablePago', 'Responsable de pagos']
                      ] as const
                    ).map(([campo, texto]) => (
                      <label key={campo} className="min-h-[44px] flex items-center gap-2 text-sm cursor-pointer">
                        <input
                          type="checkbox"
                          checked={v[campo]}
                          onChange={(e) => cambiarVinculo(i, { [campo]: e.target.checked })}
                          className="w-5 h-5 accent-[var(--color-primary-dark)]"
                        />
                        <span>{texto}</span>
                      </label>
                    ))}
                  </div>
                  {!yaVinculado && (
                    <button
                      type="button"
                      onClick={() => setVinculos((prev) => prev.filter((_, j) => j !== i))}
                      className="min-h-[44px] text-sm font-bold text-[var(--color-alert-text)] hover:underline cursor-pointer"
                    >
                      Quitar este vínculo
                    </button>
                  )}
                </div>
              );
            })}
            <button
              type="button"
              onClick={() => {
                setHasEdited(true);
                setVinculos((prev) => [
                  ...prev,
                  {
                    idResidente: 0,
                    nombreResidente: '',
                    parentesco: 'Hijo/a',
                    esPrincipal: false,
                    autorizadoSalidas: false,
                    responsablePago: false
                  }
                ]);
              }}
              disabled={vinculos.some((v) => !v.idResidente)}
              className="min-h-[44px] px-4 py-2 rounded-xl border border-[var(--color-border)] bg-white hover:bg-[var(--color-page-bg)] text-sm font-bold text-[var(--color-primary-dark)] cursor-pointer disabled:opacity-50"
            >
              Vincular otro residente
            </button>
          </div>

          {/* 1. Nombres y Documento */}
          <div>
            <h4 className="text-xs font-bold font-sans text-[var(--color-text-main)] mb-3 flex items-center gap-1.5">
              <HeartHandshake className="w-4 h-4" />
              1. Identificación y Nombres
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-[var(--color-text-main)] mb-1">
                  Nombres *
                </label>
                <input
                  type="text"
                  required
                  value={formData.nombres || ''}
                  onChange={(e) => setFormData({ ...formData, nombres: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-page-bg)] text-xs font-semibold text-[var(--color-text-main)] focus:outline-none focus:border-[var(--color-primary)]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[var(--color-text-main)] mb-1">
                  Apellidos *
                </label>
                <input
                  type="text"
                  required
                  value={formData.apellidos || ''}
                  onChange={(e) => setFormData({ ...formData, apellidos: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-page-bg)] text-xs font-semibold text-[var(--color-text-main)] focus:outline-none focus:border-[var(--color-primary)]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[var(--color-text-main)] mb-1">
                  Tipo Doc
                </label>
                <select
                  value={normalizarTipoIdentificacion(formData.tipoIdentificacion)}
                  onChange={(e) => setFormData({ ...formData, tipoIdentificacion: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-page-bg)] text-xs font-semibold text-[var(--color-text-main)] focus:outline-none"
                >
                  {TIPOS_IDENTIFICACION.map((t) => (
                    <option key={t.valor} value={t.valor}>{t.nombre}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-[var(--color-text-main)] mb-1">
                  Número Identificación *
                </label>
                <input
                  type="text"
                  required
                  value={formData.identificacion || ''}
                  onChange={(e) => setFormData({ ...formData, identificacion: limpiarIdentificacion(e.target.value) })}
                  className="w-full px-3 py-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-page-bg)] text-xs font-semibold text-[var(--color-text-main)] focus:outline-none focus:border-[var(--color-primary)]"
                />
              </div>
            </div>
          </div>

          {/* 2. Canales de Contacto */}
          <div className="pt-4 border-t border-[var(--color-border)]">
            <h4 className="text-xs font-bold font-sans text-[var(--color-text-main)] mb-3 flex items-center gap-1.5">
              <Phone className="w-4 h-4" />
              2. Canales de Contacto y Notificación
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-[var(--color-text-main)] mb-1">
                  Teléfono Principal (Móvil/WhatsApp) *
                </label>
                <input
                  type="tel"
                  required
                  value={formData.telefonoPrincipal || ''}
                  onChange={(e) => setFormData({ ...formData, telefonoPrincipal: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-page-bg)] text-xs font-semibold text-[var(--color-text-main)] focus:outline-none focus:border-[var(--color-primary)]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[var(--color-text-main)] mb-1">
                  Teléfono Secundario
                </label>
                <input
                  type="tel"
                  value={formData.telefonoSecundario || ''}
                  onChange={(e) => setFormData({ ...formData, telefonoSecundario: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-page-bg)] text-xs font-semibold text-[var(--color-text-main)] focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-[var(--color-text-main)] mb-1 flex items-center justify-between">
                  <span>Correo Electrónico *</span>
                  <span className="text-xs text-[var(--color-text-sec)] font-semibold">Obligatorio</span>
                </label>
                <input
                  type="email"
                  required
                  value={formData.email || ''}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className={`w-full px-3 py-2 rounded-xl border text-xs font-semibold text-[var(--color-primary-dark)] focus:outline-none ${
                    !formData.email?.trim()
                      ? 'border-[var(--color-pending-border)] bg-[var(--color-pending-bg)]/20 focus:border-[var(--color-primary)]'
                      : 'border-[var(--color-border)] bg-[var(--color-page-bg)] focus:border-[var(--color-primary)]'
                  }`}
                />
                <span className="text-xs text-[var(--color-text-sec)] mt-0.5 block">
                  Requerido para la cuenta y notificaciones del familiar.
                </span>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-[var(--color-text-main)] mb-1">
                  Canal Preferido de Notificación
                </label>
                <select
                  value={formData.canalNotificacionPref || 'WhatsApp'}
                  onChange={(e) => setFormData({ ...formData, canalNotificacionPref: e.target.value as 'WhatsApp' | 'Correo' | 'Push App' | 'Llamada' })}
                  className="w-full px-3 py-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-page-bg)] text-xs font-semibold text-[var(--color-text-main)] focus:outline-none"
                >
                  <option value="WhatsApp">WhatsApp (Reportes y Signos)</option>
                  <option value="Correo">Correo Electrónico</option>
                  <option value="Push App">Notificación App Móvil</option>
                  <option value="Llamada">Llamada Telefónica</option>
                </select>
              </div>
            </div>
          </div>

          {/* 3. Domicilio */}
          <div className="pt-4 border-t border-[var(--color-border)]">
            <h4 className="text-xs font-bold font-sans text-[var(--color-text-main)] mb-3 flex items-center gap-1.5">
              <MapPin className="w-4 h-4" />
              3. Dirección de Residencia
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-[var(--color-text-main)] mb-1">
                  Dirección
                </label>
                <input
                  type="text"
                  value={formData.direccion || ''}
                  onChange={(e) => setFormData({ ...formData, direccion: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-page-bg)] text-xs font-semibold text-[var(--color-text-main)] focus:outline-none focus:border-[var(--color-primary)]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[var(--color-text-main)] mb-1">
                  Ciudad
                </label>
                <input
                  type="text"
                  value={formData.ciudad || ''}
                  onChange={(e) => setFormData({ ...formData, ciudad: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-page-bg)] text-xs font-semibold text-[var(--color-text-main)] focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* 4. Acceso y Contraseña */}
          <div className="pt-4 border-t border-[var(--color-border)]">
            <h4 className="text-xs font-bold font-sans text-[var(--color-text-main)] mb-3 flex items-center gap-1.5">
              <KeyRound className="w-4 h-4" />
              4. Acceso y Contraseña
            </h4>
            <AdminResetPasswordPanel
              idUsuario={editingFamiliar.idUsuario}
              username={editingFamiliar.username}
              nombreCompleto={editingFamiliar.nombreCompleto}
              idOrganizacion={currentUser?.idOrganizacion}
              tipoEntidad="ACUDIENTE"
              idEntidad={editingFamiliar.id}
              idUsuarioAdmin={currentUser?.id}
              onAccesoCreado={(newIdUsuario, newUsername) => {
                setEditingFamiliar({
                  ...editingFamiliar,
                  idUsuario: newIdUsuario,
                  username: newUsername
                });
                sincronizarTodoConOracle(true);
              }}
            />
          </div>

          {/* Footer de Acciones con Botón de Eliminar */}
          <div className="pt-4 border-t border-[var(--color-border)] flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={handleDelete}
              disabled={deleting || loading}
              className="flex items-center gap-1.5 px-4 py-2 bg-[var(--color-alert-bg)] hover:bg-[var(--color-alert-bg)] text-[var(--color-alert-text)] font-bold rounded-xl text-xs transition-colors cursor-pointer border border-[var(--color-alert-text)] disabled:opacity-50"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>{deleting ? 'Eliminando...' : 'Eliminar Familiar'}</span>
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleClose}
                className="px-4 py-2 text-xs font-bold text-[var(--color-text-sec)] hover:text-[var(--color-primary-dark)] rounded-xl cursor-pointer"
              >
                Cancelar
              </button>

              <button
                type="submit"
                disabled={loading || deleting}
                className="flex items-center gap-2 px-5 py-2.5 bg-[var(--color-primary-dark)] hover:bg-[var(--color-primary)] text-white font-bold rounded-xl text-xs shadow-xs transition-all cursor-pointer disabled:opacity-50"
              >
                <span>{loading ? 'Guardando...' : 'Guardar Cambios'}</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
