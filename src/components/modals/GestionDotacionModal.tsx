import React, { useState } from 'react';
import { useAdmin } from '../../context/AdminContext';
import { useUnsavedClose } from '../../hooks/useUnsavedClose';
import {
  X,
  Plus,
  Edit3,
  Trash2,
  Clock,
  CheckCircle2,
  AlertCircle,
  Save,
  RotateCcw,
  HelpCircle
} from 'lucide-react';
import { ElementoDotacionCatalogo } from '../../types';

export const GestionDotacionModal: React.FC = () => {
  const {
    isGestionDotacionOpen,
    setIsGestionDotacionOpen,
    catalogoDotacion,
    guardarElementoCatalogo,
    eliminarElementoCatalogo,
    showConfirm,
    showAlert
  } = useAdmin();

  const [categoriaFiltro, setCategoriaFiltro] = useState<string>('TODAS');
  const [modoEdicion, setModoEdicion] = useState<boolean>(false);
  const [hasEdited, setHasEdited] = useState<boolean>(false);
  const [mostrarAyuda, setMostrarAyuda] = useState<boolean>(false);
  const [unidadDefecto, setUnidadDefecto] = useState<string>('Unidad(es)');
  const [frecuenciaModo, setFrecuenciaModo] = useState<'unica' | '3' | '6' | '12' | '24' | 'otro'>('12');
  const [frecuenciaOtroCantidad, setFrecuenciaOtroCantidad] = useState<number>(1);
  const [frecuenciaOtroUnidad, setFrecuenciaOtroUnidad] = useState<'días' | 'semanas' | 'meses'>('meses');
  const [elementoEditando, setElementoEditando] = useState<Partial<ElementoDotacionCatalogo>>({
    nombreElemento: '',
    categoria: 'Lencería y Ropa de Cama',
    cantidadDefecto: 1,
    frecuenciaCambioMeses: 12,
    descripcion: '',
    esSugeridoIngreso: true,
    estado: 'Activo'
  });

  const doClose = () => {
    setIsGestionDotacionOpen(false);
    setModoEdicion(false);
    setHasEdited(false);
  };

  const handleClose = useUnsavedClose(modoEdicion && hasEdited, doClose);

  if (!isGestionDotacionOpen) return null;

  const categorias = Array.from(new Set(catalogoDotacion.map((c) => c.categoria)));

  const catalogoFiltrado = catalogoDotacion.filter((item) => {
    if (categoriaFiltro !== 'TODAS' && item.categoria !== categoriaFiltro) {
      return false;
    }
    return true;
  });

  const handleIniciarNuevo = () => {
    setElementoEditando({
      nombreElemento: '',
      categoria: 'Lencería y Ropa de Cama',
      cantidadDefecto: 1,
      frecuenciaCambioMeses: 12,
      descripcion: '',
      esSugeridoIngreso: true,
      estado: 'Activo'
    });
    setUnidadDefecto('Unidad(es)');
    setFrecuenciaModo('12');
    setFrecuenciaOtroCantidad(1);
    setFrecuenciaOtroUnidad('meses');
    setHasEdited(false);
    setModoEdicion(true);
  };

  const handleIniciarEditar = (item: ElementoDotacionCatalogo) => {
    setElementoEditando({ ...item });
    setUnidadDefecto('Unidad(es)');
    const freq = item.frecuenciaCambioMeses;
    if (freq === null || freq === undefined) {
      setFrecuenciaModo('unica');
    } else if ([3, 6, 12, 24].includes(freq)) {
      setFrecuenciaModo(String(freq) as '3' | '6' | '12' | '24');
    } else {
      setFrecuenciaModo('otro');
      setFrecuenciaOtroCantidad(freq);
      setFrecuenciaOtroUnidad('meses');
    }
    setHasEdited(false);
    setModoEdicion(true);
  };

  const handleGuardar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!elementoEditando.nombreElemento?.trim()) {
      showAlert('Por favor ingrese el nombre del artículo.', 'Campo Requerido', 'warning');
      return;
    }

    let frecuenciaMeses: number | null = null;
    if (frecuenciaModo === 'otro') {
      const cant = Math.max(1, frecuenciaOtroCantidad || 1);
      if (frecuenciaOtroUnidad === 'meses') {
        frecuenciaMeses = cant;
      } else {
        frecuenciaMeses = null;
      }
    } else if (frecuenciaModo !== 'unica') {
      frecuenciaMeses = parseInt(frecuenciaModo, 10);
    }

    await guardarElementoCatalogo({
      ...elementoEditando,
      frecuenciaCambioMeses: frecuenciaMeses
    });
    setHasEdited(false);
    setModoEdicion(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 modal-backdrop animate-in fade-in duration-150">
      <div className="bg-white rounded-2xl max-w-4xl w-full border border-[var(--color-border)] shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header Modal */}
        <div className="px-5 py-4 bg-[var(--color-card-bg)] text-[var(--color-text-main)] border-b border-[var(--color-border)] flex items-center justify-between shrink-0 relative">
          <div className="flex items-center gap-2">
            <h3 className="font-serif text-base font-bold text-[var(--color-text-main)]">
              Catálogo Dotación
            </h3>
            <span className="text-[11px] font-sans font-bold px-2 py-0.5 rounded-lg bg-[var(--color-surface-subtle)] text-[var(--color-text-sec)]">
              {catalogoDotacion.length} artículos
            </span>
            <div
              className="relative"
              onMouseEnter={() => setMostrarAyuda(true)}
              onMouseLeave={() => setMostrarAyuda(false)}
            >
              <button
                type="button"
                onClick={() => setMostrarAyuda((prev) => !prev)}
                aria-label="Información sobre artículos en admisión"
                className="w-7 h-7 rounded-full hover:bg-[var(--color-page-bg)] text-[var(--color-text-sec)] hover:text-[var(--color-primary-dark)] flex items-center justify-center transition-colors cursor-pointer"
              >
                <HelpCircle className="w-4 h-4" />
              </button>
              {mostrarAyuda && (
                <div className="absolute left-0 top-full mt-2 w-72 sm:w-80 p-3.5 bg-white border border-[var(--color-border)] rounded-2xl shadow-xl z-50 text-xs text-[var(--color-text-main)] font-normal leading-relaxed">
                  Los artículos activos con "En Admisión" aparecerán pre-seleccionados al admitir nuevos residentes.
                </div>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={handleClose}
            className="w-11 h-11 rounded-full hover:bg-[var(--color-page-bg)] text-[var(--color-text-sec)] flex items-center justify-center transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto flex-1 space-y-6">
          {modoEdicion ? (
            <form
              onSubmit={handleGuardar}
              onChange={() => setHasEdited(true)}
              className="p-5 bg-[var(--color-page-bg)] rounded-2xl border border-[var(--color-border)] space-y-4"
            >
              <div className="pb-3 border-b border-[var(--color-border)]">
                <h4 className="font-serif font-bold text-sm text-[var(--color-text-main)]">
                  {elementoEditando.id ? 'Editar Artículo del Catálogo' : 'Nuevo Artículo para la Plantilla'}
                </h4>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-start">
                <div>
                  <label className="block text-xs font-bold text-[var(--color-text-sec)] mb-1">
                    Nombre del Artículo *
                  </label>
                  <input
                    type="text"
                    required
                    value={elementoEditando.nombreElemento || ''}
                    onChange={(e) => setElementoEditando({ ...elementoEditando, nombreElemento: e.target.value })}
                    placeholder="Ej. Sábanas completas"
                    className="w-full px-3.5 py-2 rounded-xl border border-[var(--color-border)] bg-white text-sm font-normal text-[var(--color-text-main)] focus:outline-none focus:border-[var(--color-primary)]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[var(--color-text-sec)] mb-1">
                    Categoría *
                  </label>
                  <select
                    value={elementoEditando.categoria || 'Lencería y Ropa de Cama'}
                    onChange={(e) => setElementoEditando({ ...elementoEditando, categoria: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-[var(--color-border)] bg-white text-sm font-normal text-[var(--color-text-main)] focus:outline-none focus:border-[var(--color-primary)] cursor-pointer"
                  >
                    <option value="Lencería y Ropa de Cama">Lencería y Ropa de Cama</option>
                    <option value="Aseo y Cuidado Personal">Aseo y Cuidado Personal</option>
                    <option value="Alimentación">Alimentación</option>
                    <option value="Ayudas Técnicas">Ayudas Técnicas</option>
                    <option value="Vestuario">Vestuario</option>
                    <option value="Otro">Otro</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[var(--color-text-sec)] mb-1">
                    Cantidad y Unidades *
                  </label>
                  <div className="flex items-center bg-white border border-[var(--color-border)] rounded-xl overflow-hidden focus-within:border-[var(--color-primary)]">
                    <input
                      type="number"
                      min="1"
                      required
                      value={elementoEditando.cantidadDefecto || 1}
                      onChange={(e) => setElementoEditando({ ...elementoEditando, cantidadDefecto: Math.max(1, parseInt(e.target.value) || 1) })}
                      className="w-[42%] min-h-[40px] px-3 py-2 bg-white text-sm font-normal text-[var(--color-text-main)] focus:outline-none border-r border-[var(--color-border)]"
                    />
                    <select
                      value={unidadDefecto}
                      onChange={(e) => setUnidadDefecto(e.target.value)}
                      className="flex-1 min-h-[40px] px-3 py-2 bg-white text-sm font-normal text-[var(--color-text-main)] focus:outline-none cursor-pointer"
                    >
                      <option value="Unidad(es)">Unidad(es)</option>
                      <option value="Paquete(s)">Paquete(s)</option>
                      <option value="Caja(s)">Caja(s)</option>
                      <option value="Par(es)">Par(es)</option>
                      <option value="Frasco(s)">Frasco(s)</option>
                    </select>
                  </div>
                </div>

                <div className={frecuenciaModo === 'otro' ? 'p-3 bg-white rounded-2xl space-y-2.5' : 'space-y-1'}>
                  <label className="block text-xs font-bold text-[var(--color-text-sec)]">
                    Ciclo de Reposición
                  </label>
                  <select
                    value={frecuenciaModo}
                    onChange={(e) => setFrecuenciaModo(e.target.value as 'unica' | '3' | '6' | '12' | '24' | 'otro')}
                    className={`w-full min-h-[40px] px-3.5 py-2 border border-[var(--color-border)] rounded-xl text-sm font-normal text-[var(--color-text-main)] focus:outline-none focus:border-[var(--color-primary)] cursor-pointer ${
                      frecuenciaModo === 'otro' ? 'bg-[var(--color-page-bg)]' : 'bg-white'
                    }`}
                  >
                    <option value="unica">Entrega única</option>
                    <option value="3">Cada 3 meses</option>
                    <option value="6">Cada 6 meses</option>
                    <option value="12">Cada 12 meses (1 año)</option>
                    <option value="24">Cada 24 meses (2 años)</option>
                    <option value="otro">Otro</option>
                  </select>

                  {frecuenciaModo === 'otro' && (
                    <div className="space-y-1">
                      <label className="block text-[11px] font-semibold text-[var(--color-text-sec)]">
                        Cada cuánto *
                      </label>
                      <div className="flex items-center bg-[var(--color-page-bg)] border border-[var(--color-border)] rounded-xl overflow-hidden focus-within:border-[var(--color-primary)]">
                        <input
                          type="number"
                          min={1}
                          max={365}
                          value={frecuenciaOtroCantidad}
                          onChange={(e) => setFrecuenciaOtroCantidad(Math.max(1, parseInt(e.target.value) || 1))}
                          className="w-[42%] min-h-[40px] px-3 py-2 bg-[var(--color-page-bg)] text-sm font-normal text-[var(--color-text-main)] focus:outline-none border-r border-[var(--color-border)]"
                        />
                        <select
                          value={frecuenciaOtroUnidad}
                          onChange={(e) => setFrecuenciaOtroUnidad(e.target.value as 'días' | 'semanas' | 'meses')}
                          className="flex-1 min-h-[40px] px-3 py-2 bg-[var(--color-page-bg)] text-sm font-normal text-[var(--color-text-main)] focus:outline-none cursor-pointer"
                        >
                          <option value="días">Días</option>
                          <option value="semanas">Semanas</option>
                          <option value="meses">Meses</option>
                        </select>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[var(--color-text-sec)] mb-1">
                  Descripción u Observaciones
                </label>
                <textarea
                  rows={2}
                  value={elementoEditando.descripcion || ''}
                  onChange={(e) => setElementoEditando({ ...elementoEditando, descripcion: e.target.value })}
                  placeholder="Ej. Medidas, material o detalles"
                  className="w-full px-3.5 py-2 rounded-xl border border-[var(--color-border)] bg-white text-sm font-normal text-[var(--color-text-main)] focus:outline-none focus:border-[var(--color-primary)]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div className="p-3 bg-white rounded-2xl flex items-center justify-between gap-3">
                  <span className="text-xs font-semibold text-[var(--color-text-main)]">
                    Sugerir automáticamente al admitir un residente
                  </span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={elementoEditando.esSugeridoIngreso ?? true}
                    onClick={() => {
                      setElementoEditando({
                        ...elementoEditando,
                        esSugeridoIngreso: !(elementoEditando.esSugeridoIngreso ?? true)
                      });
                      setHasEdited(true);
                    }}
                    className={`relative inline-flex h-6 w-10 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                      (elementoEditando.esSugeridoIngreso ?? true) ? 'bg-[var(--color-primary)]' : 'bg-[var(--color-border)]'
                    }`}
                  >
                    <span
                      className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm ring-0 transition duration-200 ease-in-out ${
                        (elementoEditando.esSugeridoIngreso ?? true) ? 'translate-x-4' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>

                <div className="p-3 bg-white rounded-2xl flex items-center justify-between gap-3">
                  <span className="text-xs font-semibold text-[var(--color-text-main)]">
                    Artículo Activo en el catálogo
                  </span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={elementoEditando.estado === 'Activo'}
                    onClick={() => {
                      setElementoEditando({
                        ...elementoEditando,
                        estado: elementoEditando.estado === 'Activo' ? 'Inactivo' : 'Activo'
                      });
                      setHasEdited(true);
                    }}
                    className={`relative inline-flex h-6 w-10 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                      elementoEditando.estado === 'Activo' ? 'bg-[var(--color-primary)]' : 'bg-[var(--color-border)]'
                    }`}
                  >
                    <span
                      className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm ring-0 transition duration-200 ease-in-out ${
                        elementoEditando.estado === 'Activo' ? 'translate-x-4' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-[var(--color-border)]">
                <button
                  type="button"
                  onClick={() => {
                    setHasEdited(false);
                    setModoEdicion(false);
                  }}
                  className="px-4 py-2 bg-white border border-[var(--color-border)] text-xs font-bold text-[var(--color-text-sec)] rounded-xl hover:bg-[#EFECE6] cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex items-center gap-2 px-5 py-2 bg-[var(--color-primary-dark)] hover:bg-[var(--color-primary-dark)] text-white text-xs font-bold rounded-xl transition-colors cursor-pointer"
                >
                  <span>Guardar Artículo</span>
                </button>
              </div>
            </form>
          ) : (
            <>
              {/* Barra de herramientas */}
              <div className={`flex flex-col sm:flex-row items-start sm:items-center ${catalogoDotacion.length > 0 ? 'justify-between' : 'justify-end'} gap-3 p-4 bg-[var(--color-page-bg)] rounded-2xl border border-[var(--color-border)]`}>
                {catalogoDotacion.length > 0 && (
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-semibold text-[var(--color-text-sec)] font-sans">Filtrar:</span>
                    <button
                      type="button"
                      onClick={() => setCategoriaFiltro('TODAS')}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                        categoriaFiltro === 'TODAS'
                          ? 'bg-[var(--color-primary-dark)] text-white'
                          : 'bg-white text-[var(--color-text-sec)] border border-[var(--color-border)] hover:bg-[var(--color-surface-subtle)]'
                      }`}
                    >
                      Todas ({catalogoDotacion.length})
                    </button>
                    {categorias.map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setCategoriaFiltro(cat)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                          categoriaFiltro === cat
                            ? 'bg-[var(--color-primary-dark)] text-white'
                            : 'bg-white text-[var(--color-text-sec)] border border-[var(--color-border)] hover:bg-[var(--color-surface-subtle)]'
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                )}

                <button
                  type="button"
                  onClick={handleIniciarNuevo}
                  className="min-h-[44px] flex items-center justify-center px-4 py-2 bg-[var(--color-primary-dark)] hover:bg-[var(--color-primary)] text-white font-semibold rounded-xl text-xs transition-colors cursor-pointer shrink-0"
                >
                  <span>Agregar Artículo a la Plantilla</span>
                </button>
              </div>

              {/* Lista de Artículos */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {catalogoFiltrado.map((item) => (
                  <div
                    key={item.id}
                    className="p-4 bg-white rounded-2xl border border-[var(--color-border)] hover:border-[var(--color-accent)] transition-all shadow-sm space-y-2.5 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-[var(--color-accent)]/25 text-[#694819]">
                            {item.categoria}
                          </span>
                          <h4 className="font-bold text-sm text-[var(--color-primary-dark)] mt-1">
                            {item.nombreElemento}
                          </h4>
                        </div>

                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => handleIniciarEditar(item)}
                            className="p-1.5 hover:bg-[var(--color-pending-bg)] text-[var(--color-pending-text)] rounded-lg transition-colors cursor-pointer"
                            title="Editar artículo"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              const confirmed = await showConfirm({
                                title: 'Eliminar de Plantilla',
                                message: `¿Desea eliminar "${item.nombreElemento}" de la plantilla del catálogo?`,
                                type: 'danger',
                                confirmText: 'Sí, Eliminar',
                                cancelText: 'Cancelar'
                              });
                              if (confirmed) {
                                eliminarElementoCatalogo(item.id);
                              }
                            }}
                            className="p-1.5 hover:bg-[var(--color-alert-bg)] text-[var(--color-alert-text)] rounded-lg transition-colors cursor-pointer"
                            title="Eliminar artículo"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      {item.descripcion && (
                        <p className="text-xs text-[var(--color-text-sec)] mt-1 leading-relaxed">
                          {item.descripcion}
                        </p>
                      )}
                    </div>

                    <div className="pt-2 border-t border-[var(--color-border)]/60 flex items-center justify-between text-xs text-[var(--color-text-sec)]">
                      <div className="flex items-center gap-3">
                        <span>
                          Cant. sugerida: <strong className="text-[var(--color-primary-dark)]">{item.cantidadDefecto}</strong>
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3 text-[var(--color-accent)]" />
                          {item.frecuenciaCambioMeses
                            ? `Recambio cada ${item.frecuenciaCambioMeses} meses`
                            : 'Entrega única'}
                        </span>
                      </div>

                      {item.esSugeridoIngreso && (
                        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-[var(--color-success-text)]/15 text-[var(--color-success-text)]">
                          En Admisión
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-[var(--color-border)] bg-[var(--color-page-bg)] flex items-center justify-end">
          <button
            type="button"
            onClick={handleClose}
            className="px-5 py-2.5 bg-[var(--color-primary-dark)] hover:bg-[var(--color-primary)] text-white font-bold rounded-xl text-xs transition-colors cursor-pointer"
          >
            Cerrar Gestión
          </button>
        </div>
      </div>
    </div>
  );
};
