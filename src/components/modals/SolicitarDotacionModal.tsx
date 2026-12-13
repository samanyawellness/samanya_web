import React, { useState, useEffect } from 'react';
import { useAdmin } from '../../context/AdminContext';
import {
  X,
  Package,
  ClipboardList,
  Search,
  CheckCircle2,
  AlertCircle,
  Calendar,
  Layers,
  User,
  Info,
  Clock,
  Trash2,
  Plus,
  ShoppingBag,
  Check
} from 'lucide-react';
import { ResidentAvatar } from '../common/ResidentAvatar';
import { Residente, ElementoDotacionCatalogo, SolicitudDotacionPayload, ArticuloSolicitudDotacion } from '../../types';

export const SolicitarDotacionModal: React.FC = () => {
  const {
    isSolicitarDotacionOpen,
    setIsSolicitarDotacionOpen,
    solicitarDotacionResidentePreseleccionado,
    residentes,
    catalogoDotacion,
    registrarSolicitudDotacion,
    activeSede
  } = useAdmin();

  // Estados de selección de residente
  const [selectedResId, setSelectedResId] = useState<number | null>(null);
  const [origenArticulo, setOrigenArticulo] = useState<'catalogo' | 'personalizado'>('catalogo');
  const [busquedaCatalogo, setBusquedaCatalogo] = useState<string>('');
  const [categoriaSeleccionada, setCategoriaSeleccionada] = useState<string>('TODAS');

  // Lista de artículos a solicitar (múltiples artículos)
  const [articulosSolicitados, setArticulosSolicitados] = useState<ArticuloSolicitudDotacion[]>([]);

  // Campos para artículo personalizado adicional
  const [nombrePersonalizado, setNombrePersonalizado] = useState<string>('');
  const [categoriaPersonalizada, setCategoriaPersonalizada] = useState<string>('Lencería y Ropa de Cama');
  const [cantidadPersonalizada, setCantidadPersonalizada] = useState<number>(1);
  const [frecuenciaPersonalizada, setFrecuenciaPersonalizada] = useState<number | null>(12);
  const [especificacionesPersonalizadas, setEspecificacionesPersonalizadas] = useState<string>('');

  // Parámetros generales de la solicitud
  const [prioridad, setPrioridad] = useState<'Normal' | 'Alta' | 'Urgente'>('Normal');
  const [motivoSolicitud, setMotivoSolicitud] = useState<string>('Reposición por desgaste natural');
  const [fechaRequerida, setFechaRequerida] = useState<string>('');
  const [notasGenerales, setNotasGenerales] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [errorValidacion, setErrorValidacion] = useState<string | null>(null);

  // Inicializar residente seleccionado al abrir
  useEffect(() => {
    if (isSolicitarDotacionOpen) {
      if (solicitarDotacionResidentePreseleccionado) {
        setSelectedResId(solicitarDotacionResidentePreseleccionado.id);
      } else if (residentes.length > 0 && !selectedResId) {
        setSelectedResId(residentes[0].id);
      }
      // Fecha requerida por defecto (en 3 días)
      const d = new Date();
      d.setDate(d.getDate() + 3);
      setFechaRequerida(d.toISOString().split('T')[0]);
      setErrorValidacion(null);
    }
  }, [isSolicitarDotacionOpen, solicitarDotacionResidentePreseleccionado, residentes]);

  if (!isSolicitarDotacionOpen) return null;

  const residenteActual: Residente | undefined = residentes.find((r) => r.id === selectedResId);

  // Categorías disponibles en el catálogo
  const categoriasCatalogo = ['TODAS', ...Array.from(new Set(catalogoDotacion.map((c) => c.categoria)))];

  // Elementos del catálogo filtrados
  const catalogoFiltrado = catalogoDotacion.filter((item) => {
    if (item.estado === 'Inactivo') return false;
    if (categoriaSeleccionada !== 'TODAS' && item.categoria !== categoriaSeleccionada) return false;
    if (busquedaCatalogo.trim()) {
      const q = busquedaCatalogo.toLowerCase().trim();
      return (
        item.nombreElemento.toLowerCase().includes(q) ||
        (item.descripcion && item.descripcion.toLowerCase().includes(q))
      );
    }
    return true;
  });

  // Alternar selección de un artículo del catálogo (agregar o remover)
  const handleToggleArticuloCatalogo = (item: ElementoDotacionCatalogo) => {
    const existe = articulosSolicitados.find((a) => a.idElementoCatalogo === item.id);
    if (existe) {
      setArticulosSolicitados(articulosSolicitados.filter((a) => a.idElementoCatalogo !== item.id));
    } else {
      const nuevo: ArticuloSolicitudDotacion = {
        idElementoCatalogo: item.id,
        nombreElemento: item.nombreElemento,
        categoria: item.categoria,
        cantidad: item.cantidadDefecto || 1,
        frecuenciaCambioMeses: item.frecuenciaCambioMeses ?? 12,
        especificaciones: '',
        notas: ''
      };
      setArticulosSolicitados([...articulosSolicitados, nuevo]);
    }
    setErrorValidacion(null);
  };

  // Modificar cantidad de un artículo de la lista
  const handleCambiarCantidad = (index: number, nuevaCantidad: number) => {
    if (nuevaCantidad <= 0) {
      handleEliminarArticulo(index);
      return;
    }
    setArticulosSolicitados(
      articulosSolicitados.map((a, i) => (i === index ? { ...a, cantidad: nuevaCantidad } : a))
    );
  };

  // Modificar especificaciones de un artículo de la lista
  const handleCambiarEspecificacion = (index: number, espec: string) => {
    setArticulosSolicitados(
      articulosSolicitados.map((a, i) => (i === index ? { ...a, especificaciones: espec } : a))
    );
  };

  // Eliminar artículo de la lista
  const handleEliminarArticulo = (index: number) => {
    setArticulosSolicitados(articulosSolicitados.filter((_, i) => i !== index));
  };

  // Agregar artículo personalizado a la lista
  const handleAgregarPersonalizado = () => {
    if (!nombrePersonalizado.trim()) {
      setErrorValidacion('Por favor ingrese el nombre del artículo personalizado.');
      return;
    }

    const nuevo: ArticuloSolicitudDotacion = {
      idElementoCatalogo: null,
      nombreElemento: nombrePersonalizado.trim(),
      categoria: categoriaPersonalizada,
      cantidad: Math.max(1, cantidadPersonalizada),
      frecuenciaCambioMeses: frecuenciaPersonalizada,
      especificaciones: especificacionesPersonalizadas.trim() || undefined,
      notas: ''
    };

    setArticulosSolicitados([...articulosSolicitados, nuevo]);
    setNombrePersonalizado('');
    setEspecificacionesPersonalizadas('');
    setCantidadPersonalizada(1);
    setErrorValidacion(null);
  };

  // Enviar formulario multi-artículo
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorValidacion(null);

    if (!selectedResId) {
      setErrorValidacion('Por favor seleccione un residente destinatario.');
      return;
    }

    if (articulosSolicitados.length === 0) {
      setErrorValidacion('Debe seleccionar o agregar al menos un artículo para registrar la solicitud.');
      return;
    }

    setIsSubmitting(true);
    try {
      const payload: SolicitudDotacionPayload = {
        idResidente: selectedResId,
        prioridad,
        motivoSolicitud,
        fechaRequerida: fechaRequerida || undefined,
        notas: notasGenerales.trim() || undefined,
        articulos: articulosSolicitados
      };

      await registrarSolicitudDotacion(payload);
      handleClose();
    } catch (err: any) {
      setErrorValidacion(err?.message || 'Error al registrar la solicitud de dotación.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    setIsSolicitarDotacionOpen(false);
    setArticulosSolicitados([]);
    setNombrePersonalizado('');
    setEspecificacionesPersonalizadas('');
    setNotasGenerales('');
    setErrorValidacion(null);
  };

  const totalUnidades = articulosSolicitados.reduce((acc, it) => acc + (it.cantidad || 1), 0);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 modal-backdrop animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl max-w-4xl w-full border border-[var(--color-border)] shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header Modal Institucional */}
        <div className="px-5 py-4 bg-[var(--color-card-bg)] text-[var(--color-text-main)] border-b border-[var(--color-border)] flex items-center justify-between shrink-0">
          <h3 className="font-serif text-base font-bold text-[var(--color-text-main)]">
            Solicitud de Dotación para Residente
          </h3>

          <button
            type="button"
            onClick={handleClose}
            className="w-11 h-11 rounded-full hover:bg-[var(--color-page-bg)] text-[var(--color-text-sec)] flex items-center justify-center transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Contenido scrolleable */}
        <form onSubmit={handleSubmit} className="overflow-y-auto flex-1 p-5 sm:p-6 space-y-6">
          {/* Alerta de Error de Validación */}
          {errorValidacion && (
            <div className="p-3.5 bg-[var(--color-alert-bg)] border border-[var(--color-alert-text)]/30 rounded-2xl flex items-center gap-2.5 text-[var(--color-alert-text)] text-xs font-semibold animate-in fade-in duration-150">
              <AlertCircle className="w-4 h-4 shrink-0 text-[var(--color-alert-text)]" />
              <span>{errorValidacion}</span>
            </div>
          )}

          {/* 1. SELECCIÓN DE RESIDENTE DESTINATARIO */}
          <div className="space-y-2.5">
            <label className="text-xs font-bold text-[var(--color-text-main)] font-sans block">
              1. Residente Destinatario de la Dotación *
            </label>

            {residenteActual ? (
              <div className="p-3.5 bg-[var(--color-page-bg)] rounded-2xl border border-[var(--color-border)] flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <ResidentAvatar
                    fotoUrl={residenteActual.fotoUrl}
                    nombres={residenteActual.nombres}
                    apellidos={residenteActual.apellidos}
                    nombreCompleto={residenteActual.nombreCompleto}
                    sizeClass="w-11 h-11"
                    roundedClass="rounded-xl"
                    textClass="text-base"
                    className="border border-[var(--color-accent)]"
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-serif font-bold text-sm text-[var(--color-text-main)] truncate">
                        {residenteActual.nombreCompleto}
                      </span>
                      <span className="text-[10px] font-sans px-2 py-0.5 rounded-md bg-white text-[var(--color-primary-dark)] font-bold border border-[var(--color-border)]">
                        {residenteActual.codigoExpediente}
                      </span>
                    </div>
                    <p className="text-[11px] text-[var(--color-text-sec)] truncate">
                      {residenteActual.tipoIdentificacion} {residenteActual.identificacion} • Movilidad: {residenteActual.nivelMovilidad || 'Estándar'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <select
                    value={selectedResId || ''}
                    onChange={(e) => setSelectedResId(Number(e.target.value))}
                    className="text-xs font-semibold px-2.5 py-1.5 bg-white border border-[var(--color-border)] rounded-xl text-[var(--color-primary-dark)] hover:border-[var(--color-primary-dark)] focus:outline-none cursor-pointer"
                  >
                    {residentes.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.nombreCompleto} (Hab. {r.habitacion})
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            ) : (
              <div className="p-3 bg-[var(--color-pending-bg)] border border-[var(--color-pending-border)] rounded-xl text-xs text-[var(--color-pending-text)]">
                No hay residentes registrados actualmente.
              </div>
            )}
          </div>

          {/* 2. SELECCIÓN DE ARTÍCULOS (CATÁLOGO O LIBRE) */}
          <div className="space-y-3 pt-2 border-t border-[var(--color-border)]/60">
            <div className="flex items-center justify-between gap-2">
              <label className="text-xs font-bold text-[var(--color-text-main)] font-sans block">
                2. Artículos de Dotación a Solicitar (Seleccione uno o más) *
              </label>

              {/* Selector de modo: Catálogo o Personalizado */}
              <div className="flex items-center bg-[var(--color-surface-subtle)] p-0.5 rounded-xl border border-[var(--color-border)]">
                <button
                  type="button"
                  onClick={() => setOrigenArticulo('catalogo')}
                  className={`px-3 py-1 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                    origenArticulo === 'catalogo'
                      ? 'bg-white text-[var(--color-primary-dark)] shadow-2xs'
                      : 'text-[var(--color-text-sec)] hover:text-[var(--color-primary-dark)]'
                  }`}
                >
                  Desde Catálogo
                </button>
                <button
                  type="button"
                  onClick={() => setOrigenArticulo('personalizado')}
                  className={`px-3 py-1 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                    origenArticulo === 'personalizado'
                      ? 'bg-white text-[var(--color-primary-dark)] shadow-2xs'
                      : 'text-[var(--color-text-sec)] hover:text-[var(--color-primary-dark)]'
                  }`}
                >
                  Artículo Libre / Personalizado
                </button>
              </div>
            </div>

            {/* Catálogo de Artículos con Selección Múltiple */}
            {origenArticulo === 'catalogo' ? (
              <div className="p-3.5 bg-[var(--color-page-bg)] rounded-2xl border border-[var(--color-border)] space-y-3">
                <div className="flex flex-col sm:flex-row gap-2">
                  <div className="relative flex-1">
                    <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-[var(--color-text-sec)]" />
                    <input
                      type="text"
                      placeholder="Buscar en catálogo (sábanas, toallas, cobijas, pañales, menaje...)"
                      value={busquedaCatalogo}
                      onChange={(e) => setBusquedaCatalogo(e.target.value)}
                      className="w-full pl-8 pr-3 py-1.5 bg-white border border-[var(--color-border)] rounded-xl text-xs text-[var(--color-text-main)] placeholder-[#9C9889] focus:outline-none focus:border-[var(--color-primary-dark)]"
                    />
                  </div>
                  <select
                    value={categoriaSeleccionada}
                    onChange={(e) => setCategoriaSeleccionada(e.target.value)}
                    className="px-2.5 py-1.5 bg-white border border-[var(--color-border)] rounded-xl text-xs font-semibold text-[var(--color-primary-dark)] focus:outline-none"
                  >
                    {categoriasCatalogo.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Grid interactivo con toggle múltiple */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-56 overflow-y-auto pr-1">
                  {catalogoFiltrado.map((item) => {
                    const articuloSeleccionado = articulosSolicitados.find((a) => a.idElementoCatalogo === item.id);
                    const isSelected = !!articuloSeleccionado;

                    return (
                      <div
                        key={item.id}
                        onClick={() => handleToggleArticuloCatalogo(item)}
                        className={`p-3 rounded-2xl border text-left cursor-pointer transition-all flex items-center justify-between gap-2.5 select-none ${
                          isSelected
                            ? 'bg-[var(--color-primary-dark)] text-white border-[var(--color-primary-dark)] shadow-sm'
                            : 'bg-white hover:bg-[var(--color-surface-subtle)] border-[var(--color-border)] text-[var(--color-primary-dark)]'
                        }`}
                      >
                        <div className="min-w-0 flex-1">
                          <div className="font-bold text-xs truncate flex items-center gap-1.5">
                            <span>{item.nombreElemento}</span>
                          </div>
                          <span
                            className={`text-[10px] font-semibold block mt-0.5 ${
                              isSelected ? 'text-[var(--color-accent)]' : 'text-[var(--color-text-sec)]'
                            }`}
                          >
                            {item.categoria} {item.frecuenciaCambioMeses ? `• Recambio: ${item.frecuenciaCambioMeses}m` : ''}
                          </span>
                        </div>

                        {isSelected ? (
                          <div className="flex items-center gap-1.5 shrink-0">
                            <span className="text-[10px] font-sans font-bold px-2 py-0.5 rounded-md bg-[var(--color-primary)] text-white border border-transparent">
                              Cant: {articuloSeleccionado.cantidad}
                            </span>
                            <div className="w-6 h-6 rounded-full bg-[var(--color-accent)] text-[var(--color-primary-dark)] flex items-center justify-center font-bold">
                              <Check className="w-3.5 h-3.5 stroke-[3]" />
                            </div>
                          </div>
                        ) : (
                          <div className="w-6 h-6 rounded-full border-2 border-[var(--color-border)] text-[var(--color-text-sec)] flex items-center justify-center shrink-0">
                            <Plus className="w-3.5 h-3.5" />
                          </div>
                        )}
                      </div>
                    );
                  })}
                  {catalogoFiltrado.length === 0 && (
                    <div className="col-span-full py-4 text-center text-xs text-[var(--color-text-sec)]">
                      No se encontraron artículos con ese criterio. Puede ingresar uno personalizado arriba.
                    </div>
                  )}
                </div>
              </div>
            ) : (
              /* Agregar Artículo Libre / Personalizado */
              <div className="p-4 bg-[var(--color-page-bg)] rounded-2xl border border-[var(--color-border)] space-y-3">
                <span className="text-xs font-bold text-[var(--color-text-main)] font-sans block">
                  Registrar Artículo Personalizado a la Solicitud
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                  <div className="sm:col-span-2">
                    <label className="block text-[11px] font-bold text-[var(--color-text-sec)] mb-1">
                      Nombre del Artículo *
                    </label>
                    <input
                      type="text"
                      placeholder="Ej. Cojín antiescaras especial, Pijama abrigada, Bastón 4 apoyos"
                      value={nombrePersonalizado}
                      onChange={(e) => setNombrePersonalizado(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-[var(--color-border)] rounded-xl text-xs text-[var(--color-text-main)] font-semibold focus:outline-none focus:border-[var(--color-primary-dark)]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-[var(--color-text-sec)] mb-1">
                      Categoría
                    </label>
                    <select
                      value={categoriaPersonalizada}
                      onChange={(e) => setCategoriaPersonalizada(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-[var(--color-border)] rounded-xl text-xs text-[var(--color-text-main)] focus:outline-none"
                    >
                      <option value="Lencería y Ropa de Cama">Lencería y Ropa de Cama</option>
                      <option value="Aseo y Cuidado Personal">Aseo y Cuidado Personal</option>
                      <option value="Menaje y Alimentación">Menaje y Alimentación</option>
                      <option value="Ayudas Técnicas y Movilidad">Ayudas Técnicas</option>
                      <option value="Prendas de Vestir y Calzado">Prendas de Vestir</option>
                      <option value="Insumos Clínicos y Curación">Insumos Clínicos</option>
                      <option value="Dotación General">Dotación General</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-[var(--color-text-sec)] mb-1">
                      Cantidad
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={100}
                      value={cantidadPersonalizada}
                      onChange={(e) => setCantidadPersonalizada(Math.max(1, parseInt(e.target.value) || 1))}
                      className="w-full px-3 py-2 bg-white border border-[var(--color-border)] rounded-xl text-xs text-[var(--color-text-main)] font-bold focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="sm:col-span-2">
                    <label className="block text-[11px] font-bold text-[var(--color-text-sec)] mb-1">
                      Especificaciones / Talla / Características
                    </label>
                    <input
                      type="text"
                      placeholder="Ej. Talla L, Algodón hipoalergénico, Cama sencilla 1.00m"
                      value={especificacionesPersonalizadas}
                      onChange={(e) => setEspecificacionesPersonalizadas(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-[var(--color-border)] rounded-xl text-xs text-[var(--color-text-main)] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-[var(--color-text-sec)] mb-1">
                      Ciclo de Reposición
                    </label>
                    <select
                      value={frecuenciaPersonalizada ?? ''}
                      onChange={(e) => {
                        const val = e.target.value === '' ? null : parseInt(e.target.value);
                        setFrecuenciaPersonalizada(val);
                      }}
                      className="w-full px-3 py-2 bg-white border border-[var(--color-border)] rounded-xl text-xs text-[var(--color-text-main)] focus:outline-none"
                    >
                      <option value="">Entrega única</option>
                      <option value="3">Cada 3 meses</option>
                      <option value="6">Cada 6 meses</option>
                      <option value="12">Cada 12 meses (1 año)</option>
                      <option value="24">Cada 24 meses (2 años)</option>
                    </select>
                  </div>
                </div>

                <div className="flex justify-end pt-1">
                  <button
                    type="button"
                    onClick={handleAgregarPersonalizado}
                    className="flex items-center gap-1.5 px-4 py-2 bg-[var(--color-primary-dark)] hover:bg-[var(--color-primary-dark)] text-white text-xs font-bold rounded-xl transition-all cursor-pointer shadow-xs"
                  >
                    <Plus className="w-3.5 h-3.5 text-[var(--color-accent)]" />
                    <span>Agregar a la Solicitud</span>
                  </button>
                </div>
              </div>
            )}

            {/* BANDEJA / LISTADO DE ARTÍCULOS SELECCIONADOS */}
            <div className="space-y-2 pt-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <ShoppingBag className="w-4 h-4 text-[var(--color-accent)]" />
                  <span className="text-xs font-bold text-[var(--color-text-main)] font-sans">
                    Artículos en la Solicitud ({articulosSolicitados.length} artículos • {totalUnidades} unidades)
                  </span>
                </div>
                {articulosSolicitados.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setArticulosSolicitados([])}
                    className="text-[11px] font-bold text-[var(--color-alert-text)] hover:text-[var(--color-alert-text)] hover:underline cursor-pointer"
                  >
                    Limpiar selección
                  </button>
                )}
              </div>

              {articulosSolicitados.length > 0 ? (
                <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                  {articulosSolicitados.map((art, idx) => (
                    <div
                      key={idx}
                      className="p-3 bg-white rounded-2xl border border-[var(--color-border)] flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs hover:border-[var(--color-accent)] transition-all"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-bold text-xs text-[var(--color-text-main)]">
                            {art.nombreElemento}
                          </span>
                          <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[var(--color-accent)]/30 text-[#694819]">
                            {art.categoria}
                          </span>
                          {art.frecuenciaCambioMeses && (
                            <span className="text-[10px] font-sans px-2 py-0.5 rounded-md bg-[var(--color-page-bg)] text-[var(--color-text-sec)] border border-[var(--color-border)]">
                              Ciclo: {art.frecuenciaCambioMeses}m
                            </span>
                          )}
                        </div>

                        {/* Input opcional de especificaciones o talla por artículo */}
                        <div className="mt-1.5">
                          <input
                            type="text"
                            placeholder="Especificaciones o talla para este artículo (opcional)"
                            value={art.especificaciones || ''}
                            onChange={(e) => handleCambiarEspecificacion(idx, e.target.value)}
                            className="w-full px-2.5 py-1 bg-[var(--color-page-bg)] border border-[var(--color-border)] rounded-lg text-[11px] text-[var(--color-text-main)] focus:bg-white focus:outline-none focus:border-[var(--color-primary-dark)]"
                          />
                        </div>
                      </div>

                      {/* Controles de cantidad y botón eliminar */}
                      <div className="flex items-center gap-2.5 shrink-0 self-end sm:self-center">
                        <div className="flex items-center border border-[var(--color-border)] rounded-xl overflow-hidden bg-white">
                          <button
                            type="button"
                            onClick={() => handleCambiarCantidad(idx, art.cantidad - 1)}
                            className="w-7 h-7 bg-[var(--color-page-bg)] hover:bg-[#EAE6DD] text-[var(--color-primary-dark)] font-bold text-xs flex items-center justify-center cursor-pointer"
                          >
                            -
                          </button>
                          <span className="w-9 text-center text-xs font-bold text-[var(--color-primary-dark)]">
                            {art.cantidad}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleCambiarCantidad(idx, art.cantidad + 1)}
                            className="w-7 h-7 bg-[var(--color-page-bg)] hover:bg-[#EAE6DD] text-[var(--color-primary-dark)] font-bold text-xs flex items-center justify-center cursor-pointer"
                          >
                            +
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleEliminarArticulo(idx)}
                          className="w-7 h-7 rounded-xl bg-[var(--color-alert-bg)] hover:bg-[var(--color-alert-bg)] text-[var(--color-alert-text)] flex items-center justify-center transition-colors cursor-pointer"
                          title="Quitar artículo de la solicitud"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-4 bg-[var(--color-pending-bg)] rounded-2xl border border-dashed border-[var(--color-accent)] text-center text-xs text-[var(--color-pending-text)]">
                  No has agregado artículos a la solicitud. Haz clic en las tarjetas del catálogo arriba o usa la pestaña de artículo personalizado.
                </div>
              )}
            </div>
          </div>

          {/* 3. PARÁMETROS GENERALES DE LA SOLICITUD */}
          <div className="space-y-4 pt-2 border-t border-[var(--color-border)]/60">
            <label className="text-xs font-bold text-[var(--color-text-main)] font-sans flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-[var(--color-accent)]" />
              <span>3. Parámetros Generales de la Solicitud</span>
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {/* Nivel de Prioridad */}
              <div>
                <label className="block text-[11px] font-bold text-[var(--color-text-sec)] mb-1">
                  Prioridad de Solicitud *
                </label>
                <div className="grid grid-cols-3 gap-1">
                  <button
                    type="button"
                    onClick={() => setPrioridad('Normal')}
                    className={`py-2 px-1 text-[11px] font-bold rounded-xl border text-center transition-all cursor-pointer ${
                      prioridad === 'Normal'
                        ? 'bg-[var(--color-success-bg)] text-[var(--color-success-text)] border-[var(--color-success-text)]/30 font-bold shadow-2xs'
                        : 'bg-white text-[var(--color-text-sec)] border-[var(--color-border)] hover:bg-[var(--color-page-bg)]'
                    }`}
                  >
                    Normal
                  </button>
                  <button
                    type="button"
                    onClick={() => setPrioridad('Alta')}
                    className={`py-2 px-1 text-[11px] font-bold rounded-xl border text-center transition-all cursor-pointer ${
                      prioridad === 'Alta'
                        ? 'bg-[var(--color-pending-bg)] text-[var(--color-pending-text)] border-[var(--color-pending-border)] font-bold shadow-2xs'
                        : 'bg-white text-[var(--color-text-sec)] border-[var(--color-border)] hover:bg-[var(--color-page-bg)]'
                    }`}
                  >
                    Alta
                  </button>
                  <button
                    type="button"
                    onClick={() => setPrioridad('Urgente')}
                    className={`py-2 px-1 text-[11px] font-bold rounded-xl border text-center transition-all cursor-pointer ${
                      prioridad === 'Urgente'
                        ? 'bg-[var(--color-alert-bg)] text-[var(--color-alert-text)] border-[var(--color-alert-text)]/30 font-bold shadow-2xs'
                        : 'bg-white text-[var(--color-text-sec)] border-[var(--color-border)] hover:bg-[var(--color-page-bg)]'
                    }`}
                  >
                    Urgente
                  </button>
                </div>
              </div>

              {/* Motivo de la Solicitud */}
              <div>
                <label className="block text-[11px] font-bold text-[var(--color-text-sec)] mb-1">
                  Motivo de la Solicitud *
                </label>
                <select
                  value={motivoSolicitud}
                  onChange={(e) => setMotivoSolicitud(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-[var(--color-border)] rounded-xl text-xs text-[var(--color-text-main)] font-semibold focus:outline-none focus:border-[var(--color-primary-dark)]"
                >
                  <option value="Nuevo ingreso al centro">Nuevo ingreso al centro</option>
                  <option value="Reposición por desgaste natural">Reposición por desgaste natural</option>
                  <option value="Deterioro imprevisto o rotura">Deterioro imprevisto o rotura</option>
                  <option value="Prescripción o indicación médica">Prescripción médica / fisioterapia</option>
                  <option value="Solicitud del acudiente / familiar">Solicitud del familiar / acudiente</option>
                  <option value="Cambio de estación o clima">Cambio de clima / temporada</option>
                  <option value="Otro requerimiento">Otro requerimiento operativo</option>
                </select>
              </div>

              {/* Fecha Requerida / Estimada */}
              <div>
                <label className="block text-[11px] font-bold text-[var(--color-text-sec)] mb-1">
                  Fecha Estimada / Requerida
                </label>
                <div className="relative">
                  <Calendar className="w-3.5 h-3.5 absolute left-3 top-2.5 text-[var(--color-text-sec)]" />
                  <input
                    type="date"
                    value={fechaRequerida}
                    onChange={(e) => setFechaRequerida(e.target.value)}
                    className="w-full pl-8 pr-3 py-1.5 bg-white border border-[var(--color-border)] rounded-xl text-xs text-[var(--color-text-main)] font-semibold focus:outline-none focus:border-[var(--color-primary-dark)]"
                  />
                </div>
              </div>
            </div>

            {/* Observaciones generales para almacén */}
            <div>
              <label className="block text-[11px] font-bold text-[var(--color-text-sec)] mb-1">
                Observaciones Generales para Almacén / Compras
              </label>
              <input
                type="text"
                placeholder="Observaciones generales para compras o personal de almacén/enfermería"
                value={notasGenerales}
                onChange={(e) => setNotasGenerales(e.target.value)}
                className="w-full px-3 py-2 bg-white border border-[var(--color-border)] rounded-xl text-xs text-[var(--color-text-main)] focus:outline-none focus:border-[var(--color-primary-dark)]"
              />
            </div>
          </div>

          {/* Resumen Informativo */}
          <div className="p-3.5 bg-[var(--color-pending-bg)] rounded-2xl border border-[var(--color-accent)]/40 flex items-start gap-3">
            <Info className="w-4 h-4 text-[var(--color-pending-text)] shrink-0 mt-0.5" />
            <div className="text-xs text-[#694819] leading-relaxed">
              <p className="font-bold text-[var(--color-pending-text)]">
                Flujo Operativo de Solicitud Multi-Artículo:
              </p>
              <p className="mt-0.5 text-[11px]">
                Se crearán <strong>{articulosSolicitados.length} registro(s)</strong> de dotación con estado <strong>SOLICITADO</strong> en una única transacción controlada. Cada artículo mantendrá su propia cantidad, especificación y ciclo de recambio independiente en el expediente del residente.
              </p>
            </div>
          </div>

          {/* Botones de Acción */}
          <div className="pt-3 border-t border-[var(--color-border)] flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={handleClose}
              className="px-4 py-2.5 text-xs text-[var(--color-text-sec)] font-bold hover:bg-[var(--color-surface-subtle)] rounded-xl transition-colors cursor-pointer"
            >
              Cancelar
            </button>

            <button
              type="submit"
              disabled={isSubmitting || !selectedResId || articulosSolicitados.length === 0}
              className="min-h-[44px] flex items-center justify-center px-6 py-2 bg-[var(--color-primary-dark)] hover:bg-[var(--color-primary)] text-white font-bold rounded-xl text-xs transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <span>
                {isSubmitting
                  ? 'Registrando...'
                  : `Registrar Solicitud (${articulosSolicitados.length} artículo${articulosSolicitados.length === 1 ? '' : 's'})`}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
