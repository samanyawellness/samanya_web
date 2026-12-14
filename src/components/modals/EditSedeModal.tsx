import React, { useState, useEffect } from 'react';
import { useAdmin } from '../../context/AdminContext';
import { useUnsavedClose } from '../../hooks/useUnsavedClose';
import { X, Save, Building2, Bed, MapPin, Phone, AlertCircle, Boxes, CheckCircle2, DollarSign, UtensilsCrossed } from 'lucide-react';

export const EditSedeModal: React.FC = () => {
  const {
    activeSede,
    isEditSedeOpen,
    setIsEditSedeOpen,
    actualizarSede,
    residentes
  } = useAdmin();

  const [formData, setFormData] = useState({
    nombre: '',
    capacidadTotal: 40,
    direccion: '',
    ciudad: '',
    telefono: '',
    manejaInventario: true,
    manejaCostosInventario: true,
    manejaAlimentacion: true
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Residentes activos en esta sede
  const residentesEnSede = residentes.filter(
    (r) => r.idCentro === activeSede?.id && r.estado === 'Activo'
  ).length;

  useEffect(() => {
    if (activeSede) {
      setFormData({
        nombre: activeSede.nombre,
        capacidadTotal: activeSede.capacidadTotal,
        direccion: activeSede.direccion,
        ciudad: activeSede.ciudad,
        telefono: activeSede.telefono,
        manejaInventario: activeSede.manejaInventario !== false,
        manejaCostosInventario: activeSede.manejaCostosInventario !== false,
        manejaAlimentacion: activeSede.manejaAlimentacion !== false
      });
      setError(null);
    }
  }, [activeSede, isEditSedeOpen]);

  const isDirty = Boolean(
    activeSede && (
      formData.nombre !== activeSede.nombre ||
      formData.capacidadTotal !== activeSede.capacidadTotal ||
      formData.direccion !== activeSede.direccion ||
      formData.ciudad !== activeSede.ciudad ||
      formData.telefono !== activeSede.telefono ||
      formData.manejaInventario !== (activeSede.manejaInventario !== false) ||
      formData.manejaCostosInventario !== (activeSede.manejaCostosInventario !== false) ||
      formData.manejaAlimentacion !== (activeSede.manejaAlimentacion !== false)
    )
  );

  const doClose = () => {
    setIsEditSedeOpen(false);
    setError(null);
  };

  const handleClose = useUnsavedClose(isDirty, doClose);

  if (!isEditSedeOpen || !activeSede) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const capacidad = Number(formData.capacidadTotal);
    if (isNaN(capacidad) || capacidad <= 0) {
      setError('La capacidad de camas debe ser un número entero mayor a cero.');
      return;
    }

    if (capacidad < residentesEnSede) {
      setError(
        `La sede cuenta con ${residentesEnSede} residentes activos actualmente. El número de camas no puede ser inferior a la ocupación actual.`
      );
      return;
    }

    setLoading(true);
    try {
      await actualizarSede(activeSede.id, {
        nombre: formData.nombre.trim(),
        capacidadTotal: capacidad,
        direccion: formData.direccion.trim(),
        ciudad: formData.ciudad.trim(),
        telefono: formData.telefono.trim(),
        manejaInventario: formData.manejaInventario,
        manejaCostosInventario: formData.manejaCostosInventario,
        manejaAlimentacion: formData.manejaAlimentacion
      });
      doClose();
    } catch (err) {
      console.error(err);
      setError('Ocurrió un error al actualizar la sede. Intente nuevamente.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 modal-backdrop animate-in fade-in duration-150">
      <div className="bg-white rounded-2xl max-w-lg w-full border border-[var(--color-border)] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header Modal */}
        <div className="px-5 py-4 bg-[var(--color-card-bg)] text-[var(--color-text-main)] border-b border-[var(--color-border)] flex items-center justify-between shrink-0">
          <h3 className="font-serif text-base font-bold text-[var(--color-text-main)]">
            Editar Sede y Capacidad de Camas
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
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-5">
          {error && (
            <div className="p-3 bg-[var(--color-alert-bg)] border border-[var(--color-alert-text)] text-[var(--color-alert-text)] rounded-xl text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Ocupación actual y Capacidad Total de Camas en la misma fila */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="p-4 bg-[var(--color-page-bg)] rounded-2xl flex items-center justify-between gap-3">
              <div>
                <div className="text-xs font-bold text-[var(--color-primary-dark)]">Ocupación Actual</div>
                <div className="text-[11px] text-[var(--color-text-sec)]">
                  Camas ocupadas
                </div>
              </div>
              <div className="text-right shrink-0">
                <span className="text-xl font-bold font-serif text-[var(--color-text-main)]">{residentesEnSede}</span>
                <span className="text-xs text-[var(--color-text-sec)]"> / {formData.capacidadTotal}</span>
              </div>
            </div>

            <div className="p-4 bg-[var(--color-page-bg)] rounded-2xl space-y-1.5">
              <label className="block text-xs font-bold font-sans text-[var(--color-primary-dark)]">
                Número Total de Camas *
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min={residentesEnSede || 1}
                  max={500}
                  required
                  value={formData.capacidadTotal}
                  onChange={(e) => setFormData({ ...formData, capacidadTotal: Number(e.target.value) })}
                  className="w-24 px-3 py-2 rounded-xl border border-[var(--color-border)] bg-white text-sm font-normal text-[var(--color-text-main)] focus:outline-none focus:border-[var(--color-primary)] focus:ring-1 focus:ring-[var(--color-primary)]"
                />
                <span className="text-xs text-[var(--color-text-sec)]">
                  camas totales
                </span>
              </div>
            </div>
          </div>

          {/* Datos Generales de la Sede */}
          <div className="pt-5 border-t border-[var(--color-border)] space-y-3">
            <h4 className="text-xs font-bold font-sans text-[var(--color-primary-dark)]">
              Información de la Sede
            </h4>

            <div>
              <label className="block text-xs font-bold text-[var(--color-text-main)] mb-1">
                Nombre de la Sede *
              </label>
              <input
                type="text"
                required
                value={formData.nombre}
                onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-page-bg)] text-xs font-normal text-[var(--color-text-main)] focus:outline-none focus:border-[var(--color-primary)] focus:ring-1 focus:ring-[var(--color-primary)]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-[var(--color-text-main)] mb-1">
                  Dirección
                </label>
                <input
                  type="text"
                  required
                  value={formData.direccion}
                  onChange={(e) => setFormData({ ...formData, direccion: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-page-bg)] text-xs font-normal text-[var(--color-text-main)] focus:outline-none focus:border-[var(--color-primary)] focus:ring-1 focus:ring-[var(--color-primary)]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[var(--color-text-main)] mb-1">
                  Ciudad
                </label>
                <input
                  type="text"
                  required
                  value={formData.ciudad}
                  onChange={(e) => setFormData({ ...formData, ciudad: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-page-bg)] text-xs font-normal text-[var(--color-text-main)] focus:outline-none focus:border-[var(--color-primary)] focus:ring-1 focus:ring-[var(--color-primary)]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[var(--color-text-main)] mb-1">
                Teléfono de Contacto
              </label>
              <input
                type="tel"
                required
                value={formData.telefono}
                onChange={(e) => setFormData({ ...formData, telefono: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-page-bg)] text-xs font-normal text-[var(--color-text-main)] focus:outline-none focus:border-[var(--color-primary)] focus:ring-1 focus:ring-[var(--color-primary)]"
              />
            </div>
          </div>

          {/* Módulos Opcionales / Feature Flags */}
          <div className="pt-5 border-t border-[var(--color-border)]">
            <div className="p-4 bg-[var(--color-page-bg)] rounded-2xl space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                  formData.manejaInventario ? 'bg-[var(--color-primary-dark)] text-white' : 'bg-[var(--color-surface-subtle)] text-[var(--color-text-sec)]'
                }`}>
                  <Boxes className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-[var(--color-text-main)]">
                    Módulo de Inventario y Almacén
                  </h4>
                  <p className="text-[11px] text-[var(--color-text-sec)]">
                    {formData.manejaInventario
                      ? 'El módulo de inventario y existencias de almacén estará disponible para esta sede.'
                      : 'El menú y operaciones de inventario estarán ocultos para esta sede.'}
                  </p>
                </div>
              </div>

              {/* Switch Toggle */}
              <button
                type="button"
                role="switch"
                aria-checked={formData.manejaInventario}
                onClick={() => setFormData(prev => ({ ...prev, manejaInventario: !prev.manejaInventario }))}
                className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                  formData.manejaInventario ? 'bg-[var(--color-primary-dark)]' : 'bg-[var(--color-surface-subtle)]'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-md ring-0 transition duration-200 ease-in-out ${
                    formData.manejaInventario ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {/* Sub-parámetro: Manejo de Costos y Precios vs Solo Cantidades */}
            {formData.manejaInventario && (
              <div className="pt-3 border-t border-[var(--color-border)] flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                    formData.manejaCostosInventario ? 'bg-[var(--color-pending-bg)] text-[var(--color-pending-text)]' : 'bg-[var(--color-surface-subtle)] text-[var(--color-text-sec)]'
                  }`}>
                    <DollarSign className="w-4 h-4" />
                  </div>
                  <div>
                    <h5 className="text-xs font-bold text-[var(--color-text-main)]">
                      Gestión de Precios y Costos Monetarios
                    </h5>
                    <p className="text-[11px] text-[var(--color-text-sec)]">
                      {formData.manejaCostosInventario
                        ? 'Se solicitan y muestran costos unitarios, totales y valorización de stock.'
                        : 'Solo control de cantidades físicas; se ocultan campos y columnas de precios.'}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  role="switch"
                  aria-checked={formData.manejaCostosInventario}
                  onClick={() => setFormData(prev => ({ ...prev, manejaCostosInventario: !prev.manejaCostosInventario }))}
                  className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                    formData.manejaCostosInventario ? 'bg-[var(--color-accent-strong)]' : 'bg-[var(--color-surface-subtle)]'
                  }`}
                >
                  <span
                    className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-md ring-0 transition duration-200 ease-in-out ${
                      formData.manejaCostosInventario ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            )}

            {/* Módulo de Alimentación y Nutrición */}
            <div className="pt-3 border-t border-[var(--color-border)] flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                  formData.manejaAlimentacion ? 'bg-[var(--color-primary-dark)] text-white' : 'bg-[var(--color-surface-subtle)] text-[var(--color-text-sec)]'
                }`}>
                  <UtensilsCrossed className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-[var(--color-text-main)]">
                    Módulo de Alimentación y Nutrición
                  </h4>
                  <p className="text-[11px] text-[var(--color-text-sec)]">
                    {formData.manejaAlimentacion
                      ? 'Planes nutricionales, minutas semanales y control de ingestas en comedor disponibles.'
                      : 'El menú y registro de alimentación estarán ocultos para esta sede.'}
                  </p>
                </div>
              </div>

              {/* Switch Toggle */}
              <button
                type="button"
                role="switch"
                aria-checked={formData.manejaAlimentacion}
                onClick={() => setFormData(prev => ({ ...prev, manejaAlimentacion: !prev.manejaAlimentacion }))}
                className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                  formData.manejaAlimentacion ? 'bg-[var(--color-primary-dark)]' : 'bg-[var(--color-surface-subtle)]'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-md ring-0 transition duration-200 ease-in-out ${
                    formData.manejaAlimentacion ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
            </div>
          </div>

          {/* Footer de Acciones */}
          <div className="pt-5 border-t border-[var(--color-border)] flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={handleClose}
              className="min-h-[44px] px-4 py-2 text-xs font-bold text-[var(--color-text-sec)] hover:text-[var(--color-text-main)] rounded-xl cursor-pointer"
            >
              Cancelar
            </button>

            <button
              type="submit"
              disabled={loading}
              className="min-h-[44px] flex items-center justify-center px-5 py-2 bg-[var(--color-primary-dark)] hover:bg-[var(--color-primary)] text-white font-bold rounded-xl text-xs transition-colors cursor-pointer disabled:opacity-50"
            >
              <span>{loading ? 'Guardando...' : 'Guardar Configuración'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
