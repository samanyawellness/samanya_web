import React, { useState, useMemo, useEffect } from 'react';
import {
  X,
  Package,
  AlertTriangle,
  Layers,
  ArrowLeftRight,
  TrendingDown,
  Building2,
  Calendar,
  Clock,
  User,
  Plus,
  ArrowDownLeft,
  CheckCircle2,
  DollarSign,
  History,
  FileText,
  Boxes,
  Search,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import {
  SedeCentro,
  InventarioStockSede,
  BodegaSede,
  ArticuloCatalogo,
  TrasladoSedes
} from '../../types';

export type TipoKPIModal = 'ARTICULOS_STOCK' | 'STOCK_BAJO' | 'UNIDADES_TOTALES' | 'TRASLADOS_RECIBIR';

interface ModalDetalleKPIProps {
  isOpen: boolean;
  tipoKPI: TipoKPIModal | null;
  onClose: () => void;
  activeSede: SedeCentro;
  stockDeSede: InventarioStockSede[];
  bodegasDeSede: BodegaSede[];
  articulosCatalogo: ArticuloCatalogo[];
  trasladosPendientes: TrasladoSedes[];
  manejaPrecios: boolean;
  permiteTraslados: boolean;
  onVerEnTablaStock: (filtroAlerta?: 'TODOS' | 'BAJO') => void;
  onVerEnTraslados: () => void;
  onRecibirTraslado: (idTraslado: number, codigo: string) => Promise<void>;
  onAbrirMovimiento: () => void;
  onAbrirTraslado: () => void;
  onVerKardexArticulo: (articulo: ArticuloCatalogo) => void;
}

export const ModalDetalleKPI: React.FC<ModalDetalleKPIProps> = ({
  isOpen,
  tipoKPI,
  onClose,
  activeSede,
  stockDeSede,
  bodegasDeSede,
  articulosCatalogo,
  trasladosPendientes,
  manejaPrecios,
  permiteTraslados,
  onVerEnTablaStock,
  onVerEnTraslados,
  onRecibirTraslado,
  onAbrirMovimiento,
  onAbrirTraslado,
  onVerKardexArticulo
}) => {
  // Estado local para buscador y paginación dentro del modal
  const [searchTerm, setSearchTerm] = useState('');
  const [paginaActual, setPaginaActual] = useState(1);
  const itemsPorPagina = 6;

  // Reiniciar filtros de búsqueda y página cuando cambia el KPI o se abre el modal
  useEffect(() => {
    setSearchTerm('');
    setPaginaActual(1);
  }, [tipoKPI, isOpen]);

  // Cálculos de items con stock bajo
  const itemsBajos = useMemo(() => {
    return stockDeSede.filter((s) => s.estadoSuministro === 'BAJO');
  }, [stockDeSede]);

  // Filtrado y paginación para ARTICULOS_STOCK
  const stockFiltrado = useMemo(() => {
    if (!searchTerm.trim()) return stockDeSede;
    const q = searchTerm.toLowerCase();
    return stockDeSede.filter((item) => {
      const art = articulosCatalogo.find((a) => a.id === item.idArticulo);
      const cod = (item.codigoArticulo || '').toLowerCase();
      const nom = (item.nombreArticulo || '').toLowerCase();
      const cat = (item.categoria || '').toLowerCase();
      const bod = (item.nombreBodega || '').toLowerCase();
      const desc = (art?.descripcion || '').toLowerCase();
      return cod.includes(q) || nom.includes(q) || cat.includes(q) || bod.includes(q) || desc.includes(q);
    });
  }, [stockDeSede, searchTerm, articulosCatalogo]);

  const totalPaginasStock = Math.ceil(stockFiltrado.length / itemsPorPagina) || 1;
  const stockPaginado = useMemo(() => {
    const inicio = (paginaActual - 1) * itemsPorPagina;
    return stockFiltrado.slice(inicio, inicio + itemsPorPagina);
  }, [stockFiltrado, paginaActual, itemsPorPagina]);

  // Filtrado y paginación para STOCK_BAJO
  const itemsBajosFiltrados = useMemo(() => {
    if (!searchTerm.trim()) return itemsBajos;
    const q = searchTerm.toLowerCase();
    return itemsBajos.filter((item) => {
      const cod = (item.codigoArticulo || '').toLowerCase();
      const nom = (item.nombreArticulo || '').toLowerCase();
      const cat = (item.categoria || '').toLowerCase();
      const bod = (item.nombreBodega || '').toLowerCase();
      return cod.includes(q) || nom.includes(q) || cat.includes(q) || bod.includes(q);
    });
  }, [itemsBajos, searchTerm]);

  const totalPaginasBajos = Math.ceil(itemsBajosFiltrados.length / 4) || 1;
  const itemsBajosPaginados = useMemo(() => {
    const inicio = (paginaActual - 1) * 4;
    return itemsBajosFiltrados.slice(inicio, inicio + 4);
  }, [itemsBajosFiltrados, paginaActual]);

  // Filtrado y paginación para TRASLADOS_RECIBIR
  const trasladosFiltrados = useMemo(() => {
    if (!searchTerm.trim()) return trasladosPendientes;
    const q = searchTerm.toLowerCase();
    return trasladosPendientes.filter((t) => {
      const cod = (t.codigoTraslado || '').toLowerCase();
      const ori = (t.nombreCentroOrigen || '').toLowerCase();
      const des = (t.nombreCentroDestino || '').toLowerCase();
      const obs = (t.notasDespacho || '').toLowerCase();
      const matchItem = t.detalles.some((d) => (d.nombreArticulo || '').toLowerCase().includes(q));
      return cod.includes(q) || ori.includes(q) || des.includes(q) || obs.includes(q) || matchItem;
    });
  }, [trasladosPendientes, searchTerm]);

  const totalPaginasTraslados = Math.ceil(trasladosFiltrados.length / 3) || 1;
  const trasladosPaginados = useMemo(() => {
    const inicio = (paginaActual - 1) * 3;
    return trasladosFiltrados.slice(inicio, inicio + 3);
  }, [trasladosFiltrados, paginaActual]);

  // Cálculos de distribución por bodega
  const desgloseBodegas = useMemo(() => {
    return bodegasDeSede.map((b) => {
      const itemsBodega = stockDeSede.filter((s) => s.idBodega === b.id);
      const totalUds = itemsBodega.reduce((acc, curr) => acc + curr.cantidadDisponible, 0);
      const valorTot = itemsBodega.reduce((acc, curr) => acc + (curr.valorTotalStock || 0), 0);
      return {
        bodega: b,
        totalArticulos: itemsBodega.length,
        totalUnidades: totalUds,
        valorTotal: valorTot
      };
    });
  }, [bodegasDeSede, stockDeSede]);

  // Cálculos de distribución por categoría
  const desgloseCategorias = useMemo(() => {
    const categoriasMap = new Map<
      string,
      { nombre: string; color?: string; totalUds: number; totalArticulos: number }
    >();
    stockDeSede.forEach((s) => {
      const cat = s.categoria || 'General';
      if (!categoriasMap.has(cat)) {
        categoriasMap.set(cat, {
          nombre: cat,
          color: s.colorCategoria,
          totalUds: 0,
          totalArticulos: 0
        });
      }
      const c = categoriasMap.get(cat)!;
      c.totalUds += s.cantidadDisponible;
      c.totalArticulos += 1;
    });
    return Array.from(categoriasMap.values());
  }, [stockDeSede]);

  const totalUnidadesFisicas = useMemo(() => {
    return stockDeSede.reduce((acc, curr) => acc + curr.cantidadDisponible, 0);
  }, [stockDeSede]);

  const valorTotalInventario = useMemo(() => {
    return stockDeSede.reduce((acc, curr) => acc + (curr.valorTotalStock || 0), 0);
  }, [stockDeSede]);

  if (!isOpen || !tipoKPI) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 modal-backdrop animate-in fade-in duration-150">
      <div className="bg-white rounded-2xl max-w-4xl w-full border border-[var(--color-border)] shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* ========================================================================= */}
        {/* HEADER DEL MODAL */}
        {/* ========================================================================= */}
        <div className="px-5 py-4 bg-[var(--color-card-bg)] text-[var(--color-text-main)] border-b border-[var(--color-border)] flex items-center justify-between shrink-0">
          <h3 className="font-serif text-base font-bold text-[var(--color-text-main)]">
            {tipoKPI === 'ARTICULOS_STOCK' && `Artículos en Stock (${stockDeSede.length})`}
            {tipoKPI === 'STOCK_BAJO' && `Artículos con Stock Bajo / Reorden (${itemsBajos.length})`}
            {tipoKPI === 'UNIDADES_TOTALES' &&
              (manejaPrecios
                ? `Valorización de Stock ($${valorTotalInventario.toLocaleString('es-CO')})`
                : `Unidades Físicas Totales (${totalUnidadesFisicas.toLocaleString('es-CO')} uds.)`)}
            {tipoKPI === 'TRASLADOS_RECIBIR' && `Traslados Por Recibir (${trasladosPendientes.length})`}
          </h3>

          <button
            type="button"
            onClick={onClose}
            className="w-11 h-11 rounded-full hover:bg-[var(--color-page-bg)] text-[var(--color-text-sec)] flex items-center justify-center transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* ========================================================================= */}
        {/* CUERPO DEL MODAL (SEGÚN TIPO DE KPI) */}
        {/* ========================================================================= */}
        <div className="p-6 overflow-y-auto flex-1 space-y-5">
          {/* ----------------------------------------------------------------------- */}
          {/* CASO 1: ARTÍCULOS EN STOCK */}
          {/* ----------------------------------------------------------------------- */}
          {tipoKPI === 'ARTICULOS_STOCK' && (
            <div className="space-y-4">
              {/* Buscador y Resumen */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[var(--color-page-bg)] p-3 rounded-2xl border border-[var(--color-border)]">
                <div className="relative flex-1 min-w-[220px]">
                  <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--color-text-sec)]" />
                  <input
                    type="text"
                    placeholder="Buscar por código, artículo, bodega o categoría..."
                    value={searchTerm}
                    onChange={(e) => {
                      setSearchTerm(e.target.value);
                      setPaginaActual(1);
                    }}
                    className="w-full pl-10 pr-8 py-2 rounded-xl border border-[var(--color-border)] bg-white text-xs font-semibold text-[var(--color-primary-dark)] focus:outline-none focus:border-[var(--color-accent)]"
                  />
                  {searchTerm && (
                    <button
                      type="button"
                      onClick={() => {
                        setSearchTerm('');
                        setPaginaActual(1);
                      }}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--color-text-sec)] hover:text-[var(--color-text-sec)] p-1"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-3 text-xs text-[var(--color-text-sec)]">
                  <span>
                    Mostrando <strong>{stockFiltrado.length}</strong> de <strong>{stockDeSede.length}</strong> artículos
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onVerEnTablaStock('TODOS');
                    }}
                    className="font-bold text-[var(--color-primary-dark)] hover:text-[var(--color-accent)] underline cursor-pointer whitespace-nowrap"
                  >
                    Ver en tabla general →
                  </button>
                </div>
              </div>

              {/* Tabla de Artículos en Stock */}
              <div className="border border-[var(--color-border)] rounded-2xl overflow-hidden bg-white shadow-2xs">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-[var(--color-primary-dark)] text-white font-serif">
                      <tr>
                        <th className="py-3 px-3">Código</th>
                        <th className="py-3 px-3">Artículo / Categoría</th>
                        <th className="py-3 px-3">Bodega</th>
                        <th className="py-3 px-3 text-center">Disponible</th>
                        <th className="py-3 px-3 text-center">Stock Mínimo</th>
                        {/* Columna de Estado ampliada con ancho y alineación generosos */}
                        <th className="py-3 px-4 text-center min-w-[130px] w-36">Estado</th>
                        <th className="py-3 px-3 text-right">Acción</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--color-border)]">
                      {stockPaginado.length === 0 ? (
                        <tr>
                          <td colSpan={7} className="py-8 text-center text-[var(--color-text-sec)]">
                            No se encontraron artículos con el criterio de búsqueda "{searchTerm}".
                          </td>
                        </tr>
                      ) : (
                        stockPaginado.map((item) => {
                          const art = articulosCatalogo.find((a) => a.id === item.idArticulo);
                          const esBajo = item.estadoSuministro === 'BAJO';
                          const uEmpaque = art?.unidadesPorEmpaque || 1;
                          const empaquesTexto =
                            uEmpaque > 1
                              ? `${Math.floor(item.cantidadDisponible / uEmpaque)} ${art?.tipoEmpaque || 'paq'}(s) + ${item.cantidadDisponible % uEmpaque} uds`
                              : null;

                          return (
                            <tr key={item.id} className="hover:bg-[var(--color-page-bg)] transition-colors">
                              <td className="py-3 px-3 font-sans font-bold text-[var(--color-primary-dark)]">
                                {item.codigoArticulo}
                              </td>
                              <td className="py-3 px-3">
                                <div className="font-bold text-[var(--color-primary-dark)]">{item.nombreArticulo}</div>
                                <div className="flex items-center gap-1.5 mt-0.5">
                                  <span
                                    className="text-[10px] font-bold px-1.5 py-0.2 rounded text-white"
                                    style={{ backgroundColor: item.colorCategoria || '#0EA5E9' }}
                                  >
                                    {item.categoria}
                                  </span>
                                  {empaquesTexto && (
                                    <span className="text-[10px] text-[var(--color-text-sec)] font-sans">
                                      {empaquesTexto}
                                    </span>
                                  )}
                                </div>
                              </td>
                              <td className="py-3 px-3 text-[var(--color-text-sec)]">{item.nombreBodega}</td>
                              <td className="py-3 px-3 text-center font-sans font-bold text-sm text-[var(--color-primary-dark)]">
                                {item.cantidadDisponible} <span className="text-[10px] font-normal text-[var(--color-text-sec)]">{item.unidadMedida}s</span>
                              </td>
                              <td className="py-3 px-3 text-center font-sans text-[var(--color-text-sec)]">
                                {item.stockMinimo} uds
                              </td>
                              {/* Celda de Estado con badge sin saltos de línea (whitespace-nowrap) */}
                              <td className="py-3 px-4 text-center min-w-[130px]">
                                <span
                                  className={`text-[11px] font-bold px-3 py-1 rounded-full whitespace-nowrap inline-flex items-center justify-center shadow-2xs ${
                                    esBajo
                                      ? 'bg-[var(--color-alert-bg)] text-[var(--color-alert-text)] border border-[var(--color-alert-text)]/30'
                                      : 'bg-[var(--color-success-bg)] text-[var(--color-success-text)] border border-[var(--color-success-text)]/30'
                                  }`}
                                >
                                  {esBajo ? 'Stock Bajo' : 'Óptimo'}
                                </span>
                              </td>
                              <td className="py-3 px-3 text-right">
                                {art && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      onClose();
                                      onVerKardexArticulo(art);
                                    }}
                                    className="py-1 px-2.5 bg-[var(--color-page-bg)] hover:bg-[#EAE7DC] text-[var(--color-primary-dark)] font-bold text-[11px] rounded-lg border border-[var(--color-border)] transition-colors cursor-pointer inline-flex items-center gap-1"
                                  >
                                    <History className="w-3 h-3 text-[var(--color-accent)]" />
                                    <span>Kardex</span>
                                  </button>
                                )}
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>

                {/* Barra de Paginación */}
                {totalPaginasStock > 1 && (
                  <div className="flex items-center justify-between px-4 py-2.5 bg-[var(--color-page-bg)] border-t border-[var(--color-border)] text-xs">
                    <span className="text-[var(--color-text-sec)] font-sans">
                      Página {paginaActual} de {totalPaginasStock} ({stockFiltrado.length} artículos)
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={paginaActual === 1}
                        onClick={() => setPaginaActual((prev) => Math.max(1, prev - 1))}
                        className="px-2.5 py-1 rounded-lg border border-[var(--color-border)] bg-white text-[var(--color-primary-dark)] hover:bg-[#EAE7DC] disabled:opacity-40 disabled:cursor-not-allowed transition-colors inline-flex items-center gap-1 font-semibold"
                      >
                        <ChevronLeft className="w-3.5 h-3.5" />
                        <span>Anterior</span>
                      </button>
                      <span className="font-bold text-[var(--color-primary-dark)] px-2 font-sans">
                        {paginaActual}
                      </span>
                      <button
                        type="button"
                        disabled={paginaActual === totalPaginasStock}
                        onClick={() => setPaginaActual((prev) => Math.min(totalPaginasStock, prev + 1))}
                        className="px-2.5 py-1 rounded-lg border border-[var(--color-border)] bg-white text-[var(--color-primary-dark)] hover:bg-[#EAE7DC] disabled:opacity-40 disabled:cursor-not-allowed transition-colors inline-flex items-center gap-1 font-semibold"
                      >
                        <span>Siguiente</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ----------------------------------------------------------------------- */}
          {/* CASO 2: STOCK BAJO / REORDEN */}
          {/* ----------------------------------------------------------------------- */}
          {tipoKPI === 'STOCK_BAJO' && (
            <div className="space-y-4">
              {itemsBajos.length === 0 ? (
                <div className="p-8 text-center bg-[#F0FDF4] rounded-2xl border border-[#BBF7D0] space-y-2">
                  <CheckCircle2 className="w-12 h-12 text-[var(--color-success-text)] mx-auto" />
                  <h4 className="font-serif font-bold text-base text-[var(--color-success-text)]">
                    ¡Niveles Óptimos de Existencias!
                  </h4>
                  <p className="text-xs text-[var(--color-success-text)] max-w-md mx-auto">
                    Actualmente ningún artículo se encuentra por debajo de su umbral mínimo de seguridad en {activeSede.nombre}.
                  </p>
                </div>
              ) : (
                <>
                  <div className="p-3.5 bg-[var(--color-pending-bg)] rounded-2xl border border-[var(--color-accent)] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                    <div className="flex items-center gap-2 text-[var(--color-pending-text)]">
                      <AlertTriangle className="w-4 h-4 text-[var(--color-accent)] shrink-0" />
                      <span>
                        Se detectaron <strong>{itemsBajos.length}</strong> artículo(s) con existencias críticas que requieren reposición.
                      </span>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onAbrirMovimiento();
                        }}
                        className="px-3 py-1.5 bg-[var(--color-primary-dark)] hover:bg-[var(--color-primary)] text-white font-bold text-xs rounded-xl transition-all cursor-pointer flex items-center gap-1 shadow-2xs"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Registrar Entrada</span>
                      </button>
                    </div>
                  </div>

                  {/* Buscador de artículos con stock bajo */}
                  {itemsBajos.length > 3 && (
                    <div className="relative">
                      <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--color-text-sec)]" />
                      <input
                        type="text"
                        placeholder="Buscar artículo en alerta por código, nombre o bodega..."
                        value={searchTerm}
                        onChange={(e) => {
                          setSearchTerm(e.target.value);
                          setPaginaActual(1);
                        }}
                        className="w-full pl-10 pr-8 py-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-page-bg)] text-xs font-semibold text-[var(--color-primary-dark)] focus:outline-none focus:border-[var(--color-accent)]"
                      />
                      {searchTerm && (
                        <button
                          type="button"
                          onClick={() => setSearchTerm('')}
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--color-text-sec)] hover:text-[var(--color-text-sec)] p-1"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {itemsBajosPaginados.map((item) => {
                      const art = articulosCatalogo.find((a) => a.id === item.idArticulo);
                      const deficit = Math.max(0, item.stockMinimo - item.cantidadDisponible);

                      return (
                        <div
                          key={item.id}
                          className="p-4 bg-white rounded-2xl border-2 border-[var(--color-alert-text)]/30 shadow-2xs space-y-3"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <span className="text-[10px] font-sans font-bold px-2 py-0.5 rounded bg-[var(--color-alert-bg)] text-[var(--color-alert-text)] border border-[var(--color-alert-text)]/30">
                                  {item.codigoArticulo}
                                </span>
                                <span className="text-[10px] font-bold text-[var(--color-text-sec)]">
                                  {item.categoria}
                                </span>
                              </div>
                              <h5 className="font-bold text-sm text-[var(--color-primary-dark)] mt-1">
                                {item.nombreArticulo}
                              </h5>
                              <p className="text-[11px] text-[var(--color-text-sec)] flex items-center gap-1">
                                <Building2 className="w-3 h-3 text-[var(--color-primary)]" />
                                <span>{item.nombreBodega}</span>
                              </p>
                            </div>

                            <span className="text-[11px] font-bold font-sans px-2 py-0.5 rounded-full bg-[var(--color-alert-text)] text-white animate-pulse whitespace-nowrap">
                              Déficit: {deficit} uds
                            </span>
                          </div>

                          {/* Comparativa */}
                          <div className="grid grid-cols-3 gap-2 p-2.5 bg-[var(--color-page-bg)] rounded-xl border border-[var(--color-border)] text-center text-xs">
                            <div>
                              <span className="text-[10px] text-[var(--color-text-sec)] uppercase block font-semibold">
                                Saldo Actual
                              </span>
                              <span className="font-sans font-bold text-base text-[var(--color-alert-text)]">
                                {item.cantidadDisponible} {item.unidadMedida}s
                              </span>
                            </div>
                            <div>
                              <span className="text-[10px] text-[var(--color-text-sec)] uppercase block font-semibold">
                                Stock Mínimo
                              </span>
                              <span className="font-sans font-bold text-base text-[var(--color-primary-dark)]">
                                {item.stockMinimo} uds
                              </span>
                            </div>
                            <div>
                              <span className="text-[10px] text-[var(--color-text-sec)] uppercase block font-semibold">
                                Punto Reorden
                              </span>
                              <span className="font-sans font-bold text-base text-[var(--color-pending-text)]">
                                {item.puntoReorden || item.stockMinimo * 1.5} uds
                              </span>
                            </div>
                          </div>

                          {/* Acciones */}
                          <div className="flex items-center gap-2 pt-1">
                            <button
                              type="button"
                              onClick={() => {
                                onClose();
                                onAbrirMovimiento();
                              }}
                              className="flex-1 py-1.5 px-3 bg-[var(--color-primary-dark)] hover:bg-[var(--color-primary-dark)] text-white rounded-xl text-xs font-bold transition-colors cursor-pointer flex items-center justify-center gap-1"
                            >
                              <Plus className="w-3.5 h-3.5 text-[var(--color-accent)]" />
                              <span>Reabastecer</span>
                            </button>

                            {art && (
                              <button
                                type="button"
                                onClick={() => {
                                  onClose();
                                  onVerKardexArticulo(art);
                                }}
                                className="py-1.5 px-3 bg-[var(--color-page-bg)] hover:bg-[#EAE7DC] text-[var(--color-primary-dark)] border border-[var(--color-border)] rounded-xl text-xs font-bold transition-colors cursor-pointer flex items-center gap-1"
                              >
                                <History className="w-3.5 h-3.5 text-[var(--color-accent)]" />
                                <span>Kardex</span>
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Paginación Stock Bajo */}
                  {totalPaginasBajos > 1 && (
                    <div className="flex items-center justify-between px-4 py-2 bg-[var(--color-page-bg)] border border-[var(--color-border)] rounded-xl text-xs">
                      <span className="text-[var(--color-text-sec)] font-sans">
                        Página {paginaActual} de {totalPaginasBajos}
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          disabled={paginaActual === 1}
                          onClick={() => setPaginaActual((prev) => Math.max(1, prev - 1))}
                          className="px-2.5 py-1 rounded-lg border border-[var(--color-border)] bg-white text-[var(--color-primary-dark)] hover:bg-[#EAE7DC] disabled:opacity-40 disabled:cursor-not-allowed font-semibold"
                        >
                          Anterior
                        </button>
                        <span className="font-sans font-bold">{paginaActual}</span>
                        <button
                          type="button"
                          disabled={paginaActual === totalPaginasBajos}
                          onClick={() => setPaginaActual((prev) => Math.min(totalPaginasBajos, prev + 1))}
                          className="px-2.5 py-1 rounded-lg border border-[var(--color-border)] bg-white text-[var(--color-primary-dark)] hover:bg-[#EAE7DC] disabled:opacity-40 disabled:cursor-not-allowed font-semibold"
                        >
                          Siguiente
                        </button>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          )}

          {/* ----------------------------------------------------------------------- */}
          {/* CASO 3: UNIDADES TOTALES / VALORIZACIÓN */}
          {/* ----------------------------------------------------------------------- */}
          {tipoKPI === 'UNIDADES_TOTALES' && (
            <div className="space-y-6">
              {/* Tarjetas resumen */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl bg-[var(--color-page-bg)] border border-[var(--color-border)] flex items-center justify-between">
                  <div>
                    <span className="text-xs font-sans uppercase text-[var(--color-text-sec)] font-semibold">
                      Total Existencias
                    </span>
                    <div className="text-2xl font-serif font-bold text-[var(--color-primary-dark)] mt-1">
                      {totalUnidadesFisicas.toLocaleString('es-CO')} uds.
                    </div>
                    <span className="text-[11px] text-[var(--color-text-sec)]">
                      Distribuido en {bodegasDeSede.length} bodega(s)
                    </span>
                  </div>
                  <div className="w-12 h-12 rounded-2xl bg-[var(--color-primary-dark)]/10 text-[var(--color-primary-dark)] flex items-center justify-center">
                    <Layers className="w-6 h-6" />
                  </div>
                </div>

                {manejaPrecios ? (
                  <div className="p-4 rounded-2xl bg-[var(--color-page-bg)] border border-[var(--color-border)] flex items-center justify-between">
                    <div>
                      <span className="text-xs font-sans uppercase text-[var(--color-text-sec)] font-semibold">
                        Valorización Total (COP)
                      </span>
                      <div className="text-2xl font-serif font-bold text-[var(--color-primary-dark)] mt-1">
                        ${valorTotalInventario.toLocaleString('es-CO')}
                      </div>
                      <span className="text-[11px] text-[var(--color-text-sec)]">
                        Cálculo a costo estándar
                      </span>
                    </div>
                    <div className="w-12 h-12 rounded-2xl bg-[var(--color-accent-strong)]/20 text-[var(--color-accent)] flex items-center justify-center">
                      <DollarSign className="w-6 h-6" />
                    </div>
                  </div>
                ) : (
                  <div className="p-4 rounded-2xl bg-[var(--color-page-bg)] border border-[var(--color-border)] flex items-center justify-between">
                    <div>
                      <span className="text-xs font-sans uppercase text-[var(--color-text-sec)] font-semibold">
                        Líneas de Artículos
                      </span>
                      <div className="text-2xl font-serif font-bold text-[var(--color-primary-dark)] mt-1">
                        {stockDeSede.length}
                      </div>
                      <span className="text-[11px] text-[var(--color-text-sec)]">
                        En {desgloseCategorias.length} categoría(s)
                      </span>
                    </div>
                    <div className="w-12 h-12 rounded-2xl bg-[var(--color-primary)]/10 text-[var(--color-primary)] flex items-center justify-center">
                      <Boxes className="w-6 h-6" />
                    </div>
                  </div>
                )}
              </div>

              {/* Distribución por Bodega */}
              <div>
                <h4 className="font-serif font-bold text-sm text-[var(--color-primary-dark)] mb-3 flex items-center gap-2">
                  <Building2 className="w-4 h-4 text-[var(--color-accent)]" />
                  <span>Distribución por Bodega Física</span>
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {desgloseBodegas.map((item) => {
                    const pct = totalUnidadesFisicas > 0 ? Math.round((item.totalUnidades / totalUnidadesFisicas) * 100) : 0;
                    return (
                      <div
                        key={item.bodega.id}
                        className="p-4 bg-white rounded-2xl border border-[var(--color-border)] shadow-2xs space-y-2"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-xs text-[var(--color-primary-dark)]">
                            {item.bodega.nombreBodega}
                          </span>
                          <span className="text-[10px] font-sans font-bold px-2 py-0.5 rounded-full bg-[var(--color-primary-dark)]/10 text-[var(--color-primary-dark)]">
                            {item.bodega.esBodegaPrincipal ? 'Principal' : item.bodega.codigoBodega}
                          </span>
                        </div>

                        <div className="flex items-baseline justify-between text-xs pt-1">
                          <span className="text-[var(--color-text-sec)]">Existencias:</span>
                          <span className="font-sans font-bold text-sm text-[var(--color-primary-dark)]">
                            {item.totalUnidades.toLocaleString('es-CO')} uds ({pct}%)
                          </span>
                        </div>

                        {manejaPrecios && (
                          <div className="flex items-baseline justify-between text-xs">
                            <span className="text-[var(--color-text-sec)]">Valorización:</span>
                            <span className="font-sans font-bold text-xs text-[var(--color-accent)]">
                              ${item.valorTotal.toLocaleString('es-CO')}
                            </span>
                          </div>
                        )}

                        <div className="w-full h-1.5 bg-[var(--color-surface-muted)] rounded-full overflow-hidden">
                          <div
                            className="h-full bg-[var(--color-primary)] rounded-full transition-all"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Distribución por Categoría */}
              <div>
                <h4 className="font-serif font-bold text-sm text-[var(--color-primary-dark)] mb-3 flex items-center gap-2">
                  <Layers className="w-4 h-4 text-[var(--color-accent)]" />
                  <span>Existencias por Categoría</span>
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {desgloseCategorias.map((cat) => {
                    const pct = totalUnidadesFisicas > 0 ? Math.round((cat.totalUds / totalUnidadesFisicas) * 100) : 0;
                    return (
                      <div
                        key={cat.nombre}
                        className="p-3 bg-white rounded-2xl border border-[var(--color-border)] shadow-2xs text-xs space-y-1"
                      >
                        <div className="flex items-center gap-2">
                          <div
                            className="w-2.5 h-2.5 rounded-full shrink-0"
                            style={{ backgroundColor: cat.color || '#068591' }}
                          />
                          <span className="font-bold text-[var(--color-primary-dark)] truncate">{cat.nombre}</span>
                        </div>
                        <div className="flex items-baseline justify-between pt-1">
                          <span className="text-[var(--color-text-sec)] font-sans">{cat.totalArticulos} artículos</span>
                          <span className="font-sans font-bold text-[var(--color-primary-dark)]">{cat.totalUds} uds ({pct}%)</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* ----------------------------------------------------------------------- */}
          {/* CASO 4: TRASLADOS EN TRÁNSITO */}
          {/* ----------------------------------------------------------------------- */}
          {tipoKPI === 'TRASLADOS_RECIBIR' && (
            <div className="space-y-4">
              {trasladosPendientes.length === 0 ? (
                <div className="p-8 text-center bg-[#F0FDF4] rounded-2xl border border-[#BBF7D0] space-y-2">
                  <CheckCircle2 className="w-12 h-12 text-[var(--color-success-text)] mx-auto" />
                  <h4 className="font-serif font-bold text-base text-[var(--color-success-text)]">
                    Sin Envíos Pendientes
                  </h4>
                  <p className="text-xs text-[var(--color-success-text)] max-w-md mx-auto">
                    Actualmente no hay traslados en tránsito en camino hacia la sede {activeSede.nombre}.
                  </p>
                </div>
              ) : (
                <>
                  <div className="p-3 bg-[var(--color-special-bg)] rounded-2xl border border-[var(--color-primary)]/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-[var(--color-primary-dark)]">
                    <div className="flex items-center gap-2">
                      <ArrowLeftRight className="w-4 h-4 text-[var(--color-primary-dark)] shrink-0" />
                      <span>
                        Se registran <strong>{trasladosPendientes.length}</strong> traslado(s) inter-sedes en ruta hacia esta sede.
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onVerEnTraslados();
                      }}
                      className="font-bold text-[var(--color-primary-dark)] hover:text-[var(--color-primary-dark)] underline cursor-pointer whitespace-nowrap"
                    >
                      Ir a vista de traslados →
                    </button>
                  </div>

                  {/* Buscador de traslados si hay más de 2 */}
                  {trasladosPendientes.length > 2 && (
                    <div className="relative">
                      <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--color-text-sec)]" />
                      <input
                        type="text"
                        placeholder="Buscar por código de traslado, sede origen o artículo..."
                        value={searchTerm}
                        onChange={(e) => {
                          setSearchTerm(e.target.value);
                          setPaginaActual(1);
                        }}
                        className="w-full pl-10 pr-8 py-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-page-bg)] text-xs font-semibold text-[var(--color-primary-dark)] focus:outline-none focus:border-[var(--color-accent)]"
                      />
                      {searchTerm && (
                        <button
                          type="button"
                          onClick={() => setSearchTerm('')}
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--color-text-sec)] hover:text-[var(--color-text-sec)] p-1"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  )}

                  <div className="space-y-3">
                    {trasladosPaginados.map((t) => (
                      <div
                        key={t.id}
                        className="p-4 bg-white rounded-2xl border border-[var(--color-border)] shadow-2xs space-y-3"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#EAE7DC] pb-3">
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-sans font-bold text-sm text-[var(--color-primary-dark)]">
                                {t.codigoTraslado}
                              </span>
                              <span className="text-[10px] font-sans font-bold px-2 py-0.5 rounded-full bg-[var(--color-pending-bg)] text-[var(--color-pending-text)] border border-[var(--color-pending-border)]">
                                EN TRÁNSITO
                              </span>
                            </div>
                            <div className="text-xs text-[var(--color-text-sec)] mt-1 flex items-center gap-1.5">
                              <span className="font-semibold text-[var(--color-accent)]">
                                Desde: {t.nombreCentroOrigen}
                              </span>
                              <span>→</span>
                              <span className="font-semibold text-[var(--color-primary)]">
                                Hacia: {t.nombreCentroDestino}
                              </span>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={async () => {
                              await onRecibirTraslado(t.id, t.codigoTraslado);
                              onClose();
                            }}
                            className="px-4 py-2 bg-[var(--color-primary-dark)] hover:bg-[var(--color-primary-dark)] text-white font-bold text-xs rounded-xl shadow-xs transition-colors cursor-pointer flex items-center justify-center gap-1.5 whitespace-nowrap"
                          >
                            <CheckCircle2 className="w-4 h-4 text-[var(--color-accent)]" />
                            <span>Recibir en Bodega</span>
                          </button>
                        </div>

                        {/* Insumos que viajan en el furgón */}
                        <div className="space-y-1.5">
                          <span className="text-[10px] font-sans uppercase text-[var(--color-text-sec)] font-semibold block">
                            Insumos en Despacho ({t.detalles.length}):
                          </span>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {t.detalles.map((det) => (
                              <div
                                key={det.id}
                                className="p-2 rounded-xl bg-[var(--color-page-bg)] border border-[#EAE7DC] text-xs flex items-center justify-between"
                              >
                                <div>
                                  <div className="font-bold text-[var(--color-primary-dark)]">{det.nombreArticulo}</div>
                                  <div className="text-[10px] font-sans text-[var(--color-text-sec)]">
                                    {det.codigoArticulo} {det.numeroLote ? `• Lote: ${det.numeroLote}` : ''}
                                  </div>
                                </div>
                                <span className="font-sans font-bold text-xs text-[var(--color-primary)] px-2 py-0.5 rounded bg-[var(--color-success-bg)] border border-[var(--color-success-text)]/30">
                                  {det.cantidadEnviada} {det.unidadMedida}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>

                        {t.notasDespacho && (
                          <div className="text-[11px] text-[var(--color-text-sec)] italic bg-[#FDFBF7] p-2 rounded-lg border border-[#EAE7DC]">
                            Nota de despacho: "{t.notasDespacho}"
                          </div>
                        )}
                      </div>
                    ))}
                  </div>

                  {/* Paginación Traslados */}
                  {totalPaginasTraslados > 1 && (
                    <div className="flex items-center justify-between px-4 py-2 bg-[var(--color-page-bg)] border border-[var(--color-border)] rounded-xl text-xs">
                      <span className="text-[var(--color-text-sec)] font-sans">
                        Página {paginaActual} de {totalPaginasTraslados}
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          disabled={paginaActual === 1}
                          onClick={() => setPaginaActual((prev) => Math.max(1, prev - 1))}
                          className="px-2.5 py-1 rounded-lg border border-[var(--color-border)] bg-white text-[var(--color-primary-dark)] hover:bg-[#EAE7DC] disabled:opacity-40 disabled:cursor-not-allowed font-semibold"
                        >
                          Anterior
                        </button>
                        <span className="font-sans font-bold">{paginaActual}</span>
                        <button
                          type="button"
                          disabled={paginaActual === totalPaginasTraslados}
                          onClick={() => setPaginaActual((prev) => Math.min(totalPaginasTraslados, prev + 1))}
                          className="px-2.5 py-1 rounded-lg border border-[var(--color-border)] bg-white text-[var(--color-primary-dark)] hover:bg-[#EAE7DC] disabled:opacity-40 disabled:cursor-not-allowed font-semibold"
                        >
                          Siguiente
                        </button>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          )}
        </div>

        {/* ========================================================================= */}
        {/* FOOTER DEL MODAL */}
        {/* ========================================================================= */}
        <div className="p-4 bg-[var(--color-page-bg)] border-t border-[var(--color-border)] flex items-center justify-between">
          <div className="flex items-center gap-2">
            {tipoKPI === 'ARTICULOS_STOCK' && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onVerEnTablaStock('TODOS');
                }}
                className="px-4 py-2 bg-white hover:bg-[#EAE7DC] text-[var(--color-primary-dark)] border border-[var(--color-border)] font-bold text-xs rounded-xl transition-colors cursor-pointer"
              >
                Ver en Tabla de Existencias
              </button>
            )}

            {tipoKPI === 'STOCK_BAJO' && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onVerEnTablaStock('BAJO');
                }}
                className="px-4 py-2 bg-white hover:bg-[#EAE7DC] text-[var(--color-pending-text)] border border-[var(--color-accent)] font-bold text-xs rounded-xl transition-colors cursor-pointer"
              >
                Filtrar Stock Bajo en Tabla
              </button>
            )}

            {tipoKPI === 'UNIDADES_TOTALES' && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onVerEnTablaStock('TODOS');
                }}
                className="px-4 py-2 bg-white hover:bg-[#EAE7DC] text-[var(--color-primary-dark)] border border-[var(--color-border)] font-bold text-xs rounded-xl transition-colors cursor-pointer"
              >
                Ver Todas las Existencias
              </button>
            )}

            {tipoKPI === 'TRASLADOS_RECIBIR' && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onVerEnTraslados();
                }}
                className="px-4 py-2 bg-white hover:bg-[#EAE7DC] text-[var(--color-primary-dark)] border border-[#D8B4FE] font-bold text-xs rounded-xl transition-colors cursor-pointer"
              >
                Ir a Módulo de Traslados
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 bg-[var(--color-primary-dark)] hover:bg-[var(--color-primary-dark)] text-white font-bold text-xs rounded-xl transition-colors cursor-pointer"
          >
            Cerrar Detalle
          </button>
        </div>
      </div>
    </div>
  );
};
