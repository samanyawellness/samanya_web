import React, { useState } from 'react';
import { useAdmin } from '../../context/AdminContext';
import {
  X,
  Package,
  Plus,
  Edit3,
  Trash2,
  Clock,
  CheckCircle2,
  AlertCircle,
  Save,
  RotateCcw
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
  const [elementoEditando, setElementoEditando] = useState<Partial<ElementoDotacionCatalogo>>({
    nombreElemento: '',
    categoria: 'Lencería y Ropa de Cama',
    cantidadDefecto: 1,
    frecuenciaCambioMeses: 12,
    descripcion: '',
    esSugeridoIngreso: true,
    estado: 'Activo'
  });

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
    setModoEdicion(true);
  };

  const handleIniciarEditar = (item: ElementoDotacionCatalogo) => {
    setElementoEditando({ ...item });
    setModoEdicion(true);
  };

  const handleGuardar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!elementoEditando.nombreElemento?.trim()) {
      showAlert('Por favor ingrese el nombre del artículo.', 'Campo Requerido', 'warning');
      return;
    }

    await guardarElementoCatalogo(elementoEditando);
    setModoEdicion(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 modal-backdrop animate-in fade-in duration-150">
      <div className="bg-white rounded-2xl max-w-4xl w-full border border-[var(--color-border)] shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header Modal */}
        <div className="px-5 py-4 bg-[var(--color-card-bg)] text-[var(--color-text-main)] border-b border-[var(--color-border)] flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <h3 className="font-serif text-base font-bold text-[var(--color-text-main)]">
              Plantilla y Catálogo de Dotación de Ingreso
            </h3>
            <span className="text-[11px] font-sans font-bold px-2 py-0.5 rounded-lg bg-[var(--color-surface-subtle)] text-[var(--color-text-sec)]">
              {catalogoDotacion.length} artículos
            </span>
          </div>

          <button
            type="button"
            onClick={() => {
              setIsGestionDotacionOpen(false);
              setModoEdicion(false);
            }}
            className="w-11 h-11 rounded-full hover:bg-[var(--color-page-bg)] text-[var(--color-text-sec)] flex items-center justify-center transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto flex-1 space-y-6">
          {modoEdicion ? (
            <form onSubmit={handleGuardar} className="p-5 bg-[var(--color-page-bg)] rounded-2xl border border-[var(--color-border)] space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-[var(--color-border)]">
                <h4 className="font-serif font-bold text-sm text-[var(--color-primary-dark)] flex items-center gap-2">
                  <Package className="w-4 h-4 text-[var(--color-accent)]" />
                  <span>{elementoEditando.id ? 'Editar Artículo del Catálogo' : 'Nuevo Artículo para la Plantilla'}</span>
                </h4>
                <button
                  type="button"
                  onClick={() => setModoEdicion(false)}
                  className="text-xs text-[var(--color-text-sec)] hover:text-[var(--color-primary-dark)] font-bold"
                >
                  Cancelar
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[var(--color-primary-dark)] mb-1">
                    Nombre del Artículo *
                  </label>
                  <input
                    type="text"
                    required
                    value={elementoEditando.nombreElemento || ''}
                    onChange={(e) => setElementoEditando({ ...elementoEditando, nombreElemento: e.target.value })}
                    placeholder="Ej. Juego de sábanas completo"
                    className="w-full px-3.5 py-2 rounded-xl border border-[var(--color-border)] bg-white text-sm text-[var(--color-primary-dark)] focus:outline-none focus:border-[var(--color-primary-dark)]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[var(--color-primary-dark)] mb-1">
                    Categoría *
                  </label>
                  <select
                    value={elementoEditando.categoria || 'Lencería y Ropa de Cama'}
                    onChange={(e) => setElementoEditando({ ...elementoEditando, categoria: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-[var(--color-border)] bg-white text-sm text-[var(--color-primary-dark)] focus:outline-none focus:border-[var(--color-primary-dark)]"
                  >
                    <option value="Lencería y Ropa de Cama">Lencería y Ropa de Cama</option>
                    <option value="Aseo y Cuidado Personal">Aseo y Cuidado Personal</option>
                    <option value="Menaje">Menaje</option>
                    <option value="Ayudas Técnicas">Ayudas Técnicas</option>
                    <option value="Vestuario">Vestuario</option>
                    <option value="Otro">Otro</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[var(--color-primary-dark)] mb-1">
                    Cantidad por Defecto *
                  </label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={elementoEditando.cantidadDefecto || 1}
                    onChange={(e) => setElementoEditando({ ...elementoEditando, cantidadDefecto: parseInt(e.target.value) || 1 })}
                    className="w-full px-3.5 py-2 rounded-xl border border-[var(--color-border)] bg-white text-sm text-[var(--color-primary-dark)] focus:outline-none focus:border-[var(--color-primary-dark)]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[var(--color-primary-dark)] mb-1">
                    Periodicidad de Cambio (Meses)
                  </label>
                  <select
                    value={elementoEditando.frecuenciaCambioMeses ?? ''}
                    onChange={(e) => {
                      const val = e.target.value === '' ? null : parseInt(e.target.value);
                      setElementoEditando({ ...elementoEditando, frecuenciaCambioMeses: val });
                    }}
                    className="w-full px-3.5 py-2 rounded-xl border border-[var(--color-border)] bg-white text-sm text-[var(--color-primary-dark)] focus:outline-none focus:border-[var(--color-primary-dark)]"
                  >
                    <option value="">Entrega Única (Sin reposición periódica)</option>
                    <option value="1">Cada mes (1 mes) - Consumibles de higiene</option>
                    <option value="3">Cada trimestre (3 meses)</option>
                    <option value="6">Cada semestre (6 meses) - Toallas / calzado</option>
                    <option value="12">Cada año (12 meses) - Sábanas / almohadas</option>
                    <option value="24">Cada 2 años (24 meses) - Cobijas térmicas / colchas</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[var(--color-primary-dark)] mb-1">
                  Descripción o Especificaciones
                </label>
                <textarea
                  rows={2}
                  value={elementoEditando.descripcion || ''}
                  onChange={(e) => setElementoEditando({ ...elementoEditando, descripcion: e.target.value })}
                  placeholder="Especificaciones técnicas, telas hipoalergénicas, medidas estándar, etc."
                  className="w-full px-3.5 py-2 rounded-xl border border-[var(--color-border)] bg-white text-sm text-[var(--color-primary-dark)] focus:outline-none focus:border-[var(--color-primary-dark)]"
                />
              </div>

              <div className="flex flex-wrap items-center gap-6 pt-2">
                <label className="flex items-center gap-2 cursor-pointer text-xs font-bold text-[var(--color-primary-dark)]">
                  <input
                    type="checkbox"
                    checked={elementoEditando.esSugeridoIngreso ?? true}
                    onChange={(e) => setElementoEditando({ ...elementoEditando, esSugeridoIngreso: e.target.checked })}
                    className="rounded border-[var(--color-border)] text-[var(--color-primary-dark)] focus:ring-[var(--color-primary-dark)]"
                  />
                  <span>Sugerir automáticamente al admitir un residente</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer text-xs font-bold text-[var(--color-primary-dark)]">
                  <input
                    type="checkbox"
                    checked={elementoEditando.estado === 'Activo'}
                    onChange={(e) => setElementoEditando({ ...elementoEditando, estado: e.target.checked ? 'Activo' : 'Inactivo' })}
                    className="rounded border-[var(--color-border)] text-[var(--color-primary-dark)] focus:ring-[var(--color-primary-dark)]"
                  />
                  <span>Artículo Activo en el catálogo</span>
                </label>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-[var(--color-border)]">
                <button
                  type="button"
                  onClick={() => setModoEdicion(false)}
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
        <div className="p-4 border-t border-[var(--color-border)] bg-[var(--color-page-bg)] flex items-center justify-between">
          <span className="text-xs text-[var(--color-text-sec)]">
            Los artículos activos con "En Admisión" aparecerán pre-seleccionados al admitir nuevos residentes.
          </span>
          <button
            type="button"
            onClick={() => {
              setIsGestionDotacionOpen(false);
              setModoEdicion(false);
            }}
            className="px-5 py-2.5 bg-[var(--color-primary-dark)] hover:bg-[var(--color-primary-dark)] text-white font-bold rounded-xl text-xs transition-colors cursor-pointer"
          >
            Cerrar Gestión
          </button>
        </div>
      </div>
    </div>
  );
};
