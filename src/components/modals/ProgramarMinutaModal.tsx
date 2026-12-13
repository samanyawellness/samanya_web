import React, { useState, useEffect } from 'react';
import { useAdmin } from '../../context/AdminContext';
import {
  Calendar,
  X,
  Save,
  Plus,
  Trash2,
  Edit2,
  UtensilsCrossed,
  AlertCircle,
  Clock,
  Flame,
  CheckCircle2,
  ChevronRight
} from 'lucide-react';
import { MinutaSemanal, MinutaItem } from '../../types';

interface ProgramarMinutaModalProps {
  isOpen: boolean;
  onClose: () => void;
  minutaAEditar?: MinutaSemanal | null;
}

export const ProgramarMinutaModal: React.FC<ProgramarMinutaModalProps> = ({
  isOpen,
  onClose,
  minutaAEditar
}) => {
  const { activeSede, tiemposComida, guardarMinutaSemanal } = useAdmin();

  const diasSemana = [
    { num: 1, nombre: 'Lunes' },
    { num: 2, nombre: 'Martes' },
    { num: 3, nombre: 'Miércoles' },
    { num: 4, nombre: 'Jueves' },
    { num: 5, nombre: 'Viernes' },
    { num: 6, nombre: 'Sábado' },
    { num: 7, nombre: 'Domingo' }
  ];

  // Datos Cabecera
  const [nombre, setNombre] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [fechaInicio, setFechaInicio] = useState('');
  const [fechaFin, setFechaFin] = useState('');
  const [estado, setEstado] = useState<'ACTIVO' | 'INACTIVO'>('ACTIVO');
  const [items, setItems] = useState<MinutaItem[]>([]);
  const [diaActivo, setDiaActivo] = useState<number>(1);

  // Formulario de edición/creación de Item
  const [editingItemId, setEditingItemId] = useState<number | null>(null);
  const [itemTiempoComida, setItemTiempoComida] = useState<number>(1);
  const [itemPlato, setItemPlato] = useState('');
  const [itemAcomp, setItemAcomp] = useState('');
  const [itemBebida, setItemBebida] = useState('');
  const [itemPostre, setItemPostre] = useState('');
  const [itemCalorias, setItemCalorias] = useState<number>(450);
  const [itemObservaciones, setItemObservaciones] = useState('');
  const [isFormItemOpen, setIsFormItemOpen] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Sincronizar al abrir
  useEffect(() => {
    if (minutaAEditar) {
      setNombre(minutaAEditar.nombre);
      setDescripcion(minutaAEditar.descripcion || '');
      setFechaInicio(minutaAEditar.fechaInicio);
      setFechaFin(minutaAEditar.fechaFin);
      setEstado(minutaAEditar.estado);
      setItems(minutaAEditar.items ? [...minutaAEditar.items] : []);
    } else {
      const hoy = new Date();
      // Calcular lunes de esta semana
      const diaNum = hoy.getDay();
      const diffLunes = hoy.getDate() - (diaNum === 0 ? 6 : diaNum - 1);
      const lunes = new Date(hoy.setDate(diffLunes));
      const domingo = new Date(lunes);
      domingo.setDate(lunes.getDate() + 6);

      const fIni = lunes.toISOString().split('T')[0];
      const fFin = domingo.toISOString().split('T')[0];

      setNombre(`Minuta Semanal - Ciclo ${activeSede.nombre}`);
      setDescripcion('Menú balanceado geriátrico con adaptaciones para texturas IDDSI y dietas restringidas.');
      setFechaInicio(fIni);
      setFechaFin(fFin);
      setEstado('ACTIVO');
      setItems([]);
    }
    setDiaActivo(1);
    setIsFormItemOpen(false);
    setEditingItemId(null);
  }, [minutaAEditar, isOpen, activeSede.nombre]);

  if (!isOpen) return null;

  // Preparaciones del día seleccionado
  const itemsDia = items.filter(i => i.diaSemana === diaActivo);

  const handleOpenNuevoItem = () => {
    setEditingItemId(null);
    setItemTiempoComida(1);
    setItemPlato('');
    setItemAcomp('');
    setItemBebida('');
    setItemPostre('');
    setItemCalorias(450);
    setItemObservaciones('');
    setIsFormItemOpen(true);
  };

  const handleEditItem = (item: MinutaItem) => {
    setEditingItemId(item.id);
    setItemTiempoComida(item.idTiempoComida);
    setItemPlato(item.platoPrincipal);
    setItemAcomp(item.acompanamiento || '');
    setItemBebida(item.bebida || '');
    setItemPostre(item.postre || '');
    setItemCalorias(item.caloriasEstimadas || 450);
    setItemObservaciones(item.observacionesDietas || '');
    setIsFormItemOpen(true);
  };

  const handleDeleteItem = (idItem: number) => {
    setItems(prev => prev.filter(i => i.id !== idItem));
  };

  const handleGuardarItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!itemPlato.trim()) return;

    const tc = tiemposComida.find(t => t.id === itemTiempoComida);
    const diaNombre = diasSemana.find(d => d.num === diaActivo)?.nombre || 'Día';

    if (editingItemId) {
      setItems(prev =>
        prev.map(i => {
          if (i.id === editingItemId) {
            return {
              ...i,
              idTiempoComida: itemTiempoComida,
              tiempoComidaNombre: tc ? tc.nombre : i.tiempoComidaNombre,
              horaSugerida: tc?.horaSugerida,
              platoPrincipal: itemPlato.trim(),
              acompanamiento: itemAcomp.trim() || undefined,
              bebida: itemBebida.trim() || undefined,
              postre: itemPostre.trim() || undefined,
              caloriasEstimadas: Number(itemCalorias) || 450,
              observacionesDietas: itemObservaciones.trim() || undefined
            };
          }
          return i;
        })
      );
    } else {
      const nuevo: MinutaItem = {
        id: Date.now(),
        idMinuta: minutaAEditar?.id || 1,
        diaSemana: diaActivo,
        nombreDia: diaNombre,
        idTiempoComida: itemTiempoComida,
        tiempoComidaNombre: tc ? tc.nombre : 'Comida',
        horaSugerida: tc?.horaSugerida,
        platoPrincipal: itemPlato.trim(),
        acompanamiento: itemAcomp.trim() || undefined,
        bebida: itemBebida.trim() || undefined,
        postre: itemPostre.trim() || undefined,
        caloriasEstimadas: Number(itemCalorias) || 450,
        observacionesDietas: itemObservaciones.trim() || undefined
      };
      setItems(prev => [...prev, nuevo]);
    }

    setIsFormItemOpen(false);
    setEditingItemId(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nombre.trim() || !fechaInicio || !fechaFin) {
      setError('Por favor complete el nombre y rango de fechas de la minuta.');
      return;
    }

    try {
      setSubmitting(true);
      setError(null);

      const payload: Partial<MinutaSemanal> & {
        idCentro: number;
        nombre: string;
        fechaInicio: string;
        fechaFin: string;
      } = {
        id: minutaAEditar?.id,
        idCentro: activeSede.id,
        nombre: nombre.trim(),
        descripcion: descripcion.trim() || undefined,
        fechaInicio: fechaInicio,
        fechaFin: fechaFin,
        estado: estado,
        items: items
      };

      const ok = await guardarMinutaSemanal(payload);
      if (ok) {
        onClose();
      }
    } catch (err: any) {
      setError(err?.message || 'Error guardando minuta semanal');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60  animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl max-w-4xl w-full border border-[var(--color-border)] shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header Modal */}
        <div className="px-5 py-4 bg-[var(--color-card-bg)] text-[var(--color-text-main)] border-b border-[var(--color-border)] flex items-center justify-between shrink-0">
          <h3 className="font-serif text-base font-bold text-[var(--color-text-main)]">
            {minutaAEditar ? 'Editar Minuta Semanal y Menú' : 'Programar Nueva Minuta Semanal'}
          </h3>

          <button
            type="button"
            onClick={onClose}
            className="w-11 h-11 rounded-full hover:bg-[var(--color-page-bg)] text-[var(--color-text-sec)] flex items-center justify-center transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Formulario */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-6">
          {error && (
            <div className="p-3 bg-[var(--color-alert-bg)] border border-[var(--color-alert-text)] text-[var(--color-alert-text)] rounded-xl text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Datos Generales de la Minuta */}
          <div className="p-4 bg-[#FAF9F5] rounded-2xl border border-[var(--color-border)] space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-[var(--color-primary-dark)] mb-1">
                  Nombre de la Minuta Semanal *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ej: Minuta Semanal Balanceada Octubre - Ciclo 1"
                  value={nombre}
                  onChange={(e) => setNombre(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-[var(--color-border)] bg-white text-xs font-semibold text-[var(--color-primary-dark)] focus:outline-none focus:border-[var(--color-accent)]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[var(--color-primary-dark)] mb-1">
                    Fecha Inicio *
                  </label>
                  <input
                    type="date"
                    required
                    value={fechaInicio}
                    onChange={(e) => setFechaInicio(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[var(--color-border)] bg-white text-xs font-semibold text-[var(--color-primary-dark)] focus:outline-none focus:border-[var(--color-accent)]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[var(--color-primary-dark)] mb-1">
                    Fecha Fin *
                  </label>
                  <input
                    type="date"
                    required
                    value={fechaFin}
                    onChange={(e) => setFechaFin(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[var(--color-border)] bg-white text-xs font-semibold text-[var(--color-primary-dark)] focus:outline-none focus:border-[var(--color-accent)]"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[var(--color-primary-dark)] mb-1">
                Descripción / Pautas Nutricionales del Menú
              </label>
              <input
                type="text"
                placeholder="Ej: Menú bajo en sodio con adaptación a consistencias mecánicas y puré..."
                value={descripcion}
                onChange={(e) => setDescripcion(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-[var(--color-border)] bg-white text-xs font-medium text-[var(--color-primary-dark)] focus:outline-none focus:border-[var(--color-accent)]"
              />
            </div>
          </div>

          {/* Selector de Días de la Semana */}
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-3">
              <div>
                <h4 className="font-serif text-sm font-bold text-[var(--color-primary-dark)]">
                  Programación de Platos por Día
                </h4>
                <p className="text-[11px] text-[var(--color-text-sec)]">
                  Selecciona el día de la semana para configurar los platos de cada tiempo de comida
                </p>
              </div>

              <button
                type="button"
                onClick={handleOpenNuevoItem}
                className="flex items-center gap-1.5 px-3.5 py-1.5 bg-[var(--color-accent-strong)] hover:bg-[var(--color-accent-strong)] text-white rounded-xl text-xs font-bold shadow-xs transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Agregar Plato</span>
              </button>
            </div>

            {/* Pestañas de Días */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              {diasSemana.map(d => {
                const count = items.filter(i => i.diaSemana === d.num).length;
                const isSelected = diaActivo === d.num;

                return (
                  <button
                    key={d.num}
                    type="button"
                    onClick={() => {
                      setDiaActivo(d.num);
                      setIsFormItemOpen(false);
                    }}
                    className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer shrink-0 ${
                      isSelected
                        ? 'bg-[var(--color-primary-dark)] text-white shadow-xs'
                        : 'bg-[var(--color-page-bg)] text-[var(--color-text-main)] hover:bg-[#EAE7DC]'
                    }`}
                  >
                    <span>{d.nombre}</span>
                    <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-sans ${
                      isSelected ? 'bg-[var(--color-accent)] text-[var(--color-primary-dark)]' : 'bg-[var(--color-surface-subtle)] text-[var(--color-text-main)]'
                    }`}>
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Formulario Inline para Crear/Editar Plato */}
            {isFormItemOpen && (
              <div className="p-4 bg-[var(--color-pending-bg)] rounded-2xl border border-[var(--color-accent)] space-y-4 animate-in fade-in duration-150">
                <div className="flex items-center justify-between border-b border-[var(--color-accent)]/40 pb-2">
                  <h5 className="font-bold text-xs text-[var(--color-pending-text)] flex items-center gap-1.5">
                    <UtensilsCrossed className="w-4 h-4" />
                    <span>{editingItemId ? 'Editar Plato / Preparación' : `Nueva Preparación para el ${diasSemana.find(d => d.num === diaActivo)?.nombre}`}</span>
                  </h5>
                  <button
                    type="button"
                    onClick={() => setIsFormItemOpen(false)}
                    className="text-[var(--color-pending-text)] hover:text-[var(--color-primary-dark)] cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-[var(--color-primary-dark)] mb-1">
                      Tiempo de Comida *
                    </label>
                    <select
                      value={itemTiempoComida}
                      onChange={(e) => setItemTiempoComida(Number(e.target.value))}
                      className="w-full px-3 py-1.5 rounded-xl border border-[var(--color-border)] bg-white text-xs font-semibold text-[var(--color-primary-dark)] focus:outline-none"
                    >
                      {tiemposComida.map(tc => (
                        <option key={tc.id} value={tc.id}>
                          {tc.nombre} ({tc.horaSugerida})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-[11px] font-bold text-[var(--color-primary-dark)] mb-1">
                      Plato Principal *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Ej: Pechuga a la plancha con finas hierbas"
                      value={itemPlato}
                      onChange={(e) => setItemPlato(e.target.value)}
                      className="w-full px-3 py-1.5 rounded-xl border border-[var(--color-border)] bg-white text-xs font-semibold text-[var(--color-primary-dark)] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-[var(--color-primary-dark)] mb-1">
                      Acompañamiento
                    </label>
                    <input
                      type="text"
                      placeholder="Ej: Puré de papa y arroz"
                      value={itemAcomp}
                      onChange={(e) => setItemAcomp(e.target.value)}
                      className="w-full px-3 py-1.5 rounded-xl border border-[var(--color-border)] bg-white text-xs text-[var(--color-primary-dark)] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-[var(--color-primary-dark)] mb-1">
                      Bebida
                    </label>
                    <input
                      type="text"
                      placeholder="Ej: Jugo de guayaba sin azúcar"
                      value={itemBebida}
                      onChange={(e) => setItemBebida(e.target.value)}
                      className="w-full px-3 py-1.5 rounded-xl border border-[var(--color-border)] bg-white text-xs text-[var(--color-primary-dark)] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-[var(--color-primary-dark)] mb-1">
                      Postre / Fruta
                    </label>
                    <input
                      type="text"
                      placeholder="Ej: Compota de manzana"
                      value={itemPostre}
                      onChange={(e) => setItemPostre(e.target.value)}
                      className="w-full px-3 py-1.5 rounded-xl border border-[var(--color-border)] bg-white text-xs text-[var(--color-primary-dark)] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-[var(--color-primary-dark)] mb-1">
                      Calorías Estimadas (kcal)
                    </label>
                    <input
                      type="number"
                      min="50"
                      max="1500"
                      value={itemCalorias}
                      onChange={(e) => setItemCalorias(Number(e.target.value))}
                      className="w-full px-3 py-1.5 rounded-xl border border-[var(--color-border)] bg-white text-xs text-[var(--color-primary-dark)] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-[var(--color-primary-dark)] mb-1">
                    Adaptación para Dietas / Disfagia
                  </label>
                  <input
                    type="text"
                    placeholder="Ej: Licuar proteína para consistencia papilla. Espesar bebida con Nivel 2 IDDSI."
                    value={itemObservaciones}
                    onChange={(e) => setItemObservaciones(e.target.value)}
                    className="w-full px-3 py-1.5 rounded-xl border border-[var(--color-border)] bg-white text-xs text-[var(--color-primary-dark)] focus:outline-none"
                  />
                </div>

                <div className="flex items-center justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setIsFormItemOpen(false)}
                    className="px-3 py-1.5 text-xs font-semibold text-[var(--color-text-sec)] hover:text-[var(--color-primary-dark)] cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="button"
                    onClick={handleGuardarItem}
                    className="px-4 py-1.5 bg-[var(--color-accent-strong)] hover:bg-[var(--color-accent-strong)] text-white rounded-xl text-xs font-bold shadow-2xs transition-colors cursor-pointer"
                  >
                    {editingItemId ? 'Actualizar Plato' : 'Añadir al Menú'}
                  </button>
                </div>
              </div>
            )}

            {/* Listado de Preparaciones del Día */}
            <div className="space-y-2.5">
              {itemsDia.length === 0 ? (
                <div className="p-8 text-center bg-[var(--color-page-bg)] rounded-2xl border border-dashed border-[var(--color-border)] text-xs text-[var(--color-text-sec)]">
                  No hay preparaciones registradas para el {diasSemana.find(d => d.num === diaActivo)?.nombre}.
                  Haz click en "Agregar Plato" para programar el menú.
                </div>
              ) : (
                itemsDia.map(item => (
                  <div
                    key={item.id}
                    className="p-3.5 bg-white rounded-xl border border-[var(--color-border)] hover:border-[var(--color-accent)] transition-all flex items-center justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-[var(--color-primary-dark)] text-white uppercase tracking-wider font-sans">
                          {item.tiempoComidaNombre}
                        </span>
                        <span className="text-[10px] text-[var(--color-text-sec)] font-sans">
                          ~{item.caloriasEstimadas} kcal
                        </span>
                        {item.observacionesDietas && (
                          <span className="px-2 py-0.2 rounded text-[10px] font-bold bg-[var(--color-pending-bg)] text-[var(--color-pending-text)]">
                            {item.observacionesDietas}
                          </span>
                        )}
                      </div>

                      <div className="text-xs font-bold text-[var(--color-primary-dark)]">
                        {item.platoPrincipal}
                      </div>

                      <div className="flex flex-wrap items-center gap-3 text-[11px] text-[var(--color-text-sec)]">
                        {item.acompanamiento && <span><strong>Acomp:</strong> {item.acompanamiento}</span>}
                        {item.bebida && <span><strong>Bebida:</strong> {item.bebida}</span>}
                        {item.postre && <span><strong>Postre:</strong> {item.postre}</span>}
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleEditItem(item)}
                        className="p-1.5 text-[var(--color-text-sec)] hover:text-[var(--color-accent)] hover:bg-[var(--color-page-bg)] rounded-lg transition-colors cursor-pointer"
                        title="Editar preparación"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteItem(item.id)}
                        className="p-1.5 text-[var(--color-text-sec)] hover:text-[var(--color-alert-text)] hover:bg-[var(--color-alert-bg)] rounded-lg transition-colors cursor-pointer"
                        title="Eliminar preparación"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Footer de Acciones */}
          <div className="pt-4 border-t border-[var(--color-border)] flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-bold text-[var(--color-text-sec)] hover:text-[var(--color-primary-dark)] rounded-xl cursor-pointer"
            >
              Cancelar
            </button>

            <button
              type="submit"
              disabled={submitting}
              className="flex items-center gap-2 px-5 py-2.5 bg-[var(--color-primary-dark)] hover:bg-[var(--color-primary-dark)] text-white font-bold rounded-xl text-xs shadow-xs transition-all cursor-pointer disabled:opacity-50"
            >
              <span>{submitting ? 'Guardando...' : minutaAEditar ? 'Actualizar Minuta' : 'Guardar Minuta Semanal'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
