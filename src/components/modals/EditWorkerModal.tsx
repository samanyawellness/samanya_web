import React, { useState, useEffect } from 'react';
import { useAdmin } from '../../context/AdminContext';
import { useUnsavedClose } from '../../hooks/useUnsavedClose';
import { X, Save, UserCheck, Briefcase, Phone, Mail, Shield, Camera, KeyRound } from 'lucide-react';
import { TrabajadorEmpleado } from '../../types';
import { subirFotoTalentoHumano } from '../../services/driveService';
import { resolverAvatarUrl, obtenerIniciales } from '../../utils/avatarUtils';
import { limpiarIdentificacion } from '../../utils/formatters';
import { AdminResetPasswordPanel } from '../common/AdminResetPasswordPanel';

export const EditWorkerModal: React.FC = () => {
  const {
    editingTrabajador,
    setEditingTrabajador,
    isEditTrabajadorOpen,
    setIsEditTrabajadorOpen,
    actualizarTrabajador,
    activeSede,
    showToast,
    currentUser,
    sincronizarTodoConOracle
  } = useAdmin();

  const [formData, setFormData] = useState<Partial<TrabajadorEmpleado>>({});
  const [fotoPreview, setFotoPreview] = useState<string | undefined>(undefined);
  const [fotoError, setFotoError] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [activeSection, setActiveSection] = useState<'identificacion' | 'operativa' | 'contacto' | 'acceso'>('identificacion');

  useEffect(() => {
    if (editingTrabajador) {
      const esUsuarioActual = Boolean(
        currentUser &&
        (editingTrabajador.id === currentUser.id ||
          editingTrabajador.email?.toLowerCase() === currentUser.email?.toLowerCase())
      );

      const avatarFinal = esUsuarioActual ? currentUser?.avatarUrl : editingTrabajador.avatarUrl;

      setFormData({
        nombres: editingTrabajador.nombres,
        apellidos: editingTrabajador.apellidos,
        tipoIdentificacion: editingTrabajador.tipoIdentificacion,
        identificacion: limpiarIdentificacion(editingTrabajador.identificacion),
        cargo: editingTrabajador.cargo,
        area: editingTrabajador.area,
        unidadAsignada: editingTrabajador.unidadAsignada || '',
        telefono: editingTrabajador.telefono,
        email: editingTrabajador.email,
        tipoContrato: editingTrabajador.tipoContrato,
        eps: editingTrabajador.eps,
        arl: editingTrabajador.arl,
        turnoHabitual: editingTrabajador.turnoHabitual || 'Rotativo',
        estado: editingTrabajador.estado,
        avatarUrl: avatarFinal
      });
      setFotoPreview(avatarFinal);
      setFotoError(false);
      setSelectedFile(null);
      setHasEdited(false);
      setActiveSection('identificacion');
    }
  }, [editingTrabajador, currentUser]);

  const [hasEdited, setHasEdited] = useState(false);

  const doClose = () => {
    setIsEditTrabajadorOpen(false);
    setEditingTrabajador(null);
    setSelectedFile(null);
    setHasEdited(false);
  };

  const handleClose = useUnsavedClose(hasEdited, doClose);

  if (!isEditTrabajadorOpen || !editingTrabajador) return null;

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      setFotoError(false);
      const reader = new FileReader();
      reader.onloadend = () => {
        setFotoPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.nombres?.trim() || !formData.apellidos?.trim() || !formData.identificacion?.trim()) {
      setActiveSection('identificacion');
      showToast('Complete los campos obligatorios de Identificación y Nombres.', 'alert');
      return;
    }
    if (!formData.cargo?.trim()) {
      setActiveSection('operativa');
      showToast('El cargo del colaborador es obligatorio.', 'alert');
      return;
    }
    if (!formData.telefono?.trim()) {
      setActiveSection('contacto');
      showToast('El teléfono móvil es obligatorio.', 'alert');
      return;
    }
    setLoading(true);
    try {
      let avatarFinalUrl = fotoPreview;

      let idArchivoFotoPerfilFinal: number | undefined = editingTrabajador.idArchivoFotoPerfil;

      // Si se cargó un archivo físico, ejecutar el flujo Google Drive + PKGLN_ARCHIVOS
      if (selectedFile) {
        try {
          const uploadRes = await subirFotoTalentoHumano({
            file: selectedFile,
            idUsuario: editingTrabajador.id,
            idEmpleado: editingTrabajador.id,
            identificacion: limpiarIdentificacion(formData.identificacion || editingTrabajador.identificacion),
            idCentro: editingTrabajador.idCentro || activeSede.id,
            nombreSede: activeSede?.nombre || 'Sede Central Bogotá',
            nombreCompleto: `${formData.nombres || editingTrabajador.nombres} ${formData.apellidos || editingTrabajador.apellidos}`.trim()
          });
          if (uploadRes.avatarUrl) {
            avatarFinalUrl = uploadRes.avatarUrl;
            idArchivoFotoPerfilFinal = uploadRes.idArchivo;
            showToast('Fotografía almacenada y registrada exitosamente', 'success');
          }
        } catch (uploadErr: any) {
          console.error('Carga a Google Drive / PKGLN_ARCHIVOS falló:', uploadErr);
          showToast(`Error al subir fotografía: ${uploadErr.message || uploadErr}`, 'alert');
          throw uploadErr;
        }
      }

      await actualizarTrabajador(editingTrabajador.id, {
        ...formData,
        identificacion: limpiarIdentificacion(formData.identificacion || editingTrabajador.identificacion),
        avatarUrl: avatarFinalUrl,
        idArchivoFotoPerfil: idArchivoFotoPerfilFinal
      });
      handleClose();
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 modal-backdrop animate-in fade-in duration-150">
      <div className="bg-white rounded-2xl max-w-4xl w-full border border-[var(--color-border)] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header Modal */}
        <div className="px-5 py-4 bg-[var(--color-card-bg)] text-[var(--color-text-main)] border-b border-[var(--color-border)] flex items-center justify-between shrink-0">
          <h3 className="font-serif text-base font-bold text-[var(--color-text-main)]">
            Editar Información del Colaborador
          </h3>

          <button
            type="button"
            onClick={handleClose}
            className="w-11 h-11 rounded-full hover:bg-[var(--color-page-bg)] text-[var(--color-text-sec)] flex items-center justify-center transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Formulario */}
        <form onSubmit={handleSubmit} onChange={() => setHasEdited(true)} className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Foto del Trabajador (Opcional) */}
          <div className="p-4 bg-[var(--color-page-bg)] rounded-2xl flex items-center gap-4">
            <div className="relative">
              {fotoPreview && !fotoError ? (
                <img
                  src={resolverAvatarUrl(fotoPreview)}
                  alt={editingTrabajador.nombreCompleto}
                  onError={() => setFotoError(true)}
                  className="w-16 h-16 rounded-full object-cover border border-[var(--color-border)]"
                />
              ) : (
                <div className="w-16 h-16 rounded-full bg-[var(--color-special-bg)] text-[var(--color-special-text)] flex items-center justify-center font-serif font-bold text-xl select-none">
                  {obtenerIniciales(formData.nombres, formData.apellidos, editingTrabajador.nombreCompleto)}
                </div>
              )}
            </div>

            <div className="flex-1">
              <label className="block text-xs font-bold text-[var(--color-text-main)] mb-2">
                Foto del Colaborador <span className="text-[var(--color-text-sec)] font-normal">(Opcional)</span>
              </label>
              <div className="flex items-center gap-2">
                <label className="min-h-[38px] px-3 py-1.5 bg-white hover:bg-[var(--color-surface-subtle)] border border-[var(--color-border)] rounded-xl text-xs font-semibold text-[var(--color-text-main)] cursor-pointer transition-colors inline-flex items-center">
                  <span>{fotoPreview && !fotoError ? 'Cambiar Foto' : 'Seleccionar Archivo'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoUpload}
                    className="hidden"
                  />
                </label>
                {fotoPreview && !fotoError && (
                  <button
                    type="button"
                    onClick={() => {
                      setFotoPreview(undefined);
                      setFotoError(false);
                      setSelectedFile(null);
                    }}
                    className="px-2.5 py-1.5 text-xs font-semibold text-[var(--color-alert-text)] bg-[var(--color-alert-bg)] rounded-xl transition-colors cursor-pointer"
                  >
                    Quitar
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Navegación por Pestañas */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-1 p-1 bg-[var(--color-surface-hover)] rounded-2xl border border-[var(--color-border)]">
            {[
              { id: 'identificacion' as const, label: '1. Identificación' },
              { id: 'operativa' as const, label: '2. Asignación y Cargo' },
              { id: 'contacto' as const, label: '3. Contacto y Seg. Social' },
              { id: 'acceso' as const, label: '4. Acceso y Clave' },
            ].map((tab) => {
              const isActive = activeSection === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveSection(tab.id)}
                  className={`flex items-center justify-center px-3 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                    isActive
                      ? 'bg-[var(--color-card-bg)] text-[var(--color-text-main)] shadow-xs'
                      : 'text-[var(--color-text-sec)] hover:text-[var(--color-text-main)]'
                  }`}
                >
                  <span className="truncate">{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* 1. Datos Personales */}
          {activeSection === 'identificacion' && (
          <div>
            <h4 className="text-xs font-bold font-sans text-[var(--color-text-main)] mb-3">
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
                  value={formData.tipoIdentificacion || 'CC'}
                  onChange={(e) => setFormData({ ...formData, tipoIdentificacion: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-page-bg)] text-xs font-semibold text-[var(--color-text-main)] focus:outline-none"
                >
                  <option value="CC">CC - Cédula de Ciudadanía</option>
                  <option value="CE">CE - Cédula de Extranjería</option>
                  <option value="PAS">PAS - Pasaporte</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-[var(--color-text-main)] mb-1">
                  Número de Identificación *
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
          )}

          {/* 2. Rol y Operación */}
          {activeSection === 'operativa' && (
          <div>
            <h4 className="text-xs font-bold font-sans text-[var(--color-text-main)] mb-3">
              2. Asignación Operativa y Cargo
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-[var(--color-text-main)] mb-1">
                  Cargo *
                </label>
                <input
                  type="text"
                  required
                  value={formData.cargo || ''}
                  onChange={(e) => setFormData({ ...formData, cargo: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-page-bg)] text-xs font-semibold text-[var(--color-text-main)] focus:outline-none focus:border-[var(--color-primary)]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[var(--color-text-main)] mb-1">
                  Área Asistencial / Operativa *
                </label>
                <select
                  value={formData.area || 'Enfermería'}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      area: e.target.value as
                        | 'Enfermería'
                        | 'Cuidado Asistencial'
                        | 'Medicina / Especialistas'
                        | 'Nutrición / Cocina'
                        | 'Servicios Generales'
                        | 'Administrativo'
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-page-bg)] text-xs font-semibold text-[var(--color-text-main)] focus:outline-none"
                >
                  <option value="Enfermería">Enfermería</option>
                  <option value="Cuidado Asistencial">Cuidado Asistencial</option>
                  <option value="Medicina / Especialistas">Medicina / Especialistas</option>
                  <option value="Nutrición / Cocina">Nutrición / Cocina</option>
                  <option value="Servicios Generales">Servicios Generales</option>
                  <option value="Administrativo">Administrativo</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-[var(--color-text-main)] mb-1">
                  Unidad / Piso Asignado
                </label>
                <input
                  type="text"
                  value={formData.unidadAsignada || ''}
                  onChange={(e) => setFormData({ ...formData, unidadAsignada: e.target.value })}
                  placeholder="Ej. Piso 1, Torre A"
                  className="w-full px-3 py-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-page-bg)] text-xs font-semibold text-[var(--color-text-main)] focus:outline-none focus:border-[var(--color-primary)]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[var(--color-text-main)] mb-1">
                  Estado del Trabajador
                </label>
                <select
                  value={formData.estado || 'Activo'}
                  onChange={(e) => setFormData({ ...formData, estado: e.target.value as 'Activo' | 'En Permiso' | 'Inactivo' })}
                  className="w-full px-3 py-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-page-bg)] text-xs font-semibold text-[var(--color-text-main)] focus:outline-none"
                >
                  <option value="Activo">Activo</option>
                  <option value="En Permiso">En Permiso</option>
                  <option value="Inactivo">Inactivo</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-[var(--color-text-main)] mb-1">
                  Tipo de Contrato
                </label>
                <select
                  value={formData.tipoContrato || 'Término Indefinido'}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      tipoContrato: e.target.value as
                        | 'Término Indefinido'
                        | 'Término Fijo'
                        | 'Prestación de Servicios'
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-page-bg)] text-xs font-semibold text-[var(--color-text-main)] focus:outline-none"
                >
                  <option value="Término Indefinido">Término Indefinido</option>
                  <option value="Término Fijo">Término Fijo</option>
                  <option value="Prestación de Servicios">Prestación de Servicios</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-[var(--color-text-main)] mb-1">
                  Turno Habitual
                </label>
                <select
                  value={formData.turnoHabitual || 'Rotativo'}
                  onChange={(e) => setFormData({ ...formData, turnoHabitual: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-page-bg)] text-xs font-semibold text-[var(--color-text-main)] focus:outline-none"
                >
                  <option value="Mañana (06:00 - 14:00)">Mañana (06:00 - 14:00)</option>
                  <option value="Tarde (14:00 - 22:00)">Tarde (14:00 - 22:00)</option>
                  <option value="Noche (22:00 - 06:00)">Noche (22:00 - 06:00)</option>
                  <option value="Diurno Administrativo">Diurno Administrativo</option>
                  <option value="Rotativo">Rotativo</option>
                </select>
              </div>
            </div>
          </div>
          )}

          {/* 3. Contacto y Afiliaciones */}
          {activeSection === 'contacto' && (
          <div>
            <h4 className="text-xs font-bold font-sans text-[var(--color-text-main)] mb-3">
              3. Contacto y Seguridad Social
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-[var(--color-text-main)] mb-1">
                  Teléfono Móvil *
                </label>
                <input
                  type="tel"
                  required
                  value={formData.telefono || ''}
                  onChange={(e) => setFormData({ ...formData, telefono: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-page-bg)] text-xs font-semibold text-[var(--color-text-main)] focus:outline-none focus:border-[var(--color-primary)]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[var(--color-text-main)] mb-1">
                  Correo Electrónico
                </label>
                <input
                  type="email"
                  value={formData.email || ''}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-page-bg)] text-xs font-semibold text-[var(--color-text-main)] focus:outline-none focus:border-[var(--color-primary)]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[var(--color-text-main)] mb-1">
                  EPS
                </label>
                <input
                  type="text"
                  value={formData.eps || ''}
                  onChange={(e) => setFormData({ ...formData, eps: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-page-bg)] text-xs font-semibold text-[var(--color-text-main)] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[var(--color-text-main)] mb-1">
                  ARL
                </label>
                <input
                  type="text"
                  value={formData.arl || ''}
                  onChange={(e) => setFormData({ ...formData, arl: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-page-bg)] text-xs font-semibold text-[var(--color-text-main)] focus:outline-none"
                />
              </div>
            </div>
          </div>
          )}

          {/* 4. Acceso y Clave */}
          {activeSection === 'acceso' && (
            <div>
              <h4 className="text-xs font-bold font-sans text-[var(--color-text-main)] mb-3">
                4. Acceso y Contraseña del Sistema
              </h4>
              <AdminResetPasswordPanel
                idUsuario={editingTrabajador.idUsuario}
                username={editingTrabajador.username}
                nombreCompleto={editingTrabajador.nombreCompleto}
                idOrganizacion={currentUser?.idOrganizacion}
                tipoEntidad="EMPLEADO"
                idEntidad={editingTrabajador.id}
                idUsuarioAdmin={currentUser?.id}
                onAccesoCreado={(newIdUsuario, newUsername) => {
                  setEditingTrabajador({
                    ...editingTrabajador,
                    idUsuario: newIdUsuario,
                    username: newUsername
                  });
                  sincronizarTodoConOracle(true);
                }}
              />
            </div>
          )}

          {/* Footer de Acciones */}
          <div className="pt-4 border-t border-[var(--color-border)] flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={handleClose}
              className="px-4 py-2 text-xs font-bold text-[var(--color-text-sec)] hover:text-[var(--color-text-main)] rounded-xl cursor-pointer"
            >
              Cancelar
            </button>

            <button
              type="submit"
              disabled={loading}
              className="min-h-[44px] flex items-center justify-center px-5 py-2 bg-[var(--color-primary-dark)] hover:bg-[var(--color-primary)] text-white font-bold rounded-xl text-xs transition-colors cursor-pointer disabled:opacity-50"
            >
              <span>{loading ? 'Guardando...' : 'Guardar Cambios'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
