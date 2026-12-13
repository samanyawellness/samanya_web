import React, { useState, useMemo } from 'react';
import {
  Boxes,
  Package,
  Plus,
  Minus,
  Printer,
  Search,
  Filter,
  ArrowDownLeft,
  ArrowUpRight,
  Building2,
  Calendar,
  Clock,
  User,
  HeartHandshake,
  AlertTriangle,
  CheckCircle2,
  Layers,
  Sparkles,
  ChevronRight,
  TrendingUp,
  FileSpreadsheet
} from 'lucide-react';
import {
  Residente,
  SedeCentro,
  ArticuloCatalogo,
  BodegaSede,
  MovimientoInventario,
  RegistrarMovimientoPayload
} from '../../types';
import {
  ModalRecibirInsumoFamiliar,
  ModalDispensarInsumoResidente
} from './ResidentInventoryModals';
import { ImprimirConstanciaInventarioModal } from './ImprimirConstanciaInventarioModal';

interface ResidentInventoryTabContentProps {
  resident: Residente;
  activeSede: SedeCentro;
  familiares: any[];
  movimientosInventario: MovimientoInventario[];
  articulosCatalogo: ArticuloCatalogo[];
  bodegasSede: BodegaSede[];
  registrarMovimientoStock: (payload: RegistrarMovimientoPayload) => Promise<boolean>;
}

export const ResidentInventoryTabContent: React.FC<ResidentInventoryTabContentProps> = ({
  resident,
  activeSede,
  familiares,
  movimientosInventario,
  articulosCatalogo,
  bodegasSede,
  registrarMovimientoStock
}) => {
  const [subTab, setSubTab] = useState<'EXISTENCIAS' | 'KARDEX'>('EXISTENCIAS');
  const [filtroTipo, setFiltroTipo] = useState<'TODOS' | 'ENTRADAS' | 'SALIDAS'>('TODOS');
  const [busqueda, setBusqueda] = useState('');

  // Modales
  const [mostrarModalAporte, setMostrarModalAporte] = useState(false);
  const [mostrarModalDispensar, setMostrarModalDispensar] = useState(false);
  const [mostrarModalConstancia, setMostrarModalConstancia] = useState(false);

  // 1. Filtrar movimientos asociados a este residente
  const movimientosResidente = useMemo(() => {
    if (!resident?.id) return [];
    return (movimientosInventario || [])
      .filter((m) => m.idResidente === resident.id)
      .sort((a, b) => new Date(b.fechaMovimiento).getTime() - new Date(a.fechaMovimiento).getTime());
  }, [movimientosInventario, resident?.id]);

  // 2. Calcular saldos y existencias consolidadas por artículo
  const insumosResidente = useMemo(() => {
    if (!resident?.id || movimientosResidente.length === 0) return [];

    const mapInsumos = new Map<
      number,
      {
        idArticulo: number;
        codigoArticulo: string;
        nombreArticulo: string;
        categoria: string;
        colorCategoria?: string;
        unidadMedida: string;
        tipoEmpaque?: string;
        unidadesPorEmpaque?: number;
        totalEntradas: number;
        totalSalidas: number;
        saldoDisponible: number;
        bodegaNombre: string;
        empaquesEquivalentes?: string;
        ultimaEntrada?: { fecha: string; donante?: string; cantidad: number; empaques?: string };
        ultimoConsumo?: { fecha: string; enfermera?: string; cantidad: number };
      }
    >();

    // Orden cronológico ascendente para construir saldos
    const movsCronologicos = [...movimientosResidente].sort(
      (a, b) => new Date(a.fechaMovimiento).getTime() - new Date(b.fechaMovimiento).getTime()
    );

    for (const mov of movsCronologicos) {
      for (const det of mov.detalles) {
        const art = articulosCatalogo.find((a) => a.id === det.idArticulo);
        const bodega = bodegasSede.find((b) => b.id === det.idBodega);
        const idArt = det.idArticulo;

        if (!mapInsumos.has(idArt)) {
          mapInsumos.set(idArt, {
            idArticulo: idArt,
            codigoArticulo: det.codigoArticulo || art?.codigoArticulo || 'INS',
            nombreArticulo: det.nombreArticulo || art?.nombreArticulo || 'Insumo',
            categoria: art?.nombreCategoria || 'General',
            colorCategoria: art?.colorCategoria || '#0EA5E9',
            unidadMedida: det.unidadMedida || art?.unidadMedida || 'UNIDAD',
            tipoEmpaque: det.tipoEmpaque || art?.tipoEmpaque || 'Paquete',
            unidadesPorEmpaque: det.unidadesPorEmpaque || art?.unidadesPorEmpaque || 1,
            totalEntradas: 0,
            totalSalidas: 0,
            saldoDisponible: 0,
            bodegaNombre: bodega?.nombreBodega || 'Bodega Principal'
          });
        }

        const item = mapInsumos.get(idArt)!;
        const esEntrada =
          mov.tipoMovimiento.startsWith('ENTRADA') || mov.tipoMovimiento === 'AJUSTE_FISICO_POSITIVO';

        if (esEntrada) {
          item.totalEntradas += det.cantidad;
          item.saldoDisponible += det.cantidad;
          const empaqueStr =
            det.cantidadEmpaques && det.unidadesPorEmpaque
              ? `${det.cantidadEmpaques} ${det.tipoEmpaque || 'paq'}(s) x ${det.unidadesPorEmpaque} uds`
              : undefined;
          item.ultimaEntrada = {
            fecha: mov.fechaMovimiento,
            donante: mov.observaciones || mov.nombreUsuarioRegistra,
            cantidad: det.cantidad,
            empaques: empaqueStr
          };
        } else {
          item.totalSalidas += det.cantidad;
          item.saldoDisponible = Math.max(0, item.saldoDisponible - det.cantidad);
          item.ultimoConsumo = {
            fecha: mov.fechaMovimiento,
            enfermera: mov.nombreUsuarioRegistra || 'Enfermería',
            cantidad: det.cantidad
          };
        }
      }
    }

    // Calcular equivalencias en empaques comerciales
    const lista = Array.from(mapInsumos.values()).map((ins) => {
      const uEmpaque = ins.unidadesPorEmpaque || 1;
      let empaqueTexto = `${ins.saldoDisponible} uds`;
      if (uEmpaque > 1) {
        const paqCompletos = Math.floor(ins.saldoDisponible / uEmpaque);
        const sueltas = ins.saldoDisponible % uEmpaque;
        empaqueTexto = `${paqCompletos} ${ins.tipoEmpaque || 'paq'}(s) + ${sueltas} uds`;
      }
      return {
        ...ins,
        empaquesEquivalentes: empaqueTexto
      };
    });

    return lista;
  }, [movimientosResidente, articulosCatalogo, bodegasSede, resident?.id]);

  // Métricas
  const totalInsumosCustodia = insumosResidente.filter((i) => i.saldoDisponible > 0).length;
  const totalUnidadesDisponibles = insumosResidente.reduce((acc, i) => acc + i.saldoDisponible, 0);
  const totalUnidadesRecibidas = insumosResidente.reduce((acc, i) => acc + i.totalEntradas, 0);
  const totalUnidadesConsumidas = insumosResidente.reduce((acc, i) => acc + i.totalSalidas, 0);

  // Insumos disponibles para dispensar
  const insumosParaDispensar = insumosResidente.filter((i) => i.saldoDisponible > 0);

  // Movimientos filtrados
  const movimientosFiltrados = useMemo(() => {
    return movimientosResidente.filter((m) => {
      const esEntrada =
        m.tipoMovimiento.startsWith('ENTRADA') || m.tipoMovimiento === 'AJUSTE_FISICO_POSITIVO';
      const esSalida =
        m.tipoMovimiento.startsWith('SALIDA') || m.tipoMovimiento === 'AJUSTE_FISICO_NEGATIVO';

      if (filtroTipo === 'ENTRADAS' && !esEntrada) return false;
      if (filtroTipo === 'SALIDAS' && !esSalida) return false;

      if (busqueda) {
        const q = busqueda.toLowerCase();
        const matchDoc = m.numeroDocumento.toLowerCase().includes(q);
        const matchObs = (m.observaciones || '').toLowerCase().includes(q);
        const matchArt = m.detalles.some(
          (d) => (d.nombreArticulo || '').toLowerCase().includes(q) || (d.codigoArticulo || '').toLowerCase().includes(q)
        );
        if (!matchDoc && !matchObs && !matchArt) return false;
      }

      return true;
    });
  }, [movimientosResidente, filtroTipo, busqueda]);

  return (
    <div className="space-y-5 animate-in fade-in duration-150">
      {/* Header Sección */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[var(--color-border)] pb-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-[var(--color-success-bg)] text-[var(--color-success-text)] flex items-center justify-center">
            <Boxes className="w-5 h-5" />
          </div>
          <h4 className="font-serif font-bold text-base text-[var(--color-text-main)] flex items-center gap-2">
            <span>Inventario & Insumos Personales en Custodia</span>
            {totalInsumosCustodia > 0 && (
              <span className="text-[11px] font-sans font-bold px-2 py-0.5 rounded-lg bg-[var(--color-success-bg)] text-[var(--color-success-text)]">
                {totalInsumosCustodia} activo(s)
              </span>
            )}
          </h4>
        </div>

        {/* Botones de Acción */}
        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={() => setMostrarModalConstancia(true)}
            className="min-h-[40px] flex items-center gap-1.5 px-3 py-2 bg-[var(--color-page-bg)] hover:bg-[var(--color-surface-subtle)] text-[var(--color-text-main)] text-xs font-bold rounded-xl transition-colors cursor-pointer"
            title="Generar constancia formal de existencias y consumos para entregar a acudientes"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Constancia Acudiente</span>
          </button>

          <button
            type="button"
            onClick={() => setMostrarModalAporte(true)}
            className="min-h-[40px] flex items-center gap-1.5 px-3.5 py-2 bg-[var(--color-primary-dark)] hover:bg-[var(--color-primary)] text-white text-xs font-bold rounded-xl transition-colors cursor-pointer"
            title="Registrar donación o aporte de insumos traídos por el familiar"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Recibir Insumo de Familiar</span>
          </button>

          <button
            type="button"
            onClick={() => setMostrarModalDispensar(true)}
            disabled={insumosParaDispensar.length === 0}
            className="min-h-[40px] flex items-center gap-1.5 px-3.5 py-2 bg-[var(--color-alert-text)] hover:bg-[var(--color-alert-hover)] text-white text-xs font-bold rounded-xl transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            title="Dispensar insumos custodiados para el cuidado del residente"
          >
            <Minus className="w-3.5 h-3.5" />
            <span>Dispensar Insumo</span>
          </button>
        </div>
      </div>

      {/* Tarjetas KPI de Resumen */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {/* Card 1: Insumos en Custodia */}
        <div className="p-3.5 bg-[var(--color-success-bg)] rounded-2xl">
          <div className="flex items-center justify-between text-[var(--color-success-text)] text-xs font-bold">
            <span>Insumos Custodiados</span>
            <Boxes className="w-4 h-4 text-[var(--color-success-text)]" />
          </div>
          <div className="mt-1 text-2xl font-bold font-sans text-[var(--color-success-text)]">
            {totalInsumosCustodia}
          </div>
          <div className="text-[11px] text-[var(--color-success-text)] mt-0.5">
            Artículos con existencias activas
          </div>
        </div>

        {/* Card 2: Saldo Disponible */}
        <div className="p-3.5 bg-[var(--color-special-bg)] rounded-2xl">
          <div className="flex items-center justify-between text-[var(--color-special-text)] text-xs font-bold">
            <span>Saldo Físico Total</span>
            <Layers className="w-4 h-4 text-[var(--color-special-text)]" />
          </div>
          <div className="mt-1 text-2xl font-bold font-sans text-[var(--color-special-text)]">
            {totalUnidadesDisponibles} <span className="text-xs font-sans font-semibold">uds</span>
          </div>
          <div className="text-[11px] text-[var(--color-special-text)] mt-0.5">
            Disponibles para uso asistencial
          </div>
        </div>

        {/* Card 3: Total Recibido (Aportes) */}
        <div className="p-3.5 bg-[var(--color-pending-bg)] rounded-2xl">
          <div className="flex items-center justify-between text-[var(--color-pending-text)] text-xs font-bold">
            <span>Aportes Familiares</span>
            <ArrowDownLeft className="w-4 h-4 text-[var(--color-pending-text)]" />
          </div>
          <div className="mt-1 text-2xl font-bold font-sans text-[var(--color-pending-text)]">
            {totalUnidadesRecibidas} <span className="text-xs font-sans font-semibold">uds</span>
          </div>
          <div className="text-[11px] text-[var(--color-pending-text)] mt-0.5">
            Total histórico recibido
          </div>
        </div>

        {/* Card 4: Total Consumido */}
        <div className="p-3.5 bg-[var(--color-alert-bg)] rounded-2xl">
          <div className="flex items-center justify-between text-[var(--color-alert-text)] text-xs font-bold">
            <span>Dispensado en Turnos</span>
            <ArrowUpRight className="w-4 h-4 text-[var(--color-alert-text)]" />
          </div>
          <div className="mt-1 text-2xl font-bold font-sans text-[var(--color-alert-text)]">
            {totalUnidadesConsumidas} <span className="text-xs font-sans font-semibold">uds</span>
          </div>
          <div className="text-[11px] text-[var(--color-alert-text)] mt-0.5">
            Consumo en atención diaria
          </div>
        </div>
      </div>

      {/* Subpestañas: Existencias vs Kardex */}
      <div className="flex items-center justify-between border-b border-[var(--color-border)] gap-2 flex-wrap">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSubTab('EXISTENCIAS')}
            className={`py-2.5 px-3 text-xs font-bold flex items-center gap-1.5 border-b-2 transition-colors cursor-pointer ${
              subTab === 'EXISTENCIAS'
                ? 'border-[var(--color-text-main)] text-[var(--color-text-main)]'
                : 'border-transparent text-[var(--color-text-sec)] hover:text-[var(--color-text-main)]'
            }`}
          >
            <span>Existencias y Saldos de Insumos</span>
            <span className="text-[11px] font-sans px-2 py-0.5 rounded-lg bg-[var(--color-surface-subtle)] text-[var(--color-text-sec)] font-bold">
              {insumosResidente.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setSubTab('KARDEX')}
            className={`py-2.5 px-3 text-xs font-bold flex items-center gap-1.5 border-b-2 transition-colors cursor-pointer ${
              subTab === 'KARDEX'
                ? 'border-[var(--color-text-main)] text-[var(--color-text-main)]'
                : 'border-transparent text-[var(--color-text-sec)] hover:text-[var(--color-text-main)]'
            }`}
          >
            <span>Kardex & Movimientos Históricos</span>
            <span className="text-[11px] font-sans px-2 py-0.5 rounded-lg bg-[var(--color-surface-subtle)] text-[var(--color-text-sec)] font-bold">
              {movimientosResidente.length}
            </span>
          </button>
        </div>
      </div>

      {/* VISTA 1: EXISTENCIAS Y SALDOS */}
      {subTab === 'EXISTENCIAS' && (
        <div className="space-y-4">
          {insumosResidente.length === 0 ? (
            <div className="p-8 text-center bg-[var(--color-page-bg)] rounded-2xl border border-[var(--color-border)] space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-[var(--color-success-bg)] text-[var(--color-success-text)] mx-auto flex items-center justify-center">
                <Boxes className="w-6 h-6" />
              </div>
              <h5 className="font-serif font-bold text-base text-[var(--color-text-main)]">
                Sin Insumos en Custodia para este Residente
              </h5>
              <p className="text-xs text-[var(--color-text-sec)] max-w-md mx-auto leading-relaxed">
                Cuando los familiares entreguen pañales, suplementos nutricionales o insumos personales, puedes registrarlos aquí con su factor de empaque y conversión automática a unidades.
              </p>
              <button
                type="button"
                onClick={() => setMostrarModalAporte(true)}
                className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2 bg-[var(--color-primary-dark)] hover:bg-[var(--color-primary)] text-white font-bold text-xs rounded-xl transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Registrar Primer Aporte de Familiar</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {insumosResidente.map((ins) => {
                const porcentajeRestante =
                  ins.totalEntradas > 0
                    ? Math.round((ins.saldoDisponible / ins.totalEntradas) * 100)
                    : 0;

                const esAgotado = ins.saldoDisponible === 0;
                const esBajo = ins.saldoDisponible > 0 && ins.saldoDisponible <= 15;

                return (
                  <div
                    key={ins.idArticulo}
                    className="p-4 bg-white rounded-2xl border border-[var(--color-border)] shadow-2xs hover:border-[var(--color-primary-dark)]/40 transition-all space-y-3"
                  >
                    {/* Encabezado Insumo */}
                    <div className="flex items-start justify-between gap-2">
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span
                            className="text-[11px] font-bold px-2 py-0.5 rounded-lg bg-[var(--color-special-bg)] text-[var(--color-special-text)]"
                          >
                            {ins.categoria}
                          </span>
                          <span className="text-[11px] font-sans font-bold text-[var(--color-text-sec)]">
                            {ins.codigoArticulo}
                          </span>
                        </div>
                        <h5 className="font-bold text-sm text-[var(--color-primary-dark)] leading-snug">
                          {ins.nombreArticulo}
                        </h5>
                        <p className="text-[11px] text-[var(--color-text-sec)] flex items-center gap-1">
                          <Building2 className="w-3 h-3 text-[var(--color-primary)]" />
                          <span>Custodiado en: <strong>{ins.bodegaNombre}</strong></span>
                        </p>
                      </div>

                      {/* Badge Estado */}
                      <div>
                        {esAgotado ? (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[var(--color-alert-bg)] text-[var(--color-alert-text)] border border-[var(--color-alert-text)]/30">
                            Agotado
                          </span>
                        ) : esBajo ? (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[var(--color-pending-bg)] text-[var(--color-pending-text)] border border-[var(--color-pending-border)] flex items-center gap-1">
                            <AlertTriangle className="w-3 h-3" />
                            <span>Por Agotarse</span>
                          </span>
                        ) : (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[var(--color-success-bg)] text-[var(--color-success-text)] border border-[var(--color-success-text)]/30">
                            Óptimo
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Saldo y Empaques */}
                    <div className="p-3 bg-[var(--color-page-bg)] rounded-xl border border-[var(--color-border)] flex items-center justify-between">
                      <div>
                        <div className="text-[10px] uppercase font-bold text-[var(--color-text-sec)]">
                          Saldo Disponible
                        </div>
                        <div className="text-xl font-bold font-sans text-[var(--color-primary-dark)]">
                          {ins.saldoDisponible}{' '}
                          <span className="text-xs font-sans font-semibold text-[var(--color-text-sec)]">
                            {ins.unidadMedida}s
                          </span>
                        </div>
                      </div>

                      <div className="text-right">
                        <div className="text-[10px] uppercase font-bold text-[var(--color-text-sec)]">
                          Empaques Comerciales
                        </div>
                        <div className="text-xs font-bold text-[var(--color-success-text)] bg-[var(--color-success-bg)]/80 px-2 py-0.5 rounded-lg border border-[var(--color-success-text)]/30 inline-block font-sans">
                          {ins.empaquesEquivalentes}
                        </div>
                      </div>
                    </div>

                    {/* Barra de Nivel de Existencias */}
                    <div className="space-y-1">
                      <div className="flex justify-between text-[11px] text-[var(--color-text-sec)]">
                        <span>Nivel de existencias</span>
                        <span className="font-semibold">{porcentajeRestante}% disponible</span>
                      </div>
                      <div className="w-full bg-[#EAE7DC] h-2 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${
                            esAgotado
                              ? 'bg-[var(--color-alert-text)]'
                              : esBajo
                              ? 'bg-[var(--color-accent-strong)]'
                              : 'bg-[var(--color-success-text)]'
                          }`}
                          style={{ width: `${Math.min(100, Math.max(0, porcentajeRestante))}%` }}
                        />
                      </div>
                      <div className="flex justify-between text-[10px] text-[var(--color-text-sec)] font-sans">
                        <span>Recibido: {ins.totalEntradas} uds</span>
                        <span>Consumido: {ins.totalSalidas} uds</span>
                      </div>
                    </div>

                    {/* Última actividad */}
                    <div className="pt-2 border-t border-[var(--color-border)]/60 text-[11px] space-y-1 text-[var(--color-text-sec)]">
                      {ins.ultimaEntrada && (
                        <div className="flex items-center justify-between">
                          <span className="flex items-center gap-1">
                            <ArrowDownLeft className="w-3 h-3 text-[var(--color-success-text)]" />
                            <span>Último aporte:</span>
                          </span>
                          <span className="font-medium text-[var(--color-primary-dark)]">
                            {ins.ultimaEntrada.fecha.slice(0, 10)}
                            {ins.ultimaEntrada.empaques ? ` (${ins.ultimaEntrada.empaques})` : ''}
                          </span>
                        </div>
                      )}
                      {ins.ultimoConsumo && (
                        <div className="flex items-center justify-between">
                          <span className="flex items-center gap-1">
                            <ArrowUpRight className="w-3 h-3 text-[var(--color-alert-text)]" />
                            <span>Última dispensación:</span>
                          </span>
                          <span className="font-medium text-[var(--color-primary-dark)]">
                            {ins.ultimoConsumo.fecha.slice(0, 10)} ({ins.ultimoConsumo.cantidad} uds)
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Botón rápido */}
                    {ins.saldoDisponible > 0 && (
                      <div className="pt-1">
                        <button
                          type="button"
                          onClick={() => setMostrarModalDispensar(true)}
                          className="w-full py-1.5 px-3 bg-white hover:bg-[var(--color-surface-subtle)] text-[var(--color-primary-dark)] font-bold text-xs rounded-xl border border-[var(--color-border)] flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5 text-[var(--color-alert-text)]" />
                          <span>Dispensar este Insumo</span>
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* VISTA 2: KARDEX Y MOVIMIENTOS HISTÓRICOS */}
      {subTab === 'KARDEX' && (
        <div className="space-y-3">
          {/* Barra de Filtros */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-2 bg-[var(--color-page-bg)] p-2.5 rounded-2xl border border-[var(--color-border)]">
            <div className="flex items-center gap-1.5 w-full sm:w-auto">
              <span className="text-xs font-bold text-[var(--color-text-sec)] px-1 flex items-center gap-1">
                <Filter className="w-3 h-3" />
                <span>Tipo:</span>
              </span>
              <button
                type="button"
                onClick={() => setFiltroTipo('TODOS')}
                className={`px-2.5 py-1 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                  filtroTipo === 'TODOS'
                    ? 'bg-[var(--color-primary-dark)] text-white shadow-2xs'
                    : 'bg-white text-[var(--color-text-sec)] hover:bg-[#EAE7DC]'
                }`}
              >
                Todos ({movimientosResidente.length})
              </button>
              <button
                type="button"
                onClick={() => setFiltroTipo('ENTRADAS')}
                className={`px-2.5 py-1 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                  filtroTipo === 'ENTRADAS'
                    ? 'bg-[var(--color-success-text)] text-white shadow-2xs'
                    : 'bg-white text-[var(--color-text-sec)] hover:bg-[#EAE7DC]'
                }`}
              >
                Aportes Familiares
              </button>
              <button
                type="button"
                onClick={() => setFiltroTipo('SALIDAS')}
                className={`px-2.5 py-1 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                  filtroTipo === 'SALIDAS'
                    ? 'bg-[var(--color-alert-text)] text-white shadow-2xs'
                    : 'bg-white text-[var(--color-text-sec)] hover:bg-[#EAE7DC]'
                }`}
              >
                Dispensaciones
              </button>
            </div>

            <div className="relative w-full sm:w-64">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-text-sec)]" />
              <input
                type="text"
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                placeholder="Buscar por documento, insumo o notas..."
                className="w-full pl-8 pr-3 py-1.5 bg-white border border-[var(--color-border)] rounded-xl text-xs font-medium text-[var(--color-primary-dark)] outline-none"
              />
            </div>
          </div>

          {/* Tabla Kardex */}
          <div className="overflow-x-auto border border-[var(--color-border)] rounded-2xl bg-white shadow-2xs">
            <table className="w-full text-left text-xs">
              <thead className="bg-[var(--color-primary-dark)] text-white font-serif">
                <tr>
                  <th className="py-2.5 px-3">Fecha & Hora</th>
                  <th className="py-2.5 px-3">Documento</th>
                  <th className="py-2.5 px-3">Tipo Movimiento</th>
                  <th className="py-2.5 px-3">Insumo / Detalle</th>
                  <th className="py-2.5 px-3 text-center">Cantidad Total</th>
                  <th className="py-2.5 px-3">Bodega</th>
                  <th className="py-2.5 px-3">Registrado Por</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-border)]">
                {movimientosFiltrados.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-[var(--color-text-sec)]">
                      No se encontraron movimientos con los filtros aplicados.
                    </td>
                  </tr>
                ) : (
                  movimientosFiltrados.map((mov) => {
                    const esEntrada =
                      mov.tipoMovimiento.startsWith('ENTRADA') ||
                      mov.tipoMovimiento === 'AJUSTE_FISICO_POSITIVO';

                    return (
                      <tr key={mov.id} className="hover:bg-[var(--color-page-bg)] transition-colors">
                        <td className="py-3 px-3 text-[11px] text-[var(--color-text-sec)] whitespace-nowrap">
                          <div className="font-semibold text-[var(--color-primary-dark)]">
                            {mov.fechaMovimiento.slice(0, 10)}
                          </div>
                          <div className="text-[10px] text-[var(--color-text-sec)]">
                            {mov.fechaMovimiento.slice(11, 16)}
                          </div>
                        </td>

                        <td className="py-3 px-3 font-sans font-bold text-[11px] text-[var(--color-primary-dark)] whitespace-nowrap">
                          {mov.numeroDocumento}
                        </td>

                        <td className="py-3 px-3 whitespace-nowrap">
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-full inline-flex items-center gap-1 ${
                              esEntrada
                                ? 'bg-[var(--color-success-bg)] text-[var(--color-success-text)] border border-[var(--color-success-text)]/30'
                                : 'bg-[var(--color-alert-bg)] text-[var(--color-alert-text)] border border-[var(--color-alert-text)]/30'
                            }`}
                          >
                            {esEntrada ? (
                              <ArrowDownLeft className="w-3 h-3 text-[var(--color-success-text)]" />
                            ) : (
                              <ArrowUpRight className="w-3 h-3 text-[var(--color-alert-text)]" />
                            )}
                            {esEntrada ? 'Aporte Familiar' : 'Dispensación Turno'}
                          </span>
                        </td>

                        <td className="py-3 px-3">
                          {mov.detalles.map((det) => (
                            <div key={det.id} className="space-y-0.5">
                              <div className="font-bold text-[var(--color-primary-dark)]">
                                {det.nombreArticulo}
                              </div>
                              {det.cantidadEmpaques && det.unidadesPorEmpaque && (
                                <div className="text-[10px] font-sans font-semibold text-[var(--color-success-text)] bg-[var(--color-success-bg)] px-1.5 py-0.2 rounded inline-block border border-[var(--color-success-text)]/30">
                                  {det.cantidadEmpaques} {det.tipoEmpaque || 'paq'}(s) × {det.unidadesPorEmpaque} uds
                                </div>
                              )}
                            </div>
                          ))}
                          {mov.observaciones && (
                            <p className="text-[10px] text-[var(--color-text-sec)] mt-1 max-w-[280px] leading-tight">
                              {mov.observaciones}
                            </p>
                          )}
                        </td>

                        <td className="py-3 px-3 text-center font-sans font-bold whitespace-nowrap">
                          <span
                            className={`text-sm ${
                              esEntrada ? 'text-[var(--color-success-text)]' : 'text-[var(--color-alert-text)]'
                            }`}
                          >
                            {esEntrada ? `+${mov.totalArticulos}` : `-${mov.totalArticulos}`}
                          </span>
                          <span className="text-[10px] block font-sans font-normal text-[var(--color-text-sec)]">
                            unidades
                          </span>
                        </td>

                        <td className="py-3 px-3 text-[11px] text-[var(--color-text-sec)] whitespace-nowrap">
                          {bodegasSede.find((b) => b.id === mov.detalles[0]?.idBodega)?.nombreBodega || 'Bodega Principal'}
                        </td>

                        <td className="py-3 px-3 text-[11px] text-[var(--color-text-sec)]">
                          <div className="font-semibold text-[var(--color-primary-dark)]">
                            {mov.nombreUsuarioRegistra}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Submodales */}
      <ModalRecibirInsumoFamiliar
        isOpen={mostrarModalAporte}
        onClose={() => setMostrarModalAporte(false)}
        residente={resident}
        familiares={familiares}
        articulosCatalogo={articulosCatalogo}
        bodegasSede={bodegasSede}
        onSave={registrarMovimientoStock}
      />

      <ModalDispensarInsumoResidente
        isOpen={mostrarModalDispensar}
        onClose={() => setMostrarModalDispensar(false)}
        residente={resident}
        insumosDisponibles={insumosParaDispensar}
        bodegasSede={bodegasSede}
        onSave={registrarMovimientoStock}
      />

      <ImprimirConstanciaInventarioModal
        isOpen={mostrarModalConstancia}
        onClose={() => setMostrarModalConstancia(false)}
        residente={resident}
        activeSede={activeSede}
        insumos={insumosResidente}
        movimientos={movimientosResidente}
      />
    </div>
  );
};
