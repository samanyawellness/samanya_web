import { usePersistedViewState } from '../../hooks/usePersistedViewState';
import React, { useState, useMemo, useEffect } from 'react';
import { useAdmin } from '../../context/AdminContext';
import {
  Boxes,
  Package,
  ArrowDownLeft,
  ArrowUpRight,
  ArrowLeftRight,
  Plus,
  Search,
  Filter,
  AlertTriangle,
  CheckCircle2,
  Calendar,
  Warehouse,
  History,
  Tag,
  DollarSign,
  User,
  Clock,
  TrendingDown,
  Layers,
  X,
  Pencil,
  Calculator,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import {
  ArticuloCatalogo,
  BodegaSede,
  InventarioStockSede,
  MovimientoInventario,
  TrasladoSedes,
  TipoMovimientoInventario,
  RegistrarMovimientoPayload,
  RegistrarTrasladoPayload
} from '../../types';
import { ModalDetalleKPI, TipoKPIModal } from '../modals/ModalDetalleKPI';

// =========================================================================
// COMPONENTE DE PAGINACIÓN ESTANDARIZADO PARA INVENTARIOS
// =========================================================================
interface PaginadorTablaProps {
  paginaActual: number;
  totalPaginas: number;
  totalItems: number;
  itemsPorPagina: number;
  itemLabel: string;
  onCambiarPagina: (p: number) => void;
}

const PaginadorTabla: React.FC<PaginadorTablaProps> = ({
  paginaActual,
  totalPaginas,
  totalItems,
  itemsPorPagina,
  itemLabel,
  onCambiarPagina
}) => {
  if (totalItems <= itemsPorPagina) return null;

  const inicio = (paginaActual - 1) * itemsPorPagina + 1;
  const fin = Math.min(totalItems, paginaActual * itemsPorPagina);

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-5 py-3.5 bg-[var(--color-page-bg)] border-t border-[var(--color-border)] text-xs">
      <div className="text-[var(--color-text-sec)] font-sans">
        Mostrando <span className="font-bold text-[var(--color-primary-dark)]">{inicio}</span> a{' '}
        <span className="font-bold text-[var(--color-primary-dark)]">{fin}</span> de{' '}
        <span className="font-bold text-[var(--color-primary-dark)]">{totalItems}</span> {itemLabel}
      </div>
      <div className="flex items-center gap-2">
        <button
          type="button"
          disabled={paginaActual === 1}
          onClick={() => onCambiarPagina(Math.max(1, paginaActual - 1))}
          className="px-3 py-1.5 rounded-xl border border-[var(--color-border)] bg-white text-[var(--color-primary-dark)] hover:bg-[#EAE7DC] disabled:opacity-40 disabled:cursor-not-allowed transition-all font-semibold inline-flex items-center gap-1 shadow-2xs cursor-pointer"
        >
          <ChevronLeft className="w-3.5 h-3.5" />
          <span>Anterior</span>
        </button>

        <div className="flex items-center gap-1 px-2">
          <span className="font-sans font-bold text-[var(--color-primary-dark)]">{paginaActual}</span>
          <span className="text-[var(--color-text-sec)]">/</span>
          <span className="font-sans text-[var(--color-text-sec)]">{totalPaginas}</span>
        </div>

        <button
          type="button"
          disabled={paginaActual === totalPaginas}
          onClick={() => onCambiarPagina(Math.min(totalPaginas, paginaActual + 1))}
          className="px-3 py-1.5 rounded-xl border border-[var(--color-border)] bg-white text-[var(--color-primary-dark)] hover:bg-[#EAE7DC] disabled:opacity-40 disabled:cursor-not-allowed transition-all font-semibold inline-flex items-center gap-1 shadow-2xs cursor-pointer"
        >
          <span>Siguiente</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};

export const InventoryView: React.FC = () => {
  const {
    activeSede,
    sedes,
    residentes,
    categoriasArticulos,
    articulosCatalogo,
    bodegasSede,
    inventarioStock,
    movimientosInventario,
    trasladosSedes,
    registrarMovimientoStock,
    despacharTraslado,
    recibirTraslado,
    crearArticuloCatalogo,
    actualizarArticuloCatalogo,
    showToast,
    showConfirm
  } = useAdmin();

  // Flag de control: ¿Esta sede maneja precios y costos, o solo cantidades físicas?
  const manejaPrecios = activeSede.manejaCostosInventario !== false;

  // Sedes de la organización a la que pertenece la sede activa
  const sedesOrganizacion = useMemo(() => {
    return sedes.filter(s => {
      if (activeSede.idOrganizacion && s.idOrganizacion) {
        return s.idOrganizacion === activeSede.idOrganizacion;
      }
      return true;
    });
  }, [sedes, activeSede.idOrganizacion]);

  // Otras sedes de la organización que gestionen inventario (posibles contrapartes de traslado)
  const sedesContraparteInventario = useMemo(() => {
    return sedesOrganizacion.filter(s => s.id !== activeSede.id && s.manejaInventario !== false);
  }, [sedesOrganizacion, activeSede.id]);

  // Si solo hay una sola sede para la organización (o ninguna otra sede maneja inventario), se deshabilita todo lo referente a traslados
  const permiteTraslados = sedesOrganizacion.length > 1 && sedesContraparteInventario.length > 0;

  // Sub-pestañas principales
  const [subTab, setSubTab] = usePersistedViewState<'stock' | 'kardex' | 'traslados' | 'catalogo'>('inventario.subTab', 'stock');

  // Si la organización no tiene traslados y el usuario estaba en dicha pestaña, regresar a stock
  useEffect(() => {
    if (!permiteTraslados && subTab === 'traslados') {
      setSubTab('stock');
    }
  }, [permiteTraslados, subTab]);

  // Filtros de Stock
  const [searchStock, setSearchStock] = usePersistedViewState('inventario.searchStock', '');
  const [categoriaFiltro, setCategoriaFiltro] = usePersistedViewState<number | 'TODAS'>('inventario.categoriaFiltro', 'TODAS');
  const [alertaFiltro, setAlertaFiltro] = usePersistedViewState<'TODOS' | 'BAJO' | 'OPTIMO'>('inventario.alertaFiltro', 'TODOS');
  const [bodegaSeleccionadaId, setBodegaSeleccionadaId] = usePersistedViewState<number | 'TODAS'>('inventario.bodegaSeleccionadaId', 'TODAS');

  // Filtros de Kardex
  const [searchKardex, setSearchKardex] = usePersistedViewState('inventario.searchKardex', '');
  const [tipoMovFiltro, setTipoMovFiltro] = usePersistedViewState<string>('inventario.tipoMovFiltro', 'TODOS');

  // Filtros de Traslados
  const [estadoTrasladoFiltro, setEstadoTrasladoFiltro] = usePersistedViewState<string>('inventario.estadoTrasladoFiltro', 'TODOS');
  const [searchTraslados, setSearchTraslados] = usePersistedViewState('inventario.searchTraslados', '');

  // Filtros de Catálogo
  const [searchCatalogo, setSearchCatalogo] = usePersistedViewState('inventario.searchCatalogo', '');
  const [categoriaCatalogoFiltro, setCategoriaCatalogoFiltro] = usePersistedViewState<number | 'TODAS'>('inventario.categoriaCatalogoFiltro', 'TODAS');

  // Estados de paginación por pestaña
  const [paginaStock, setPaginaStock] = useState(1);
  const itemsPorPaginaStock = 10;

  const [paginaKardex, setPaginaKardex] = useState(1);
  const itemsPorPaginaKardex = 8;

  const [paginaTraslados, setPaginaTraslados] = useState(1);
  const itemsPorPaginaTraslados = 6;

  const [paginaCatalogo, setPaginaCatalogo] = useState(1);
  const itemsPorPaginaCatalogo = 10;

  // Modales
  const [isMovimientoModalOpen, setIsMovimientoModalOpen] = useState(false);
  const [isTrasladoModalOpen, setIsTrasladoModalOpen] = useState(false);
  const [isNuevoArticuloModalOpen, setIsNuevoArticuloModalOpen] = useState(false);
  const [articuloAEditar, setArticuloAEditar] = useState<ArticuloCatalogo | null>(null);
  const [articuloKardexSeleccionado, setArticuloKardexSeleccionado] = useState<ArticuloCatalogo | null>(null);
  const [modalDetalleKPI, setModalDetalleKPI] = useState<TipoKPIModal | null>(null);

  // Resetear páginas a 1 cuando cambien filtros de búsqueda o selectores
  useEffect(() => {
    setPaginaStock(1);
  }, [searchStock, categoriaFiltro, alertaFiltro, bodegaSeleccionadaId]);

  useEffect(() => {
    setPaginaKardex(1);
  }, [searchKardex, tipoMovFiltro]);

  useEffect(() => {
    setPaginaTraslados(1);
  }, [searchTraslados, estadoTrasladoFiltro]);

  useEffect(() => {
    setPaginaCatalogo(1);
  }, [searchCatalogo, categoriaCatalogoFiltro]);

  // Bodegas de la sede activa
  const bodegasDeSede = useMemo(() => {
    return bodegasSede.filter(b => b.idCentro === activeSede.id && b.estado === 'Activo');
  }, [bodegasSede, activeSede.id]);

  // Stock filtrado para la sede activa
  const stockDeSede = useMemo(() => {
    return inventarioStock.filter(s => {
      if (s.idCentro !== activeSede.id) return false;
      if (bodegaSeleccionadaId !== 'TODAS' && s.idBodega !== bodegaSeleccionadaId) return false;

      const art = articulosCatalogo.find(a => a.id === s.idArticulo);
      if (!art) return false;

      if (categoriaFiltro !== 'TODAS' && art.idCategoria !== categoriaFiltro) return false;
      if (alertaFiltro === 'BAJO' && s.estadoSuministro !== 'BAJO') return false;
      if (alertaFiltro === 'OPTIMO' && s.estadoSuministro !== 'OPTIMO') return false;

      if (searchStock.trim()) {
        const query = searchStock.toLowerCase();
        const matchCode = art.codigoArticulo.toLowerCase().includes(query);
        const matchName = art.nombreArticulo.toLowerCase().includes(query);
        const matchDesc = (art.descripcion || '').toLowerCase().includes(query);
        if (!matchCode && !matchName && !matchDesc) return false;
      }

      return true;
    });
  }, [inventarioStock, activeSede.id, bodegaSeleccionadaId, categoriaFiltro, alertaFiltro, searchStock, articulosCatalogo]);

  // Paginación Stock
  const totalPaginasStock = Math.ceil(stockDeSede.length / itemsPorPaginaStock) || 1;
  const stockDeSedePaginado = useMemo(() => {
    const inicio = (paginaStock - 1) * itemsPorPaginaStock;
    return stockDeSede.slice(inicio, inicio + itemsPorPaginaStock);
  }, [stockDeSede, paginaStock, itemsPorPaginaStock]);

  // Movimientos de la sede activa
  const movimientosDeSede = useMemo(() => {
    return movimientosInventario
      .filter(m => {
        if (m.idCentro !== activeSede.id) return false;
        if (tipoMovFiltro !== 'TODOS' && m.tipoMovimiento !== tipoMovFiltro) return false;
        if (searchKardex.trim()) {
          const q = searchKardex.toLowerCase();
          const matchDoc = m.numeroDocumento.toLowerCase().includes(q);
          const matchUser = (m.nombreUsuarioRegistra || '').toLowerCase().includes(q);
          const matchRes = (m.nombreResidente || '').toLowerCase().includes(q);
          const matchArt = m.detalles.some(d => (d.nombreArticulo || '').toLowerCase().includes(q) || (d.codigoArticulo || '').toLowerCase().includes(q));
          if (!matchDoc && !matchUser && !matchRes && !matchArt) return false;
        }
        return true;
      })
      .sort((a, b) => new Date(b.fechaMovimiento).getTime() - new Date(a.fechaMovimiento).getTime());
  }, [movimientosInventario, activeSede.id, tipoMovFiltro, searchKardex]);

  // Paginación Kardex
  const totalPaginasKardex = Math.ceil(movimientosDeSede.length / itemsPorPaginaKardex) || 1;
  const movimientosDeSedePaginados = useMemo(() => {
    const inicio = (paginaKardex - 1) * itemsPorPaginaKardex;
    return movimientosDeSede.slice(inicio, inicio + itemsPorPaginaKardex);
  }, [movimientosDeSede, paginaKardex, itemsPorPaginaKardex]);

  // Traslados vinculados a la sede activa (como origen o destino)
  const trasladosDeSede = useMemo(() => {
    return trasladosSedes
      .filter(t => {
        const participa = t.idCentroOrigen === activeSede.id || t.idCentroDestino === activeSede.id;
        if (!participa) return false;
        if (estadoTrasladoFiltro !== 'TODOS' && t.estadoTraslado !== estadoTrasladoFiltro) return false;
        if (searchTraslados.trim()) {
          const q = searchTraslados.toLowerCase();
          const matchCod = t.codigoTraslado.toLowerCase().includes(q);
          const matchOri = (t.nombreCentroOrigen || '').toLowerCase().includes(q);
          const matchDes = (t.nombreCentroDestino || '').toLowerCase().includes(q);
          const matchObs = (t.notasDespacho || '').toLowerCase().includes(q);
          const matchItem = t.detalles.some(d => (d.nombreArticulo || '').toLowerCase().includes(q) || (d.codigoArticulo || '').toLowerCase().includes(q));
          if (!matchCod && !matchOri && !matchDes && !matchObs && !matchItem) return false;
        }
        return true;
      })
      .sort((a, b) => new Date(b.fechaEnvio).getTime() - new Date(a.fechaEnvio).getTime());
  }, [trasladosSedes, activeSede.id, estadoTrasladoFiltro, searchTraslados]);

  // Paginación Traslados
  const totalPaginasTraslados = Math.ceil(trasladosDeSede.length / itemsPorPaginaTraslados) || 1;
  const trasladosDeSedePaginados = useMemo(() => {
    const inicio = (paginaTraslados - 1) * itemsPorPaginaTraslados;
    return trasladosDeSede.slice(inicio, inicio + itemsPorPaginaTraslados);
  }, [trasladosDeSede, paginaTraslados, itemsPorPaginaTraslados]);

  // Catálogo maestro filtrado
  const catalogoFiltrado = useMemo(() => {
    return articulosCatalogo.filter(art => {
      if (categoriaCatalogoFiltro !== 'TODAS' && art.idCategoria !== categoriaCatalogoFiltro) return false;
      if (searchCatalogo.trim()) {
        const q = searchCatalogo.toLowerCase();
        const matchCod = art.codigoArticulo.toLowerCase().includes(q);
        const matchNom = art.nombreArticulo.toLowerCase().includes(q);
        const matchDesc = (art.descripcion || '').toLowerCase().includes(q);
        const matchEmp = (art.tipoEmpaque || '').toLowerCase().includes(q);
        if (!matchCod && !matchNom && !matchDesc && !matchEmp) return false;
      }
      return true;
    });
  }, [articulosCatalogo, categoriaCatalogoFiltro, searchCatalogo]);

  // Paginación Catálogo
  const totalPaginasCatalogo = Math.ceil(catalogoFiltrado.length / itemsPorPaginaCatalogo) || 1;
  const catalogoPaginado = useMemo(() => {
    const inicio = (paginaCatalogo - 1) * itemsPorPaginaCatalogo;
    return catalogoFiltrado.slice(inicio, inicio + itemsPorPaginaCatalogo);
  }, [catalogoFiltrado, paginaCatalogo, itemsPorPaginaCatalogo]);

  // KPIs de la Sede
  const metricasSede = useMemo(() => {
    const totalArticulosRegistrados = stockDeSede.length;
    const itemsEnStockBajo = stockDeSede.filter(s => s.estadoSuministro === 'BAJO').length;
    const totalUnidadesFisicas = stockDeSede.reduce((acc, curr) => acc + curr.cantidadDisponible, 0);
    const valorTotalInventario = stockDeSede.reduce((acc, curr) => acc + (curr.valorTotalStock || 0), 0);
    const trasladosPendientesRecepcion = trasladosSedes.filter(
      t => t.idCentroDestino === activeSede.id && t.estadoTraslado === 'EN_TRANSITO'
    ).length;

    return {
      totalArticulosRegistrados,
      itemsEnStockBajo,
      totalUnidadesFisicas,
      valorTotalInventario,
      trasladosPendientesRecepcion
    };
  }, [stockDeSede, trasladosSedes, activeSede.id]);

  // Lista detallada de traslados pendientes con destino a esta sede
  const trasladosPendientesRecepcionLista = useMemo(() => {
    return trasladosSedes.filter(
      t => t.idCentroDestino === activeSede.id && t.estadoTraslado === 'EN_TRANSITO'
    );
  }, [trasladosSedes, activeSede.id]);

  // Confirmar recepción de traslado
  const handleRecibirTraslado = async (idTraslado: number, numeroDoc: string) => {
    const confirmed = await showConfirm({
      title: 'Confirmar Ingreso de Traslado a Bodega',
      message: `¿Desea dar ingreso formal a los insumos del traslado ${numeroDoc} en la bodega receptora de la sede ${activeSede.nombre}? Esta acción actualizará los saldos de existencias automáticamente.`,
      type: 'warning',
      confirmText: 'Sí, Ingresar a Stock',
      cancelText: 'Cancelar'
    });

    if (confirmed) {
      const ok = await recibirTraslado(idTraslado, 'Recepción física y verificación de precintos completada.');
      if (ok) {
        showToast(`Traslado ${numeroDoc} recepcionado y cargado a stock`, 'success');
      }
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Header Sección */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h2 className="font-serif text-2xl font-bold text-[var(--color-text-main)]">
          Inventario
        </h2>

        {/* Acciones Rápidas */}
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setIsMovimientoModalOpen(true)}
            className="min-h-[44px] flex items-center gap-2 px-4 py-2 bg-[var(--color-primary-dark)] hover:bg-[var(--color-primary)] text-white font-bold rounded-xl text-xs transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <ArrowDownLeft className="w-4 h-4" />
            <span>Registrar Movimiento</span>
          </button>

          {permiteTraslados && (
            <button
              type="button"
              onClick={() => setIsTrasladoModalOpen(true)}
              className="min-h-[44px] flex items-center gap-2 px-4 py-2 bg-[var(--color-special-bg)] hover:bg-[var(--color-special-hover)] text-[var(--color-special-text)] font-bold rounded-xl text-xs transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <ArrowLeftRight className="w-4 h-4" />
              <span>Solicitar Traslado</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setIsNuevoArticuloModalOpen(true)}
            className="min-h-[44px] flex items-center gap-2 px-4 py-2 bg-[var(--color-primary-dark)] hover:bg-[var(--color-primary)] text-white font-bold rounded-xl text-xs transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Nuevo Artículo</span>
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className={`grid grid-cols-1 sm:grid-cols-2 ${permiteTraslados ? 'lg:grid-cols-4' : 'lg:grid-cols-3'} gap-4`}>
        {/* Card 1: Total Artículos */}
        <div
          role="button"
          tabIndex={0}
          onClick={() => setModalDetalleKPI('ARTICULOS_STOCK')}
          onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setModalDetalleKPI('ARTICULOS_STOCK'); } }}
          title="Haga clic para ver el detalle de todos los artículos en stock"
          className="bg-white p-5 rounded-2xl border border-[var(--color-border)] hover:border-[var(--color-primary)] hover:shadow-md hover:-translate-y-0.5 transition-all cursor-pointer flex items-center justify-between group text-left relative overflow-hidden"
        >
          <div>
            <div className="text-[11px] font-sans uppercase tracking-wider text-[var(--color-text-sec)] group-hover:text-[var(--color-primary)] font-semibold transition-colors flex items-center gap-1.5">
              <span>Artículos en Stock</span>
              <span className="text-[10px] opacity-0 group-hover:opacity-100 transition-opacity font-sans font-normal text-[var(--color-primary)]">Ver detalle →</span>
            </div>
            <div className="text-2xl font-serif font-bold text-[var(--color-primary-dark)] mt-1">
              {metricasSede.totalArticulosRegistrados}
            </div>
            <div className="text-[11px] text-[var(--color-text-sec)] mt-0.5">
              En {bodegasDeSede.length} bodega(s) de la sede
            </div>
          </div>
          <div className="w-12 h-12 rounded-xl bg-[var(--color-primary-dark)]/10 group-hover:bg-[var(--color-primary)] text-[var(--color-primary-dark)] group-hover:text-white flex items-center justify-center transition-all shadow-xs">
            <Package className="w-6 h-6" />
          </div>
        </div>

        {/* Card 2: Stock Bajo / Alertas */}
        <div
          role="button"
          tabIndex={0}
          onClick={() => setModalDetalleKPI('STOCK_BAJO')}
          onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setModalDetalleKPI('STOCK_BAJO'); } }}
          title="Haga clic para ver artículos con stock bajo o necesidad de reorden"
          className={`p-5 rounded-2xl border shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all cursor-pointer flex items-center justify-between group text-left relative overflow-hidden ${
            metricasSede.itemsEnStockBajo > 0
              ? 'bg-[var(--color-pending-bg)] border-[var(--color-accent)] hover:border-[var(--color-pending-text)]'
              : 'bg-white border-[var(--color-border)] hover:border-[var(--color-accent)]'
          }`}
        >
          <div>
            <div className="text-[11px] font-sans uppercase tracking-wider text-[var(--color-pending-text)] font-semibold flex items-center gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5 text-[var(--color-accent)]" />
              <span>Stock Bajo / Reorden</span>
              <span className="text-[10px] opacity-0 group-hover:opacity-100 transition-opacity font-sans font-normal text-[var(--color-pending-text)]">Ver detalle →</span>
            </div>
            <div className="text-2xl font-serif font-bold text-[var(--color-pending-text)] mt-1">
              {metricasSede.itemsEnStockBajo}
            </div>
            <div className="text-[11px] text-[var(--color-text-sec)] mt-0.5">
              {metricasSede.itemsEnStockBajo > 0 ? 'Requieren reabastecimiento' : 'Niveles óptimos de suministro'}
            </div>
          </div>
          <div className="w-12 h-12 rounded-xl bg-[var(--color-accent-strong)]/20 group-hover:bg-[var(--color-accent-strong)] text-[var(--color-accent)] group-hover:text-white flex items-center justify-center transition-all shadow-xs">
            <TrendingDown className="w-6 h-6" />
          </div>
        </div>

        {/* Card 3: Valor Total Inventario o Unidades Físicas (según manejaPrecios) */}
        <div
          role="button"
          tabIndex={0}
          onClick={() => setModalDetalleKPI('UNIDADES_TOTALES')}
          onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setModalDetalleKPI('UNIDADES_TOTALES'); } }}
          title="Haga clic para ver el desglose por bodegas y categorías"
          className="bg-white p-5 rounded-2xl border border-[var(--color-border)] hover:border-[var(--color-primary-dark)] hover:shadow-md hover:-translate-y-0.5 transition-all cursor-pointer flex items-center justify-between group text-left relative overflow-hidden"
        >
          <div>
            <div className="text-[11px] font-sans uppercase tracking-wider text-[var(--color-text-sec)] group-hover:text-[var(--color-primary-dark)] font-semibold transition-colors flex items-center gap-1.5">
              <span>{manejaPrecios ? 'Valorización de Stock' : 'Unidades Físicas Totales'}</span>
              <span className="text-[10px] opacity-0 group-hover:opacity-100 transition-opacity font-sans font-normal text-[var(--color-primary-dark)]">Ver detalle →</span>
            </div>
            <div className="text-2xl font-serif font-bold text-[var(--color-primary-dark)] mt-1">
              {manejaPrecios
                ? `$${metricasSede.valorTotalInventario.toLocaleString('es-CO')}`
                : `${metricasSede.totalUnidadesFisicas.toLocaleString('es-CO')} uds.`}
            </div>
            <div className="text-[11px] text-[var(--color-text-sec)] mt-0.5">
              {manejaPrecios ? 'Costo estándar valorizado (COP)' : 'Existencias en todas las bodegas'}
            </div>
          </div>
          <div className="w-12 h-12 rounded-xl bg-[var(--color-primary-dark)]/10 group-hover:bg-[var(--color-primary-dark)] text-[var(--color-primary-dark)] group-hover:text-white flex items-center justify-center transition-all shadow-xs">
            {manejaPrecios ? <DollarSign className="w-6 h-6" /> : <Layers className="w-6 h-6" />}
          </div>
        </div>

        {/* Card 4: Traslados en Tránsito */}
        {permiteTraslados && (
          <div
            role="button"
            tabIndex={0}
            onClick={() => setModalDetalleKPI('TRASLADOS_RECIBIR')}
            onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setModalDetalleKPI('TRASLADOS_RECIBIR'); } }}
            title="Haga clic para ver los traslados pendientes de recepción en esta sede"
            className="bg-white p-5 rounded-2xl border border-[var(--color-border)] hover:border-[var(--color-primary-dark)] hover:shadow-md hover:-translate-y-0.5 transition-all cursor-pointer flex items-center justify-between group text-left relative overflow-hidden"
          >
            <div>
              <div className="text-[11px] font-sans uppercase tracking-wider text-[var(--color-text-sec)] group-hover:text-[var(--color-primary-dark)] font-semibold transition-colors flex items-center gap-1.5">
                <span>Traslados Por Recibir</span>
                <span className="text-[10px] opacity-0 group-hover:opacity-100 transition-opacity font-sans font-normal text-[var(--color-primary-dark)]">Ver detalle →</span>
              </div>
              <div className="text-2xl font-serif font-bold text-[var(--color-primary-dark)] mt-1">
                {metricasSede.trasladosPendientesRecepcion}
              </div>
              <div className="text-[11px] text-[var(--color-text-sec)] mt-0.5">
                Envíos inter-sedes en tránsito
              </div>
            </div>
            <div className="w-12 h-12 rounded-xl bg-[var(--color-primary-dark)]/15 group-hover:bg-[var(--color-primary-dark)] text-[var(--color-primary-dark)] group-hover:text-white flex items-center justify-center transition-all shadow-xs">
              <ArrowLeftRight className="w-6 h-6" />
            </div>
          </div>
        )}
      </div>

      {/* Navegación por Sub-pestañas */}
      <div className="border-b border-[var(--color-border)] flex items-center gap-2">
        <button
          type="button"
          onClick={() => setSubTab('stock')}
          className={`flex items-center gap-2 px-5 py-3 text-sm font-bold border-b-2 transition-colors cursor-pointer ${
            subTab === 'stock'
              ? 'border-[var(--color-text-main)] text-[var(--color-text-main)]'
              : 'border-transparent text-[var(--color-text-sec)] hover:text-[var(--color-text-main)]'
          }`}
        >
          <span>Existencias & Control de Stock</span>
          <span className="text-xs px-2 py-0.5 rounded-lg bg-[var(--color-surface-subtle)] text-[var(--color-text-sec)] font-sans font-semibold">
            {stockDeSede.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setSubTab('kardex')}
          className={`flex items-center gap-2 px-5 py-3 text-sm font-bold border-b-2 transition-colors cursor-pointer ${
            subTab === 'kardex'
              ? 'border-[var(--color-text-main)] text-[var(--color-text-main)]'
              : 'border-transparent text-[var(--color-text-sec)] hover:text-[var(--color-text-main)]'
          }`}
        >
          <span>Kardex & Movimientos</span>
          <span className="text-xs px-2 py-0.5 rounded-lg bg-[var(--color-surface-subtle)] text-[var(--color-text-sec)] font-sans font-semibold">
            {movimientosDeSede.length}
          </span>
        </button>

        {permiteTraslados && (
          <button
            type="button"
            onClick={() => setSubTab('traslados')}
            className={`flex items-center gap-2 px-5 py-3 text-sm font-bold border-b-2 transition-colors cursor-pointer ${
              subTab === 'traslados'
                ? 'border-[var(--color-text-main)] text-[var(--color-text-main)]'
                : 'border-transparent text-[var(--color-text-sec)] hover:text-[var(--color-text-main)]'
            }`}
          >
            <span>Traslados Inter-Sedes</span>
            {metricasSede.trasladosPendientesRecepcion > 0 && (
              <span className="text-xs px-2 py-0.5 rounded-lg bg-[var(--color-alert-bg)] text-[var(--color-alert-text)] font-sans font-semibold">
                {metricasSede.trasladosPendientesRecepcion}
              </span>
            )}
          </button>
        )}

        <button
          type="button"
          onClick={() => setSubTab('catalogo')}
          className={`flex items-center gap-2 px-5 py-3 text-sm font-bold border-b-2 transition-colors cursor-pointer ${
            subTab === 'catalogo'
              ? 'border-[var(--color-text-main)] text-[var(--color-text-main)]'
              : 'border-transparent text-[var(--color-text-sec)] hover:text-[var(--color-text-main)]'
          }`}
        >
          <span>Catálogo Maestro</span>
          <span className="text-xs px-2 py-0.5 rounded-lg bg-[var(--color-surface-subtle)] text-[var(--color-text-sec)] font-sans font-semibold">
            {articulosCatalogo.length}
          </span>
        </button>
      </div>

      {/* ========================================================================= */}
      {/* SUB-PESTAÑA 1: EXISTENCIAS Y CONTROL DE STOCK */}
      {/* ========================================================================= */}
      {subTab === 'stock' && (
        <div className="space-y-4">
          {/* Barra de Filtros y Búsqueda */}
          <div className="bg-white p-4 rounded-2xl border border-[var(--color-border)] shadow-xs flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3 flex-1 min-w-[300px]">
              {/* Buscador */}
              <div className="relative flex-1 min-w-[220px]">
                <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--color-text-sec)]" />
                <input
                  type="text"
                  placeholder="Buscar por código, nombre o descripción..."
                  value={searchStock}
                  onChange={(e) => setSearchStock(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-page-bg)] text-xs font-semibold text-[var(--color-primary-dark)] focus:outline-none focus:border-[var(--color-accent)]"
                />
              </div>

              {/* Filtro Bodega */}
              <div className="flex items-center gap-2">
                <Warehouse className="w-4 h-4 text-[var(--color-text-sec)]" />
                <select
                  value={bodegaSeleccionadaId}
                  onChange={(e) => setBodegaSeleccionadaId(e.target.value === 'TODAS' ? 'TODAS' : Number(e.target.value))}
                  className="px-3 py-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-page-bg)] text-xs font-semibold text-[var(--color-primary-dark)] focus:outline-none focus:border-[var(--color-accent)]"
                >
                  <option value="TODAS">Todas las Bodegas</option>
                  {bodegasDeSede.map(b => (
                    <option key={b.id} value={b.id}>{b.nombreBodega}</option>
                  ))}
                </select>
              </div>

              {/* Filtro Categoría */}
              <div className="flex items-center gap-2">
                <select
                  value={categoriaFiltro}
                  onChange={(e) => setCategoriaFiltro(e.target.value === 'TODAS' ? 'TODAS' : Number(e.target.value))}
                  className="px-3 py-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-page-bg)] text-xs font-semibold text-[var(--color-primary-dark)] focus:outline-none focus:border-[var(--color-accent)]"
                >
                  <option value="TODAS">Todas las Categorías</option>
                  {categoriasArticulos.map(c => (
                    <option key={c.id} value={c.id}>{c.nombreCategoria}</option>
                  ))}
                </select>
              </div>

              {/* Filtro Estado de Suministro */}
              <div className="flex items-center gap-1.5 p-1 bg-[var(--color-page-bg)] rounded-xl border border-[var(--color-border)]">
                <button
                  type="button"
                  onClick={() => setAlertaFiltro('TODOS')}
                  className={`px-3 py-1 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                    alertaFiltro === 'TODOS' ? 'bg-white text-[var(--color-primary-dark)] shadow-xs' : 'text-[var(--color-text-sec)]'
                  }`}
                >
                  Todos
                </button>
                <button
                  type="button"
                  onClick={() => setAlertaFiltro('BAJO')}
                  className={`px-3 py-1 text-xs font-bold rounded-lg transition-all cursor-pointer flex items-center gap-1 ${
                    alertaFiltro === 'BAJO' ? 'bg-[var(--color-pending-bg)] text-[var(--color-pending-text)] shadow-xs' : 'text-[var(--color-text-sec)]'
                  }`}
                >
                  <AlertTriangle className="w-3.5 h-3.5 text-[var(--color-accent)]" />
                  Stock Bajo
                </button>
                <button
                  type="button"
                  onClick={() => setAlertaFiltro('OPTIMO')}
                  className={`px-3 py-1 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                    alertaFiltro === 'OPTIMO' ? 'bg-white text-[var(--color-primary-dark)] shadow-xs' : 'text-[var(--color-text-sec)]'
                  }`}
                >
                  Óptimo
                </button>
              </div>
            </div>
          </div>

          {/* Tabla de Existencias */}
          <div className="bg-white rounded-2xl border border-[var(--color-border)] shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[var(--color-page-bg)] border-b border-[var(--color-border)] text-[var(--color-text-sec)] font-sans uppercase tracking-wider font-semibold">
                  <tr>
                    <th className="py-3.5 px-4">Código / SKU</th>
                    <th className="py-3.5 px-4">Artículo & Categoría</th>
                    <th className="py-3.5 px-4">Bodega / Ubicación</th>
                    <th className="py-3.5 px-4 text-center">Nivel de Stock</th>
                    <th className="py-3.5 px-4 text-center min-w-[130px] w-36">Estado</th>
                    <th className="py-3.5 px-4 text-right">Disponible</th>
                    {manejaPrecios && <th className="py-3.5 px-4 text-right">Costo Unit.</th>}
                    {manejaPrecios && <th className="py-3.5 px-4 text-right">Valor Total</th>}
                    <th className="py-3.5 px-4 text-center">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EAE7DC]">
                  {stockDeSede.length === 0 ? (
                    <tr>
                      <td colSpan={manejaPrecios ? 9 : 7} className="py-12 text-center text-[var(--color-text-sec)]">
                        <div className="max-w-sm mx-auto space-y-2">
                          <Package className="w-8 h-8 mx-auto text-[var(--color-accent)]/60" />
                          <p className="font-bold text-[var(--color-primary-dark)]">No se encontraron artículos</p>
                          <p className="text-xs">No hay existencias que coincidan con los filtros seleccionados para esta sede.</p>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    stockDeSedePaginado.map((item) => {
                      const art = articulosCatalogo.find(a => a.id === item.idArticulo);
                      const cat = categoriasArticulos.find(c => c.id === art?.idCategoria);
                      const bod = bodegasSede.find(b => b.id === item.idBodega);

                      // Porcentaje respecto al máximo
                      const maximo = item.stockMaximo || 100;
                      const porcentaje = Math.min(100, Math.round((item.cantidadDisponible / maximo) * 100));

                      const esBajo = item.estadoSuministro === 'BAJO' || item.cantidadDisponible <= (item.puntoReorden || item.stockMinimo);

                      return (
                        <tr key={item.id} className="hover:bg-[#FDFBF7] transition-colors">
                          {/* Código */}
                          <td className="py-3 px-4 font-sans font-bold text-[var(--color-primary-dark)]">
                            {art?.codigoArticulo || 'SKU'}
                          </td>

                          {/* Nombre & Categoría */}
                          <td className="py-3 px-4">
                            <div className="font-bold text-[var(--color-primary-dark)]">{art?.nombreArticulo}</div>
                            <div className="text-[11px] text-[var(--color-text-sec)] flex items-center gap-1.5 mt-0.5">
                              <span className="px-1.5 py-0.5 bg-[var(--color-page-bg)] rounded text-[10px] font-sans border border-[var(--color-border)]">
                                {cat?.nombreCategoria || 'General'}
                              </span>
                              {art?.requiereLoteVencimiento && (
                                <span className="text-[10px] text-[var(--color-accent)] font-semibold">
                                  • Control Lote/Vence
                                </span>
                              )}
                            </div>
                          </td>

                          {/* Bodega & Estante */}
                          <td className="py-3 px-4">
                            <div className="font-medium text-[var(--color-primary-dark)] flex items-center gap-1.5">
                              <Warehouse className="w-3.5 h-3.5 text-[var(--color-accent)]" />
                              {bod?.nombreBodega || 'Bodega Principal'}
                            </div>
                            <div className="text-[11px] text-[var(--color-text-sec)] font-sans mt-0.5">
                              Ubic: {item.ubicacionEstante || 'Estante Central'}
                            </div>
                          </td>

                          {/* Barra de Nivel de Stock */}
                          <td className="py-3 px-4">
                            <div className="w-32 mx-auto space-y-1">
                              <div className="flex items-center justify-between text-[10px] font-sans text-[var(--color-text-sec)]">
                                <span>Mín: {item.stockMinimo}</span>
                                <span>Máx: {item.stockMaximo}</span>
                              </div>
                              <div className="w-full h-2 bg-[var(--color-surface-muted)] rounded-full overflow-hidden border border-[var(--color-border)]">
                                <div
                                  className={`h-full rounded-full transition-all ${
                                    esBajo ? 'bg-[var(--color-alert-text)]' : 'bg-[var(--color-primary)]'
                                  }`}
                                  style={{ width: `${porcentaje}%` }}
                                />
                              </div>
                            </div>
                          </td>

                          {/* Estado Badge Ampliado sin saltos de línea */}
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

                          {/* Cantidad Disponible */}
                          <td className="py-3 px-4 text-right">
                            <span className={`text-sm font-bold font-sans px-2 py-0.5 rounded-lg ${
                              esBajo ? 'bg-[var(--color-alert-bg)] text-[var(--color-alert-text)]' : 'bg-[#EBF3EF] text-[var(--color-primary)]'
                            }`}>
                              {item.cantidadDisponible} {art?.unidadMedida}
                            </span>
                            {esBajo && (
                              <div className="text-[10px] text-[var(--color-alert-text)] font-bold mt-1">
                                Stock Crítico
                              </div>
                            )}
                          </td>

                          {/* Costo Unitario (Solo si manejaPrecios) */}
                          {manejaPrecios && (
                            <td className="py-3 px-4 text-right font-sans text-[var(--color-text-sec)]">
                              ${(item.costoEstandar || 0).toLocaleString('es-CO')}
                            </td>
                          )}

                          {/* Valor Total (Solo si manejaPrecios) */}
                          {manejaPrecios && (
                            <td className="py-3 px-4 text-right font-sans font-bold text-[var(--color-primary-dark)]">
                              ${(item.valorTotalStock || 0).toLocaleString('es-CO')}
                            </td>
                          )}

                          {/* Acciones */}
                          <td className="py-3 px-4 text-center">
                            <div className="flex items-center justify-center gap-1.5">
                              <button
                                type="button"
                                title="Ver Kardex histórico de este artículo"
                                onClick={() => {
                                  if (art) setArticuloKardexSeleccionado(art);
                                }}
                                className="p-1.5 rounded-lg bg-[var(--color-page-bg)] hover:bg-[#EAE7DC] text-[var(--color-primary-dark)] transition-colors cursor-pointer"
                              >
                                <History className="w-3.5 h-3.5 text-[var(--color-accent)]" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            {/* Paginación de Stock */}
            <PaginadorTabla
              paginaActual={paginaStock}
              totalPaginas={totalPaginasStock}
              totalItems={stockDeSede.length}
              itemsPorPagina={itemsPorPaginaStock}
              itemLabel="artículos en existencias"
              onCambiarPagina={setPaginaStock}
            />
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* SUB-PESTAÑA 2: KARDEX Y HISTORIAL DE MOVIMIENTOS */}
      {/* ========================================================================= */}
      {subTab === 'kardex' && (
        <div className="space-y-4">
          {/* Filtros Kardex */}
          <div className="bg-white p-4 rounded-2xl border border-[var(--color-border)] shadow-xs flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3 flex-1 min-w-[300px]">
              <div className="relative flex-1 min-w-[220px]">
                <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--color-text-sec)]" />
                <input
                  type="text"
                  placeholder="Buscar por documento, usuario, residente o artículo..."
                  value={searchKardex}
                  onChange={(e) => setSearchKardex(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-page-bg)] text-xs font-semibold text-[var(--color-primary-dark)] focus:outline-none focus:border-[var(--color-accent)]"
                />
              </div>

              <div className="flex items-center gap-2">
                <select
                  value={tipoMovFiltro}
                  onChange={(e) => setTipoMovFiltro(e.target.value)}
                  className="px-3 py-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-page-bg)] text-xs font-semibold text-[var(--color-primary-dark)] focus:outline-none focus:border-[var(--color-accent)]"
                >
                  <option value="TODOS">Todos los Tipos de Movimiento</option>
                  <option value="ENTRADA_COMPRA">Entrada por Compra</option>
                  <option value="SALIDA_ENTREGA_RESIDENTE">Salida Asistencial a Residente</option>
                  <option value="SALIDA_CONSUMO_SEDE">Salida por Consumo General en Sede</option>
                  <option value="SALIDA_MERMA_VENCIDO">Salida por Merma / Vencimiento</option>
                  {permiteTraslados && (
                    <>
                      <option value="TRASLADO_SALIDA">Traslado Saliente</option>
                      <option value="TRASLADO_ENTRADA">Traslado Entrante</option>
                    </>
                  )}
                  <option value="AJUSTE_FISICO_POSITIVO">Ajuste Positivo</option>
                  <option value="AJUSTE_FISICO_NEGATIVO">Ajuste Negativo</option>
                </select>
              </div>
            </div>
          </div>

          {/* Listado de Documentos de Movimiento */}
          <div className="space-y-3">
            {movimientosDeSede.length === 0 ? (
              <div className="bg-white p-12 rounded-2xl border border-[var(--color-border)] text-center text-[var(--color-text-sec)]">
                <History className="w-8 h-8 mx-auto text-[var(--color-accent)]/60 mb-2" />
                <p className="font-bold text-[var(--color-primary-dark)]">No hay movimientos registrados</p>
                <p className="text-xs">Los movimientos de almacén para esta sede aparecerán registrados aquí.</p>
              </div>
            ) : (
              movimientosDeSedePaginados.map((mov) => {
                const esEntrada = mov.tipoMovimiento.startsWith('ENTRADA') || mov.tipoMovimiento === 'AJUSTE_FISICO_POSITIVO' || mov.tipoMovimiento === 'TRASLADO_ENTRADA';

                return (
                  <div key={mov.id} className="bg-white rounded-2xl border border-[var(--color-border)] p-5 shadow-xs hover:border-[var(--color-accent)] transition-all">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-[#EAE7DC] pb-4">
                      <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                          esEntrada ? 'bg-[#EBF3EF] text-[var(--color-primary)]' : 'bg-[var(--color-alert-bg)] text-[var(--color-alert-text)]'
                        }`}>
                          {esEntrada ? <ArrowDownLeft className="w-5 h-5" /> : <ArrowUpRight className="w-5 h-5" />}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-sans font-bold text-sm text-[var(--color-primary-dark)]">
                              {mov.numeroDocumento}
                            </span>
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold font-sans ${
                              esEntrada ? 'bg-[#EBF3EF] text-[var(--color-primary)]' : 'bg-[var(--color-alert-bg)] text-[var(--color-alert-text)]'
                            }`}>
                              {mov.tipoMovimiento.replace(/_/g, ' ')}
                            </span>
                          </div>
                          <div className="text-[11px] text-[var(--color-text-sec)] flex items-center gap-2 mt-0.5">
                            <span className="flex items-center gap-1">
                              <Calendar className="w-3 h-3 text-[var(--color-accent)]" />
                              {mov.fechaMovimiento}
                            </span>
                            <span>•</span>
                            <span className="flex items-center gap-1">
                              <User className="w-3 h-3 text-[var(--color-accent)]" />
                              {mov.nombreUsuarioRegistra || 'Administrador'}
                            </span>
                            {mov.nombreResidente && (
                              <>
                                <span>•</span>
                                <span className="font-semibold text-[var(--color-primary-dark)] bg-[var(--color-pending-bg)] px-1.5 py-0.5 rounded border border-[var(--color-accent)]">
                                  Residente: {mov.nombreResidente}
                                </span>
                              </>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Total Documento: Oculto si la sede no maneja precios */}
                      {manejaPrecios && (
                        <div className="text-right">
                          <div className="text-xs font-sans text-[var(--color-text-sec)]">Total Documento</div>
                          <div className="text-base font-sans font-bold text-[var(--color-primary-dark)]">
                            ${(mov.costoTotal || 0).toLocaleString('es-CO')}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Detalle de Artículos Movidos */}
                    <div className="pt-3">
                      <div className="text-[11px] font-sans uppercase tracking-wider text-[var(--color-text-sec)] font-semibold mb-2">
                        Artículos Procesados ({mov.detalles.length})
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
                        {mov.detalles.map((det) => (
                          <div key={det.id} className="p-2.5 rounded-xl bg-[var(--color-page-bg)] border border-[#EAE7DC] text-xs flex items-center justify-between">
                            <div>
                              <div className="font-bold text-[var(--color-primary-dark)]">{det.nombreArticulo}</div>
                              <div className="text-[10px] text-[var(--color-text-sec)] font-sans">
                                Lote: {det.numeroLote || 'N/A'} {det.fechaVencimiento && `• Vence: ${det.fechaVencimiento}`}
                              </div>
                            </div>
                            <div className="text-right">
                              <div className="font-bold font-sans text-[var(--color-primary-dark)]">
                                {esEntrada ? '+' : '-'}{det.cantidad} {det.unidadMedida}
                              </div>
                              <div className="text-[10px] text-[var(--color-text-sec)] font-sans">
                                Saldo: {det.saldoPosterior}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>

                      {mov.observaciones && (
                        <p className="text-[11px] text-[var(--color-text-sec)] italic mt-3 bg-white p-2 rounded-lg border border-[#EAE7DC]">
                          "{mov.observaciones}"
                        </p>
                      )}
                    </div>
                  </div>
                );
              })
            )}

            {/* Paginación de Kardex */}
            <PaginadorTabla
              paginaActual={paginaKardex}
              totalPaginas={totalPaginasKardex}
              totalItems={movimientosDeSede.length}
              itemsPorPagina={itemsPorPaginaKardex}
              itemLabel="movimientos registrados"
              onCambiarPagina={setPaginaKardex}
            />
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* SUB-PESTAÑA 3: TRASLADOS INTER-SEDES */}
      {/* ========================================================================= */}
      {subTab === 'traslados' && permiteTraslados && (
        <div className="space-y-4">
          <div className="bg-white p-4 rounded-2xl border border-[var(--color-border)] shadow-xs flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3 flex-1 min-w-[280px]">
              {/* Buscador de Traslados */}
              <div className="relative flex-1 min-w-[220px]">
                <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--color-text-sec)]" />
                <input
                  type="text"
                  placeholder="Buscar por guía, sede de origen/destino o insumo..."
                  value={searchTraslados}
                  onChange={(e) => setSearchTraslados(e.target.value)}
                  className="w-full pl-10 pr-8 py-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-page-bg)] text-xs font-semibold text-[var(--color-primary-dark)] focus:outline-none focus:border-[var(--color-accent)]"
                />
                {searchTraslados && (
                  <button
                    type="button"
                    onClick={() => setSearchTraslados('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--color-text-sec)] hover:text-[var(--color-text-sec)] p-1"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* Filtro Estado */}
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-[var(--color-primary-dark)]">Estado:</span>
                <div className="flex items-center gap-1.5 p-1 bg-[var(--color-page-bg)] rounded-xl border border-[var(--color-border)]">
                  {['TODOS', 'EN_TRANSITO', 'RECIBIDO_CONFORME', 'CANCELADO'].map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setEstadoTrasladoFiltro(st)}
                      className={`px-3 py-1 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                        estadoTrasladoFiltro === st ? 'bg-white text-[var(--color-primary-dark)] shadow-xs' : 'text-[var(--color-text-sec)]'
                      }`}
                    >
                      {st === 'TODOS' ? 'Todos' : st.replace(/_/g, ' ')}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsTrasladoModalOpen(true)}
              className="flex items-center gap-2 px-4 py-2 bg-[var(--color-accent-strong)] hover:bg-[var(--color-accent-strong)] text-white rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              <span>Solicitar Nuevo Traslado</span>
            </button>
          </div>

          <div className="space-y-3">
            {trasladosDeSede.length === 0 ? (
              <div className="bg-white p-12 rounded-2xl border border-[var(--color-border)] text-center text-[var(--color-text-sec)]">
                <ArrowLeftRight className="w-8 h-8 mx-auto text-[var(--color-accent)]/60 mb-2" />
                <p className="font-bold text-[var(--color-primary-dark)]">No hay traslados activos</p>
                <p className="text-xs">No hay envíos ni recepciones entre sedes para los criterios seleccionados.</p>
              </div>
            ) : (
              trasladosDeSedePaginados.map((tras) => {
                const esOrigen = tras.idCentroOrigen === activeSede.id;
                const esDestino = tras.idCentroDestino === activeSede.id;
                const puedeRecibir = esDestino && tras.estadoTraslado === 'EN_TRANSITO';

                return (
                  <div key={tras.id} className="bg-white rounded-2xl border border-[var(--color-border)] p-5 shadow-xs">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-[#EAE7DC] pb-4">
                      <div>
                        <div className="flex items-center gap-2.5">
                          <span className="font-sans font-bold text-sm text-[var(--color-primary-dark)]">
                            {tras.codigoTraslado}
                          </span>
                          <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold font-sans ${
                            tras.estadoTraslado === 'RECIBIDO_CONFORME'
                              ? 'bg-[#EBF3EF] text-[var(--color-primary)]'
                              : tras.estadoTraslado === 'EN_TRANSITO'
                              ? 'bg-[var(--color-pending-bg)] text-[var(--color-pending-text)]'
                              : 'bg-[var(--color-surface-muted)] text-[var(--color-text-main)]'
                          }`}>
                            {tras.estadoTraslado.replace(/_/g, ' ')}
                          </span>
                        </div>

                        {/* Ruta del Traslado */}
                        <div className="flex items-center gap-2 mt-2 text-xs font-semibold text-[var(--color-primary-dark)]">
                          <span className={esOrigen ? 'text-[var(--color-accent)] font-bold' : ''}>
                            {tras.nombreCentroOrigen || 'Sede Origen'}
                          </span>
                          <ArrowLeftRight className="w-3.5 h-3.5 text-[var(--color-text-sec)]" />
                          <span className={esDestino ? 'text-[var(--color-primary)] font-bold' : ''}>
                            {tras.nombreCentroDestino || 'Sede Destino'}
                          </span>
                        </div>
                      </div>

                      {/* Botón de Recepción */}
                      {puedeRecibir && (
                        <button
                          type="button"
                          onClick={() => handleRecibirTraslado(tras.id, tras.codigoTraslado)}
                          className="flex items-center gap-2 px-4 py-2.5 bg-[var(--color-primary-dark)] hover:bg-[var(--color-primary-dark)] text-white rounded-xl text-xs font-bold shadow-xs transition-all cursor-pointer"
                        >
                          <CheckCircle2 className="w-4 h-4 text-[var(--color-accent)]" />
                          <span>Confirmar Recepción e Ingreso a Stock</span>
                        </button>
                      )}
                    </div>

                    {/* Detalle de Artículos Trasladados */}
                    <div className="pt-3">
                      <div className="text-[11px] font-sans uppercase tracking-wider text-[var(--color-text-sec)] font-semibold mb-2">
                        Artículos en Despacho ({tras.detalles.length})
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
                        {tras.detalles.map((det) => (
                          <div key={det.id} className="p-2.5 rounded-xl bg-[var(--color-page-bg)] border border-[#EAE7DC] text-xs flex items-center justify-between">
                            <div>
                              <div className="font-bold text-[var(--color-primary-dark)]">{det.nombreArticulo}</div>
                              <div className="text-[10px] text-[var(--color-text-sec)] font-sans">
                                Lote: {det.numeroLote || 'N/A'} {det.fechaVencimiento && `• Vence: ${det.fechaVencimiento}`}
                              </div>
                            </div>
                            <div className="font-bold font-sans text-[var(--color-primary-dark)]">
                              {det.cantidadEnviada} {det.unidadMedida}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                );
              })
            )}

            {/* Paginación de Traslados */}
            <PaginadorTabla
              paginaActual={paginaTraslados}
              totalPaginas={totalPaginasTraslados}
              totalItems={trasladosDeSede.length}
              itemsPorPagina={itemsPorPaginaTraslados}
              itemLabel="traslados de insumos"
              onCambiarPagina={setPaginaTraslados}
            />
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* SUB-PESTAÑA 4: CATÁLOGO MAESTRO DE ARTÍCULOS */}
      {/* ========================================================================= */}
      {subTab === 'catalogo' && (
        <div className="space-y-4">
          <div className="bg-white p-4 rounded-2xl border border-[var(--color-border)] shadow-xs flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3 flex-1 min-w-[280px]">
              {/* Buscador de Catálogo */}
              <div className="relative flex-1 min-w-[220px]">
                <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--color-text-sec)]" />
                <input
                  type="text"
                  placeholder="Buscar en catálogo por código, nombre o empaque..."
                  value={searchCatalogo}
                  onChange={(e) => setSearchCatalogo(e.target.value)}
                  className="w-full pl-10 pr-8 py-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-page-bg)] text-xs font-semibold text-[var(--color-primary-dark)] focus:outline-none focus:border-[var(--color-accent)]"
                />
                {searchCatalogo && (
                  <button
                    type="button"
                    onClick={() => setSearchCatalogo('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--color-text-sec)] hover:text-[var(--color-text-sec)] p-1"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* Filtro por Categoría */}
              <div className="flex items-center gap-2">
                <select
                  value={categoriaCatalogoFiltro}
                  onChange={(e) => setCategoriaCatalogoFiltro(e.target.value === 'TODAS' ? 'TODAS' : Number(e.target.value))}
                  className="px-3 py-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-page-bg)] text-xs font-semibold text-[var(--color-primary-dark)] focus:outline-none focus:border-[var(--color-accent)]"
                >
                  <option value="TODAS">Todas las Categorías</option>
                  {categoriasArticulos.map((c) => (
                    <option key={c.id} value={c.id}>{c.nombreCategoria}</option>
                  ))}
                </select>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsNuevoArticuloModalOpen(true)}
              className="flex items-center gap-2 px-4 py-2 bg-[var(--color-accent-strong)] hover:bg-[var(--color-accent-strong)] text-white rounded-xl text-xs font-bold shadow-xs cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              <span>Nuevo Artículo al Catálogo</span>
            </button>
          </div>

          <div className="bg-white rounded-2xl border border-[var(--color-border)] shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[var(--color-page-bg)] border-b border-[var(--color-border)] text-[var(--color-text-sec)] font-sans uppercase tracking-wider font-semibold">
                  <tr>
                    <th className="py-3 px-4">Código SKU</th>
                    <th className="py-3 px-4">Nombre del Artículo</th>
                    <th className="py-3 px-4">Categoría</th>
                    <th className="py-3 px-4">Empaque Comercial</th>
                    <th className="py-3 px-4">Unidad Base</th>
                    {manejaPrecios && <th className="py-3 px-4 text-right">Costo Estándar</th>}
                    <th className="py-3 px-4 text-center">Control Lote</th>
                    <th className="py-3 px-4 text-center">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EAE7DC]">
                  {catalogoFiltrado.length === 0 ? (
                    <tr>
                      <td colSpan={manejaPrecios ? 8 : 7} className="py-12 text-center text-[var(--color-text-sec)]">
                        <div className="max-w-sm mx-auto space-y-2">
                          <Tag className="w-8 h-8 mx-auto text-[var(--color-accent)]/60" />
                          <p className="font-bold text-[var(--color-primary-dark)]">No se encontraron artículos en catálogo</p>
                          <p className="text-xs">No hay insumos que coincidan con la búsqueda o filtro de categoría.</p>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    catalogoPaginado.map((art) => {
                      const cat = categoriasArticulos.find(c => c.id === art.idCategoria);
                      return (
                        <tr key={art.id} className="hover:bg-[#FDFBF7] transition-colors">
                          <td className="py-3 px-4 font-sans font-bold text-[var(--color-primary-dark)]">{art.codigoArticulo}</td>
                          <td className="py-3 px-4">
                            <div className="font-bold text-[var(--color-primary-dark)]">{art.nombreArticulo}</div>
                            {art.descripcion && (
                              <div className="text-[11px] text-[var(--color-text-sec)]">{art.descripcion}</div>
                            )}
                          </td>
                          <td className="py-3 px-4">
                            <span className="px-2 py-0.5 bg-[var(--color-page-bg)] rounded text-[11px] font-sans border border-[var(--color-border)]">
                              {cat?.nombreCategoria || 'General'}
                            </span>
                          </td>
                          <td className="py-3 px-4">
                            {art.unidadesPorEmpaque && art.unidadesPorEmpaque > 1 ? (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-[var(--color-pending-bg)] text-[var(--color-pending-text)] border border-[var(--color-accent)]/40 font-sans text-[11px] font-semibold">
                                1 {art.tipoEmpaque || 'paquete'} = {art.unidadesPorEmpaque} uds
                              </span>
                            ) : (
                              <span className="text-[#A5A08D] italic text-[11px]">1 a 1 (Directo)</span>
                            )}
                          </td>
                          <td className="py-3 px-4 font-sans">{art.unidadMedida}</td>
                          {manejaPrecios && (
                            <td className="py-3 px-4 text-right font-sans font-bold text-[var(--color-primary-dark)]">
                              ${art.costoEstandar.toLocaleString('es-CO')}
                            </td>
                          )}
                          <td className="py-3 px-4 text-center">
                            {art.requiereLoteVencimiento ? (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#EBF3EF] text-[var(--color-primary)]">
                                Obligatorio
                              </span>
                            ) : (
                              <span className="text-[var(--color-text-sec)] text-[10px]">No</span>
                            )}
                          </td>
                          <td className="py-3 px-4 text-center">
                            <button
                              type="button"
                              onClick={() => setArticuloAEditar(art)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[var(--color-page-bg)] hover:bg-[#EAE7DC] text-[var(--color-primary-dark)] border border-[var(--color-border)] rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer"
                              title="Editar información del artículo"
                            >
                              <Pencil className="w-3.5 h-3.5 text-[var(--color-accent)]" />
                              <span>Editar</span>
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            {/* Paginación Catálogo Maestro */}
            <PaginadorTabla
              paginaActual={paginaCatalogo}
              totalPaginas={totalPaginasCatalogo}
              totalItems={catalogoFiltrado.length}
              itemsPorPagina={itemsPorPaginaCatalogo}
              itemLabel="artículos del catálogo institucional"
              onCambiarPagina={setPaginaCatalogo}
            />
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 1: REGISTRAR MOVIMIENTO (ENTRADA / CONSUMO RESIDENTE / AJUSTE) */}
      {/* ========================================================================= */}
      {isMovimientoModalOpen && (
        <ModalRegistrarMovimiento
          onClose={() => setIsMovimientoModalOpen(false)}
          activeSede={activeSede}
          bodegasDeSede={bodegasDeSede}
          articulosCatalogo={articulosCatalogo}
          residentes={residentes}
          manejaPrecios={manejaPrecios}
          onSave={registrarMovimientoStock}
        />
      )}

      {/* ========================================================================= */}
      {/* MODAL 2: SOLICITAR / DESPACHAR TRASLADO */}
      {/* ========================================================================= */}
      {isTrasladoModalOpen && permiteTraslados && (
        <ModalRegistrarTraslado
          onClose={() => setIsTrasladoModalOpen(false)}
          activeSede={activeSede}
          sedes={sedesOrganizacion}
          bodegasSede={bodegasSede}
          articulosCatalogo={articulosCatalogo}
          onSave={despacharTraslado}
        />
      )}

      {/* ========================================================================= */}
      {/* MODAL 3: NUEVO ARTÍCULO CATÁLOGO */}
      {/* ========================================================================= */}
      {isNuevoArticuloModalOpen && (
        <ModalNuevoArticulo
          onClose={() => setIsNuevoArticuloModalOpen(false)}
          categoriasArticulos={categoriasArticulos}
          manejaPrecios={manejaPrecios}
          onSave={crearArticuloCatalogo}
        />
      )}

      {/* ========================================================================= */}
      {/* MODAL 3B: EDITAR ARTÍCULO CATÁLOGO */}
      {/* ========================================================================= */}
      {articuloAEditar && (
        <ModalEditarArticulo
          articulo={articuloAEditar}
          categoriasArticulos={categoriasArticulos}
          manejaPrecios={manejaPrecios}
          onClose={() => setArticuloAEditar(null)}
          onSave={actualizarArticuloCatalogo}
        />
      )}

      {/* ========================================================================= */}
      {/* MODAL 4: KARDEX RÁPIDO DE ARTÍCULO ESPECÍFICO */}
      {/* ========================================================================= */}
      {articuloKardexSeleccionado && (
        <ModalKardexArticulo
          articulo={articuloKardexSeleccionado}
          movimientos={movimientosInventario.filter(m => m.idCentro === activeSede.id)}
          onClose={() => setArticuloKardexSeleccionado(null)}
        />
      )}

      {/* ========================================================================= */}
      {/* MODAL 5: DETALLE INTERACTIVO DE KPIS */}
      {/* ========================================================================= */}
      {modalDetalleKPI && (
        <ModalDetalleKPI
          isOpen={modalDetalleKPI !== null}
          tipoKPI={modalDetalleKPI}
          onClose={() => setModalDetalleKPI(null)}
          activeSede={activeSede}
          stockDeSede={stockDeSede}
          bodegasDeSede={bodegasDeSede}
          articulosCatalogo={articulosCatalogo}
          trasladosPendientes={trasladosPendientesRecepcionLista}
          manejaPrecios={manejaPrecios}
          permiteTraslados={permiteTraslados}
          onVerEnTablaStock={(filtroAlerta) => {
            setSubTab('stock');
            if (filtroAlerta) {
              setAlertaFiltro(filtroAlerta);
            }
          }}
          onVerEnTraslados={() => {
            setSubTab('traslados');
            setEstadoTrasladoFiltro('EN_TRANSITO');
          }}
          onRecibirTraslado={handleRecibirTraslado}
          onAbrirMovimiento={() => setIsMovimientoModalOpen(true)}
          onAbrirTraslado={() => setIsTrasladoModalOpen(true)}
          onVerKardexArticulo={(articulo) => setArticuloKardexSeleccionado(articulo)}
        />
      )}
    </div>
  );
};

// =========================================================================
// SUB-MODAL 1: REGISTRAR MOVIMIENTO
// =========================================================================
interface ModalRegistrarMovimientoProps {
  onClose: () => void;
  activeSede: any;
  bodegasDeSede: BodegaSede[];
  articulosCatalogo: ArticuloCatalogo[];
  residentes: any[];
  manejaPrecios: boolean;
  onSave: (payload: RegistrarMovimientoPayload) => Promise<boolean>;
}

const ModalRegistrarMovimiento: React.FC<ModalRegistrarMovimientoProps> = ({
  onClose,
  activeSede,
  bodegasDeSede,
  articulosCatalogo,
  residentes,
  manejaPrecios,
  onSave
}) => {
  const [tipoMovimiento, setTipoMovimiento] = useState<TipoMovimientoInventario>('ENTRADA_DONACION');
  const [idBodega, setIdBodega] = useState<number>(bodegasDeSede[0]?.id || 1);
  const [idResidente, setIdResidente] = useState<number | undefined>(undefined);
  const [observaciones, setObservaciones] = useState('');

  // Línea de artículo
  const [idArticulo, setIdArticulo] = useState<number>(articulosCatalogo[0]?.id || 1);
  const [cantidad, setCantidad] = useState<number>(1);
  const [numeroLote, setNumeroLote] = useState('LOT-2025-01');
  const [fechaVencimiento, setFechaVencimiento] = useState('2026-12-31');
  const [costoUnitario, setCostoUnitario] = useState<number>(articulosCatalogo[0]?.costoEstandar || 1000);
  const [loading, setLoading] = useState(false);

  // Conversión de Empaques a Unidades Físicas
  const [modoConteo, setModoConteo] = useState<'UNIDADES' | 'EMPAQUES'>('EMPAQUES');
  const [tipoEmpaque, setTipoEmpaque] = useState<string>('Paquete');
  const [cantidadEmpaques, setCantidadEmpaques] = useState<number>(5);
  const [unidadesPorEmpaque, setUnidadesPorEmpaque] = useState<number>(30);

  const articuloSeleccionado = articulosCatalogo.find(a => a.id === idArticulo);

  // Al cambiar de artículo, precargar si tiene empaque comercial configurado
  useEffect(() => {
    if (articuloSeleccionado) {
      if (articuloSeleccionado.unidadesPorEmpaque && articuloSeleccionado.unidadesPorEmpaque > 1) {
        setUnidadesPorEmpaque(articuloSeleccionado.unidadesPorEmpaque);
        setModoConteo('EMPAQUES');
      }
      if (articuloSeleccionado.tipoEmpaque) {
        setTipoEmpaque(articuloSeleccionado.tipoEmpaque);
      }
    }
  }, [idArticulo]);

  const unidadesTotalesCalculadas = modoConteo === 'EMPAQUES'
    ? cantidadEmpaques * unidadesPorEmpaque
    : cantidad;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (unidadesTotalesCalculadas <= 0) return;

    setLoading(true);
    const notaEmpaque = modoConteo === 'EMPAQUES'
      ? `[Ingreso de ${cantidadEmpaques} ${tipoEmpaque.toLowerCase()}(s) x ${unidadesPorEmpaque} uds = ${unidadesTotalesCalculadas} unidades físicas]`
      : '';

    const observacionesFinales = [notaEmpaque, observaciones.trim()].filter(Boolean).join(' - ');

    const ok = await onSave({
      idCentro: activeSede.id,
      idBodega,
      tipoMovimiento,
      idResidente: (tipoMovimiento === 'SALIDA_ENTREGA_RESIDENTE' || tipoMovimiento === 'ENTRADA_DONACION') ? idResidente : undefined,
      observaciones: observacionesFinales,
      detalles: [
        {
          idArticulo,
          cantidad: unidadesTotalesCalculadas,
          costoUnitario: manejaPrecios ? costoUnitario : 0,
          cantidadEmpaques: modoConteo === 'EMPAQUES' ? cantidadEmpaques : undefined,
          unidadesPorEmpaque: modoConteo === 'EMPAQUES' ? unidadesPorEmpaque : undefined,
          tipoEmpaque: modoConteo === 'EMPAQUES' ? tipoEmpaque : undefined,
          numeroLote: articuloSeleccionado?.requiereLoteVencimiento ? numeroLote : undefined,
          fechaVencimiento: articuloSeleccionado?.requiereLoteVencimiento ? fechaVencimiento : undefined
        }
      ]
    });
    setLoading(false);
    if (ok) onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 modal-backdrop animate-in fade-in duration-150">
      <div className="bg-white rounded-2xl max-w-lg w-full border border-[var(--color-border)] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        <div className="px-5 py-4 bg-[var(--color-card-bg)] text-[var(--color-text-main)] border-b border-[var(--color-border)] flex items-center justify-between shrink-0">
          <h3 className="font-serif text-base font-bold text-[var(--color-text-main)]">Registrar Movimiento de Almacén</h3>
          <button type="button" onClick={onClose} className="w-11 h-11 rounded-full hover:bg-[var(--color-page-bg)] text-[var(--color-text-sec)] flex items-center justify-center transition-colors cursor-pointer shrink-0">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto">
          <div>
            <label className="block text-xs font-bold text-[var(--color-primary-dark)] mb-1">Tipo de Movimiento *</label>
            <select
              value={tipoMovimiento}
              onChange={(e) => setTipoMovimiento(e.target.value as any)}
              className="w-full px-3.5 py-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-page-bg)] text-xs font-semibold text-[var(--color-primary-dark)]"
            >
              <option value="ENTRADA_DONACION">Entrada / Recepción de Insumos de Residente (Familiar / Acudiente)</option>
              <option value="ENTRADA_COMPRA">Entrada por Compra / Reabastecimiento General</option>
              <option value="SALIDA_ENTREGA_RESIDENTE">Salida Asistencial a Residente (Consumo)</option>
              <option value="SALIDA_CONSUMO_SEDE">Salida por Consumo General en Sede</option>
              <option value="SALIDA_MERMA_VENCIDO">Salida por Merma / Vencimiento</option>
              <option value="AJUSTE_FISICO_POSITIVO">Ajuste Físico (+) Sobrante</option>
              <option value="AJUSTE_FISICO_NEGATIVO">Ajuste Físico (-) Faltante</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-[var(--color-primary-dark)] mb-1">Bodega de la Sede *</label>
              <select
                value={idBodega}
                onChange={(e) => setIdBodega(Number(e.target.value))}
                className="w-full px-3.5 py-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-page-bg)] text-xs font-semibold text-[var(--color-primary-dark)]"
              >
                {bodegasDeSede.map(b => (
                  <option key={b.id} value={b.id}>{b.nombreBodega}</option>
                ))}
              </select>
            </div>

            {(tipoMovimiento === 'SALIDA_ENTREGA_RESIDENTE' || tipoMovimiento === 'ENTRADA_DONACION') && (
              <div>
                <label className="block text-xs font-bold text-[var(--color-primary-dark)] mb-1">
                  {tipoMovimiento === 'ENTRADA_DONACION' ? 'Residente Asociado (Insumos Propios)' : 'Residente Asignado'}
                </label>
                <select
                  value={idResidente || ''}
                  onChange={(e) => setIdResidente(e.target.value ? Number(e.target.value) : undefined)}
                  className="w-full px-3.5 py-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-page-bg)] text-xs font-semibold text-[var(--color-primary-dark)]"
                >
                  <option value="">(Uso general en sede / Sin asignar)</option>
                  {residentes.filter(r => r.idCentro === activeSede.id).map(r => (
                    <option key={r.id} value={r.id}>{r.nombreCompleto} (Hab. {r.habitacion})</option>
                  ))}
                </select>
              </div>
            )}
          </div>

          {/* Selección de Artículo y Conversión de Empaques */}
          <div className="p-4 bg-[var(--color-page-bg)] rounded-2xl border border-[var(--color-border)] space-y-3">
            <h4 className="text-xs font-bold font-sans uppercase tracking-wider text-[var(--color-primary-dark)]">
              Artículo a Despachar / Ingresar
            </h4>

            <div>
              <label className="block text-xs font-bold text-[var(--color-text-main)] mb-1">Seleccionar Artículo *</label>
              <select
                value={idArticulo}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  setIdArticulo(val);
                  const art = articulosCatalogo.find(a => a.id === val);
                  if (art && manejaPrecios) setCostoUnitario(art.costoEstandar);
                }}
                className="w-full px-3.5 py-2 rounded-xl border border-[var(--color-border)] bg-white text-xs font-semibold text-[var(--color-primary-dark)]"
              >
                {articulosCatalogo.map(a => (
                  <option key={a.id} value={a.id}>
                    {a.codigoArticulo} - {a.nombreArticulo} ({a.unidadMedida})
                  </option>
                ))}
              </select>
            </div>

            {/* Selector de Modalidad: Por Unidades Sueltas vs Por Empaque / Paquetes */}
            <div className="p-3 bg-white rounded-xl border border-[var(--color-border)] space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[var(--color-text-main)]">Modalidad de Conteo:</span>
                <div className="inline-flex p-0.5 bg-[var(--color-page-bg)] rounded-xl text-[11px] font-bold border border-[var(--color-border)]">
                  <button
                    type="button"
                    onClick={() => setModoConteo('UNIDADES')}
                    className={`px-3 py-1 rounded-lg transition-all cursor-pointer ${
                      modoConteo === 'UNIDADES' ? 'bg-[var(--color-primary-dark)] text-white shadow-xs' : 'text-[var(--color-text-sec)]'
                    }`}
                  >
                    Unidades Sueltas
                  </button>
                  <button
                    type="button"
                    onClick={() => setModoConteo('EMPAQUES')}
                    className={`px-3 py-1 rounded-lg transition-all cursor-pointer ${
                      modoConteo === 'EMPAQUES' ? 'bg-[var(--color-accent-strong)] text-white shadow-xs' : 'text-[var(--color-text-sec)]'
                    }`}
                  >
                    Por Paquete / Empaque
                  </button>
                </div>
              </div>

              {modoConteo === 'EMPAQUES' ? (
                <div className="space-y-2.5 pt-1">
                  <div className="grid grid-cols-3 gap-2.5">
                    <div>
                      <label className="block text-[11px] font-bold text-[var(--color-text-main)] mb-1">Tipo Empaque</label>
                      <input
                        type="text"
                        value={tipoEmpaque}
                        onChange={(e) => setTipoEmpaque(e.target.value)}
                        placeholder="Ej. Paquete, Caja"
                        className="w-full px-2.5 py-1.5 rounded-lg border border-[var(--color-border)] bg-[var(--color-page-bg)] text-xs font-semibold text-[var(--color-primary-dark)]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-[var(--color-text-main)] mb-1">Cant. Empaques *</label>
                      <input
                        type="number"
                        min={1}
                        required
                        value={cantidadEmpaques}
                        onChange={(e) => setCantidadEmpaques(Math.max(1, Number(e.target.value)))}
                        className="w-full px-2.5 py-1.5 rounded-lg border border-[var(--color-border)] bg-[var(--color-page-bg)] text-xs font-bold text-[var(--color-primary-dark)]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-[var(--color-text-main)] mb-1">Uds. x Empaque *</label>
                      <input
                        type="number"
                        min={1}
                        required
                        value={unidadesPorEmpaque}
                        onChange={(e) => setUnidadesPorEmpaque(Math.max(1, Number(e.target.value)))}
                        className="w-full px-2.5 py-1.5 rounded-lg border border-[var(--color-border)] bg-[var(--color-page-bg)] text-xs font-bold text-[var(--color-primary-dark)]"
                      />
                    </div>
                  </div>

                  {/* Banner de Conversión Matemática en Vivo */}
                  <div className="p-2.5 bg-[#EBF3EF] border border-[var(--color-primary)]/30 rounded-xl flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Calculator className="w-4 h-4 text-[var(--color-primary)]" />
                      <span className="text-xs font-semibold text-[var(--color-primary-dark)]">
                        {cantidadEmpaques} {tipoEmpaque.toLowerCase()}(s) × {unidadesPorEmpaque} uds =
                      </span>
                    </div>
                    <span className="px-2.5 py-1 rounded-lg bg-[var(--color-primary-dark)] text-white font-sans font-bold text-xs shadow-xs">
                      {unidadesTotalesCalculadas} {articuloSeleccionado?.unidadMedida || 'unidades'} ingresarán al stock
                    </span>
                  </div>
                </div>
              ) : (
                <div>
                  <label className="block text-xs font-bold text-[var(--color-text-main)] mb-1">
                    Cantidad en Unidades Físicas ({articuloSeleccionado?.unidadMedida || 'UNIDADES'}) *
                  </label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={cantidad}
                    onChange={(e) => setCantidad(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-page-bg)] text-xs font-bold text-[var(--color-primary-dark)]"
                  />
                </div>
              )}
            </div>

            {/* Costo Unitario: Solo se pide si manejaPrecios está activo */}
            {manejaPrecios && (
              <div>
                <label className="block text-xs font-bold text-[var(--color-text-main)] mb-1">Costo Unitario (COP)</label>
                <input
                  type="number"
                  min={0}
                  value={costoUnitario}
                  onChange={(e) => setCostoUnitario(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl border border-[var(--color-border)] bg-white text-xs font-sans text-[var(--color-primary-dark)]"
                />
              </div>
            )}

            {articuloSeleccionado?.requiereLoteVencimiento && (
              <div className="grid grid-cols-2 gap-3 pt-1">
                <div>
                  <label className="block text-xs font-bold text-[var(--color-text-main)] mb-1">Lote</label>
                  <input
                    type="text"
                    value={numeroLote}
                    onChange={(e) => setNumeroLote(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[var(--color-border)] bg-white text-xs font-sans text-[var(--color-primary-dark)]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[var(--color-text-main)] mb-1">Fecha Vencimiento</label>
                  <input
                    type="date"
                    value={fechaVencimiento}
                    onChange={(e) => setFechaVencimiento(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[var(--color-border)] bg-white text-xs text-[var(--color-primary-dark)]"
                  />
                </div>
              </div>
            )}
          </div>

          <div>
            <label className="block text-xs font-bold text-[var(--color-primary-dark)] mb-1">Observaciones / Justificación</label>
            <textarea
              rows={2}
              value={observaciones}
              onChange={(e) => setObservaciones(e.target.value)}
              placeholder="Notas de entrega de familiares, acudientes, turno o proveedor..."
              className="w-full px-3.5 py-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-page-bg)] text-xs font-semibold text-[var(--color-primary-dark)]"
            />
          </div>

          <div className="pt-3 border-t border-[var(--color-border)] flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-bold text-[var(--color-text-sec)] hover:text-[var(--color-primary-dark)] cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2.5 bg-[var(--color-primary-dark)] hover:bg-[var(--color-primary-dark)] text-white rounded-xl text-xs font-bold shadow-xs cursor-pointer disabled:opacity-50"
            >
              {loading ? 'Procesando...' : `Confirmar Ingreso (${unidadesTotalesCalculadas} uds)`}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// =========================================================================
// SUB-MODAL 2: REGISTRAR TRASLADO INTER-SEDES
// =========================================================================
interface ModalRegistrarTrasladoProps {
  onClose: () => void;
  activeSede: any;
  sedes: any[];
  bodegasSede: BodegaSede[];
  articulosCatalogo: ArticuloCatalogo[];
  onSave: (payload: RegistrarTrasladoPayload) => Promise<boolean>;
}

const ModalRegistrarTraslado: React.FC<ModalRegistrarTrasladoProps> = ({
  onClose,
  activeSede,
  sedes,
  articulosCatalogo,
  onSave
}) => {
  // Sedes destino que manejan inventario (excluyendo la actual)
  const sedesDestinoValidas = sedes.filter(s => s.id !== activeSede.id && s.manejaInventario !== false);

  const [idCentroDestino, setIdCentroDestino] = useState<number>(sedesDestinoValidas[0]?.id || 2);
  const [motivo, setMotivo] = useState('Reabastecimiento de insumos por alta demanda asistencial');
  const [idArticulo, setIdArticulo] = useState<number>(articulosCatalogo[0]?.id || 1);
  const [cantidad, setCantidad] = useState<number>(5);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cantidad <= 0 || !idCentroDestino) return;

    setLoading(true);
    const ok = await onSave({
      idCentroOrigen: activeSede.id,
      idCentroDestino,
      notasDespacho: motivo,
      detalles: [
        {
          idArticulo,
          cantidadEnviada: cantidad,
          numeroLote: 'LOT-TRAS-01',
          fechaVencimiento: '2026-10-30'
        }
      ]
    });
    setLoading(false);
    if (ok) onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 modal-backdrop animate-in fade-in duration-150">
      <div className="bg-white rounded-2xl max-w-lg w-full border border-[var(--color-border)] shadow-2xl overflow-hidden flex flex-col">
        <div className="px-5 py-4 bg-[var(--color-card-bg)] text-[var(--color-text-main)] border-b border-[var(--color-border)] flex items-center justify-between shrink-0">
          <h3 className="font-serif text-base font-bold text-[var(--color-text-main)]">Solicitar Traslado Inter-Sedes</h3>
          <button type="button" onClick={onClose} className="w-11 h-11 rounded-full hover:bg-[var(--color-page-bg)] text-[var(--color-text-sec)] flex items-center justify-center transition-colors cursor-pointer shrink-0">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-xs font-bold text-[var(--color-primary-dark)] mb-1">Sede Receptora de Destino *</label>
            <select
              value={idCentroDestino}
              onChange={(e) => setIdCentroDestino(Number(e.target.value))}
              className="w-full px-3.5 py-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-page-bg)] text-xs font-semibold text-[var(--color-primary-dark)]"
            >
              {sedesDestinoValidas.map(s => (
                <option key={s.id} value={s.id}>{s.nombre} ({s.ciudad})</option>
              ))}
            </select>
          </div>

          <div className="p-4 bg-[var(--color-page-bg)] rounded-2xl border border-[var(--color-border)] space-y-3">
            <h4 className="text-xs font-bold font-sans uppercase tracking-wider text-[var(--color-primary-dark)]">
              Insumo a Trasladar
            </h4>

            <div>
              <label className="block text-xs font-bold text-[var(--color-text-main)] mb-1">Artículo *</label>
              <select
                value={idArticulo}
                onChange={(e) => setIdArticulo(Number(e.target.value))}
                className="w-full px-3.5 py-2 rounded-xl border border-[var(--color-border)] bg-white text-xs font-semibold text-[var(--color-primary-dark)]"
              >
                {articulosCatalogo.map(a => (
                  <option key={a.id} value={a.id}>{a.codigoArticulo} - {a.nombreArticulo} ({a.unidadMedida})</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-[var(--color-text-main)] mb-1">Cantidad a Enviar *</label>
              <input
                type="number"
                min={1}
                required
                value={cantidad}
                onChange={(e) => setCantidad(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl border border-[var(--color-border)] bg-white text-xs font-bold text-[var(--color-primary-dark)]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[var(--color-primary-dark)] mb-1">Motivo / Justificación de Traslado</label>
            <textarea
              rows={2}
              value={motivo}
              onChange={(e) => setMotivo(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-page-bg)] text-xs font-semibold text-[var(--color-primary-dark)]"
            />
          </div>

          <div className="pt-3 border-t border-[var(--color-border)] flex items-center justify-end gap-3">
            <button type="button" onClick={onClose} className="px-4 py-2 text-xs font-bold text-[var(--color-text-sec)] cursor-pointer">
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2.5 bg-[var(--color-accent-strong)] hover:bg-[var(--color-accent-strong)] text-white rounded-xl text-xs font-bold shadow-xs cursor-pointer disabled:opacity-50"
            >
              {loading ? 'Despachando...' : 'Despachar Traslado'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// =========================================================================
// SUB-MODAL 3: NUEVO ARTÍCULO CATÁLOGO
// =========================================================================
interface ModalNuevoArticuloProps {
  onClose: () => void;
  categoriasArticulos: any[];
  manejaPrecios: boolean;
  onSave: (art: Omit<ArticuloCatalogo, 'id'>) => Promise<boolean>;
}

const ModalNuevoArticulo: React.FC<ModalNuevoArticuloProps> = ({
  onClose,
  categoriasArticulos,
  manejaPrecios,
  onSave
}) => {
  const [codigoArticulo, setCodigoArticulo] = useState(`ART-${Math.floor(100 + Math.random() * 900)}`);
  const [nombreArticulo, setNombreArticulo] = useState('');
  const [idCategoria, setIdCategoria] = useState<number>(categoriasArticulos[0]?.id || 1);
  const [unidadMedida, setUnidadMedida] = useState<'UNIDAD' | 'CAJA' | 'PAQUETE' | 'FRASCO' | 'LITRO' | 'KILO' | 'ROLLO'>('UNIDAD');
  const [tipoEmpaque, setTipoEmpaque] = useState('Paquete');
  const [unidadesPorEmpaque, setUnidadesPorEmpaque] = useState(1);
  const [costoEstandar, setCostoEstandar] = useState(15000);
  const [requiereLoteVencimiento, setRequiereLoteVencimiento] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nombreArticulo.trim()) return;

    setLoading(true);
    const ok = await onSave({
      idOrganizacion: 1,
      idCategoria,
      codigoArticulo: codigoArticulo.trim().toUpperCase(),
      nombreArticulo: nombreArticulo.trim(),
      unidadMedida,
      tipoEmpaque: tipoEmpaque.trim(),
      unidadesPorEmpaque: Number(unidadesPorEmpaque) > 0 ? Number(unidadesPorEmpaque) : 1,
      costoEstandar: manejaPrecios ? costoEstandar : 0,
      requiereLoteVencimiento,
      esDescontablePorResidente: true,
      estado: 'Activo'
    });
    setLoading(false);
    if (ok) onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 modal-backdrop animate-in fade-in duration-150">
      <div className="bg-white rounded-2xl max-w-md w-full border border-[var(--color-border)] shadow-2xl overflow-hidden flex flex-col">
        <div className="px-5 py-4 bg-[var(--color-card-bg)] text-[var(--color-text-main)] border-b border-[var(--color-border)] flex items-center justify-between shrink-0">
          <h3 className="font-serif text-base font-bold text-[var(--color-text-main)]">Nuevo Artículo en Catálogo</h3>
          <button type="button" onClick={onClose} className="w-11 h-11 rounded-full hover:bg-[var(--color-page-bg)] text-[var(--color-text-sec)] flex items-center justify-center transition-colors cursor-pointer shrink-0">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-[var(--color-primary-dark)] mb-1">Código SKU *</label>
              <input
                type="text"
                required
                value={codigoArticulo}
                onChange={(e) => setCodigoArticulo(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-page-bg)] text-xs font-sans font-bold text-[var(--color-primary-dark)]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[var(--color-primary-dark)] mb-1">Categoría *</label>
              <select
                value={idCategoria}
                onChange={(e) => setIdCategoria(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-page-bg)] text-xs font-semibold text-[var(--color-primary-dark)]"
              >
                {categoriasArticulos.map(c => (
                  <option key={c.id} value={c.id}>{c.nombreCategoria}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[var(--color-primary-dark)] mb-1">Nombre del Insumo / Suministro *</label>
            <input
              type="text"
              required
              value={nombreArticulo}
              onChange={(e) => setNombreArticulo(e.target.value)}
              placeholder="Ej. Pañal Desechable Adulto Talla M..."
              className="w-full px-3.5 py-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-page-bg)] text-xs font-semibold text-[var(--color-primary-dark)]"
            />
          </div>

          {/* Configuración de Empaque y Conversión */}
          <div className="p-3.5 bg-[var(--color-page-bg)] rounded-2xl border border-[var(--color-border)] space-y-2.5">
            <h4 className="text-xs font-bold font-sans uppercase tracking-wider text-[var(--color-primary-dark)] flex items-center gap-1.5">
              <Package className="w-3.5 h-3.5 text-[var(--color-accent)]" />
              Unidad Base y Presentación Comercial
            </h4>

            <div className="grid grid-cols-3 gap-2.5">
              <div>
                <label className="block text-[11px] font-bold text-[var(--color-text-main)] mb-1">Unidad Base</label>
                <select
                  value={unidadMedida}
                  onChange={(e) => setUnidadMedida(e.target.value as any)}
                  className="w-full px-2.5 py-1.5 rounded-xl border border-[var(--color-border)] bg-white text-xs font-semibold text-[var(--color-primary-dark)]"
                >
                  <option value="UNIDAD">UNIDAD</option>
                  <option value="PAQUETE">PAQUETE</option>
                  <option value="CAJA">CAJA</option>
                  <option value="FRASCO">FRASCO</option>
                  <option value="ROLLO">ROLLO</option>
                  <option value="LITRO">LITRO</option>
                  <option value="KILO">KILO</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-[var(--color-text-main)] mb-1">Empaque</label>
                <input
                  type="text"
                  value={tipoEmpaque}
                  onChange={(e) => setTipoEmpaque(e.target.value)}
                  placeholder="Ej: Paquete"
                  className="w-full px-2.5 py-1.5 rounded-xl border border-[var(--color-border)] bg-white text-xs font-semibold text-[var(--color-primary-dark)]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-[var(--color-text-main)] mb-1">Uds. x Empaque</label>
                <input
                  type="number"
                  min={1}
                  value={unidadesPorEmpaque}
                  onChange={(e) => setUnidadesPorEmpaque(Math.max(1, Number(e.target.value)))}
                  className="w-full px-2.5 py-1.5 rounded-xl border border-[var(--color-border)] bg-white text-xs font-bold text-[var(--color-primary-dark)]"
                />
              </div>
            </div>
            <p className="text-[10px] text-[var(--color-text-sec)]">
              Permite recibir paquetes o cajas y convertirlos automáticamente al inventario físico por unidades (ej: 1 {tipoEmpaque.toLowerCase() || 'paquete'} = {unidadesPorEmpaque} {unidadMedida.toLowerCase()}(s)).
            </p>
          </div>

          <div className={manejaPrecios ? 'grid grid-cols-2 gap-3' : 'space-y-3'}>
            {/* Costo Estándar: Solo se solicita si manejaPrecios está activo */}
            {manejaPrecios && (
              <div>
                <label className="block text-xs font-bold text-[var(--color-primary-dark)] mb-1">Costo Estándar (COP)</label>
                <input
                  type="number"
                  min={0}
                  value={costoEstandar}
                  onChange={(e) => setCostoEstandar(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-page-bg)] text-xs font-sans text-[var(--color-primary-dark)]"
                />
              </div>
            )}

            <div className="flex items-center gap-2 pt-6">
              <input
                type="checkbox"
                id="reqLote"
                checked={requiereLoteVencimiento}
                onChange={(e) => setRequiereLoteVencimiento(e.target.checked)}
                className="rounded text-[var(--color-primary-dark)] focus:ring-0"
              />
              <label htmlFor="reqLote" className="text-xs font-semibold text-[var(--color-primary-dark)] cursor-pointer">
                Exigir lote y caducidad
              </label>
            </div>
          </div>

          <div className="pt-3 border-t border-[var(--color-border)] flex items-center justify-end gap-3">
            <button type="button" onClick={onClose} className="px-4 py-2 text-xs font-bold text-[var(--color-text-sec)] cursor-pointer">
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2.5 bg-[var(--color-primary-dark)] hover:bg-[var(--color-primary-dark)] text-white rounded-xl text-xs font-bold shadow-xs cursor-pointer disabled:opacity-50"
            >
              {loading ? 'Guardando...' : 'Crear Artículo'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// =========================================================================
// SUB-MODAL 3B: EDITAR ARTÍCULO DEL CATÁLOGO
// =========================================================================
interface ModalEditarArticuloProps {
  articulo: ArticuloCatalogo;
  categoriasArticulos: any[];
  manejaPrecios: boolean;
  onClose: () => void;
  onSave: (id: number, datos: Partial<ArticuloCatalogo>) => Promise<boolean>;
}

const ModalEditarArticulo: React.FC<ModalEditarArticuloProps> = ({
  articulo,
  categoriasArticulos,
  manejaPrecios,
  onClose,
  onSave
}) => {
  const [codigoArticulo, setCodigoArticulo] = useState(articulo.codigoArticulo);
  const [nombreArticulo, setNombreArticulo] = useState(articulo.nombreArticulo);
  const [descripcion, setDescripcion] = useState(articulo.descripcion || '');
  const [idCategoria, setIdCategoria] = useState<number>(articulo.idCategoria);
  const [unidadMedida, setUnidadMedida] = useState<any>(articulo.unidadMedida || 'UNIDAD');
  const [tipoEmpaque, setTipoEmpaque] = useState(articulo.tipoEmpaque || 'Paquete');
  const [unidadesPorEmpaque, setUnidadesPorEmpaque] = useState(articulo.unidadesPorEmpaque || 1);
  const [costoEstandar, setCostoEstandar] = useState(articulo.costoEstandar || 0);
  const [requiereLoteVencimiento, setRequiereLoteVencimiento] = useState(articulo.requiereLoteVencimiento);
  const [estado, setEstado] = useState<'Activo' | 'Inactivo'>(articulo.estado || 'Activo');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nombreArticulo.trim() || !codigoArticulo.trim()) return;

    setLoading(true);
    const cat = categoriasArticulos.find(c => c.id === idCategoria);
    const ok = await onSave(articulo.id, {
      codigoArticulo: codigoArticulo.trim().toUpperCase(),
      nombreArticulo: nombreArticulo.trim(),
      descripcion: descripcion.trim(),
      idCategoria,
      nombreCategoria: cat?.nombreCategoria,
      colorCategoria: cat?.colorHex,
      unidadMedida,
      tipoEmpaque: tipoEmpaque.trim(),
      unidadesPorEmpaque: Number(unidadesPorEmpaque) > 0 ? Number(unidadesPorEmpaque) : 1,
      costoEstandar: manejaPrecios ? Number(costoEstandar) : 0,
      requiereLoteVencimiento,
      estado
    });
    setLoading(false);
    if (ok) onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 modal-backdrop animate-in fade-in duration-150">
      <div className="bg-white rounded-2xl max-w-lg w-full border border-[var(--color-border)] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        <div className="px-5 py-4 bg-[var(--color-card-bg)] text-[var(--color-text-main)] border-b border-[var(--color-border)] flex items-center justify-between shrink-0">
          <h3 className="font-serif text-base font-bold text-[var(--color-text-main)]">Editar Artículo del Catálogo</h3>
          <button type="button" onClick={onClose} className="w-11 h-11 rounded-full hover:bg-[var(--color-page-bg)] text-[var(--color-text-sec)] flex items-center justify-center transition-colors cursor-pointer shrink-0">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-[var(--color-primary-dark)] mb-1">Código SKU *</label>
              <input
                type="text"
                required
                value={codigoArticulo}
                onChange={(e) => setCodigoArticulo(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-page-bg)] text-xs font-sans font-bold text-[var(--color-primary-dark)]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[var(--color-primary-dark)] mb-1">Categoría *</label>
              <select
                value={idCategoria}
                onChange={(e) => setIdCategoria(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-page-bg)] text-xs font-semibold text-[var(--color-primary-dark)]"
              >
                {categoriasArticulos.map(c => (
                  <option key={c.id} value={c.id}>{c.nombreCategoria}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[var(--color-primary-dark)] mb-1">Nombre del Insumo / Suministro *</label>
            <input
              type="text"
              required
              value={nombreArticulo}
              onChange={(e) => setNombreArticulo(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-page-bg)] text-xs font-semibold text-[var(--color-primary-dark)]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[var(--color-primary-dark)] mb-1">Descripción o Especificaciones</label>
            <textarea
              rows={2}
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-page-bg)] text-xs font-semibold text-[var(--color-primary-dark)]"
            />
          </div>

          {/* Conversión y Empaque Comercial */}
          <div className="p-3.5 bg-[var(--color-page-bg)] rounded-2xl border border-[var(--color-border)] space-y-2.5">
            <h4 className="text-xs font-bold font-sans uppercase tracking-wider text-[var(--color-primary-dark)] flex items-center gap-1.5">
              <Package className="w-3.5 h-3.5 text-[var(--color-accent)]" />
              Unidades y Empaque Comercial
            </h4>

            <div className="grid grid-cols-3 gap-2.5">
              <div>
                <label className="block text-[11px] font-bold text-[var(--color-text-main)] mb-1">Unidad Base</label>
                <select
                  value={unidadMedida}
                  onChange={(e) => setUnidadMedida(e.target.value as any)}
                  className="w-full px-2.5 py-1.5 rounded-xl border border-[var(--color-border)] bg-white text-xs font-semibold text-[var(--color-primary-dark)]"
                >
                  <option value="UNIDAD">UNIDAD</option>
                  <option value="PAQUETE">PAQUETE</option>
                  <option value="CAJA">CAJA</option>
                  <option value="FRASCO">FRASCO</option>
                  <option value="ROLLO">ROLLO</option>
                  <option value="LITRO">LITRO</option>
                  <option value="KILO">KILO</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-[var(--color-text-main)] mb-1">Tipo Empaque</label>
                <input
                  type="text"
                  value={tipoEmpaque}
                  onChange={(e) => setTipoEmpaque(e.target.value)}
                  placeholder="Ej: Paquete"
                  className="w-full px-2.5 py-1.5 rounded-xl border border-[var(--color-border)] bg-white text-xs font-semibold text-[var(--color-primary-dark)]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-[var(--color-text-main)] mb-1">Uds. x Empaque</label>
                <input
                  type="number"
                  min={1}
                  value={unidadesPorEmpaque}
                  onChange={(e) => setUnidadesPorEmpaque(Math.max(1, Number(e.target.value)))}
                  className="w-full px-2.5 py-1.5 rounded-xl border border-[var(--color-border)] bg-white text-xs font-bold text-[var(--color-primary-dark)]"
                />
              </div>
            </div>
            <p className="text-[10px] text-[var(--color-text-sec)]">
              Permite recibir paquetes o cajas y convertirlos automáticamente al inventario físico por unidades (ej: 1 {tipoEmpaque.toLowerCase() || 'paquete'} = {unidadesPorEmpaque} {unidadMedida.toLowerCase()}(s)).
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {manejaPrecios && (
              <div>
                <label className="block text-xs font-bold text-[var(--color-primary-dark)] mb-1">Costo Estándar (COP)</label>
                <input
                  type="number"
                  min={0}
                  value={costoEstandar}
                  onChange={(e) => setCostoEstandar(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-page-bg)] text-xs font-sans text-[var(--color-primary-dark)]"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-[var(--color-primary-dark)] mb-1">Estado en Catálogo</label>
              <select
                value={estado}
                onChange={(e) => setEstado(e.target.value as any)}
                className="w-full px-3 py-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-page-bg)] text-xs font-semibold text-[var(--color-primary-dark)]"
              >
                <option value="Activo">Activo</option>
                <option value="Inactivo">Inactivo</option>
              </select>
            </div>
          </div>

          <div className="flex items-center gap-2 pt-1">
            <input
              type="checkbox"
              id="reqLoteEdit"
              checked={requiereLoteVencimiento}
              onChange={(e) => setRequiereLoteVencimiento(e.target.checked)}
              className="rounded text-[var(--color-primary-dark)] focus:ring-0"
            />
            <label htmlFor="reqLoteEdit" className="text-xs font-semibold text-[var(--color-primary-dark)] cursor-pointer">
              Exigir número de lote y fecha de caducidad en movimientos
            </label>
          </div>

          <div className="pt-3 border-t border-[var(--color-border)] flex items-center justify-end gap-3">
            <button type="button" onClick={onClose} className="px-4 py-2 text-xs font-bold text-[var(--color-text-sec)] cursor-pointer">
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2.5 bg-[var(--color-primary-dark)] hover:bg-[var(--color-primary-dark)] text-white rounded-xl text-xs font-bold shadow-xs cursor-pointer disabled:opacity-50"
            >
              {loading ? 'Guardando...' : 'Guardar Cambios'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// =========================================================================
// SUB-MODAL 4: KARDEX RÁPIDO DE ARTÍCULO
// =========================================================================
interface ModalKardexArticuloProps {
  articulo: ArticuloCatalogo;
  movimientos: MovimientoInventario[];
  onClose: () => void;
}

const ModalKardexArticulo: React.FC<ModalKardexArticuloProps> = ({
  articulo,
  movimientos,
  onClose
}) => {
  // Filtrar movimientos que afectaron a este artículo
  const movimientosArticulo = movimientos.filter(m =>
    m.detalles.some(d => d.idArticulo === articulo.id)
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 modal-backdrop animate-in fade-in duration-150">
      <div className="bg-white rounded-2xl max-w-2xl w-full border border-[var(--color-border)] shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
        <div className="px-5 py-4 bg-[var(--color-card-bg)] text-[var(--color-text-main)] border-b border-[var(--color-border)] flex items-center justify-between shrink-0">
          <div>
            <h3 className="font-serif text-base font-bold text-[var(--color-text-main)]">Kardex de Artículo</h3>
            <p className="text-xs text-[var(--color-text-sec)] mt-0.5">
              {articulo.codigoArticulo} • {articulo.nombreArticulo}
            </p>
          </div>
          <button type="button" onClick={onClose} className="w-11 h-11 rounded-full hover:bg-[var(--color-page-bg)] text-[var(--color-text-sec)] flex items-center justify-center transition-colors cursor-pointer shrink-0">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-3">
          {movimientosArticulo.length === 0 ? (
            <p className="text-center py-8 text-xs text-[var(--color-text-sec)]">
              No hay movimientos registrados para este artículo en esta sede.
            </p>
          ) : (
            movimientosArticulo.map(mov => {
              const det = mov.detalles.find(d => d.idArticulo === articulo.id);
              if (!det) return null;
              const esEntrada = mov.tipoMovimiento.startsWith('ENTRADA') || mov.tipoMovimiento === 'AJUSTE_FISICO_POSITIVO' || mov.tipoMovimiento === 'TRASLADO_ENTRADA';

              return (
                <div key={mov.id} className="p-3.5 rounded-xl bg-[var(--color-page-bg)] border border-[var(--color-border)] flex items-center justify-between text-xs">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-sans font-bold text-[var(--color-primary-dark)]">{mov.numeroDocumento}</span>
                      <span className="text-[10px] text-[var(--color-text-sec)]">• {mov.fechaMovimiento}</span>
                    </div>
                    <div className="text-[11px] text-[var(--color-text-sec)] mt-0.5">
                      Tipo: {mov.tipoMovimiento.replace(/_/g, ' ')} {mov.nombreResidente ? `• Residente: ${mov.nombreResidente}` : ''}
                    </div>
                    {det.numeroLote && (
                      <div className="text-[10px] font-sans text-[var(--color-text-sec)]">
                        Lote: {det.numeroLote} • Vence: {det.fechaVencimiento || 'N/A'}
                      </div>
                    )}
                  </div>
                  <div className="text-right">
                    <span className={`text-xs font-sans font-bold px-2 py-0.5 rounded ${
                      esEntrada ? 'bg-[#EBF3EF] text-[var(--color-primary)]' : 'bg-[var(--color-alert-bg)] text-[var(--color-alert-text)]'
                    }`}>
                      {esEntrada ? '+' : '-'}{det.cantidad} {det.unidadMedida}
                    </span>
                    <div className="text-[10px] text-[var(--color-text-sec)] font-sans mt-1">
                      Saldo: {det.saldoPosterior}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
