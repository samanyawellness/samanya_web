import React, { useState, useEffect } from 'react';
import { useAdmin } from '../../context/AdminContext';
import { useOperacion } from '../../context/OperacionContext';
import {
  Building2,
  ChevronDown,
  Search,
  Plus,
  UserPlus,
  HeartHandshake,
  UserCheck,
  CalendarPlus,
  Bell,
  CheckCircle2,
  Edit3,
  X,
  Users,
  ArrowRight,
  RefreshCw,
  Database,
  LogOut,
  UserCog,
  ShieldAlert,
  ClipboardList,
  FileSignature
} from 'lucide-react';
import { resolverAvatarUrl, DEFAULT_AVATAR, obtenerIniciales } from '../../utils/avatarUtils';
import { ResidentAvatar } from '../common/ResidentAvatar';

export const AdminHeader: React.FC = () => {
  const {
    sedes,
    activeSedeId,
    activeSede,
    setActiveSedeId,
    searchQuery,
    setSearchQuery,
    setIsRegisterResidentOpen,
    setIsRegisterFamilyOpen,
    setIsRegisterWorkerOpen,
    setIsProgramarTurnosOpen,
    setIsEditSedeOpen,
    metrics,
    residentes,
    trabajadores,
    familiares,
    setActiveTab,
    setSelectedResidente,
    setIsResidenteDetailOpen,
    isSyncingGlobal,
    isOracleLive,
    sincronizarTodoConOracle,
    limpiarCacheYReconectarOracle,
    currentUser,
    logout,
    showConfirm,
    setIsUserProfileOpen,
    setIsRegisterIncidentOpen
  } = useAdmin();
  const { abrirTarea, abrirConsentimiento } = useOperacion();

  const [isSedeDropdownOpen, setIsSedeDropdownOpen] = useState(false);
  const [isQuickActionOpen, setIsQuickActionOpen] = useState(false);
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [avatarError, setAvatarError] = useState(false);

  useEffect(() => {
    setAvatarError(false);
  }, [currentUser?.avatarUrl]);

  const query = searchQuery.trim().toLowerCase();

  const matchedResidentes = query
    ? residentes
        .filter(
          (r) =>
            r.idCentro === activeSedeId &&
            (r.nombreCompleto.toLowerCase().includes(query) ||
              r.identificacion.toLowerCase().includes(query) ||
              r.habitacion.toLowerCase().includes(query) ||
              r.codigoExpediente.toLowerCase().includes(query))
        )
        .slice(0, 4)
    : [];

  const matchedTrabajadores = query
    ? trabajadores
        .filter(
          (t) =>
            t.nombreCompleto.toLowerCase().includes(query) ||
            t.identificacion.toLowerCase().includes(query) ||
            t.cargo.toLowerCase().includes(query) ||
            t.area.toLowerCase().includes(query)
        )
        .slice(0, 3)
    : [];

  const matchedFamiliares = query
    ? familiares
        .filter(
          (f) =>
            f.nombreCompleto.toLowerCase().includes(query) ||
            f.identificacion.toLowerCase().includes(query) ||
            f.telefonoPrincipal.toLowerCase().includes(query)
        )
        .slice(0, 3)
    : [];

  const totalResultsCount =
    matchedResidentes.length + matchedTrabajadores.length + matchedFamiliares.length;

  return (
    <header className="min-h-16 py-2 sm:py-0 flex-wrap sm:flex-nowrap bg-white border-b border-[var(--color-border)] px-3 sm:px-6 gap-3 flex items-center justify-between sticky top-0 z-30 shadow-2xs">
      {/* 1. Sede Selector */}
      <div className="relative">
        <button
          type="button"
          onClick={() => setIsSedeDropdownOpen(!isSedeDropdownOpen)}
          className="flex items-center gap-2.5 px-3.5 py-2 rounded-xl bg-[var(--color-page-bg)] hover:bg-[var(--color-surface-subtle)] text-[var(--color-primary-dark)] font-semibold text-sm transition-all border border-[var(--color-border)] cursor-pointer"
        >
          <Building2 className="w-4 h-4" />
          <span className="font-serif font-bold text-sm truncate max-w-[90px] sm:max-w-[150px] xl:max-w-[220px]">
            {activeSede.nombre}
          </span>
          <ChevronDown className="w-4 h-4" />
        </button>

        {isSedeDropdownOpen && (
          <div className="absolute left-0 mt-2 w-72 bg-white rounded-2xl shadow-xl border border-[var(--color-border)] py-2 z-40 animate-in fade-in zoom-in-95 duration-150">
            <div className="px-3 py-2 text-xs font-sans text-[var(--color-text-sec)] font-bold border-b border-[var(--color-border)]/60">
              Seleccionar Sede del Centro
            </div>
            {sedes.map((sede) => (
              <button
                key={sede.id}
                type="button"
                onClick={() => {
                  setActiveSedeId(sede.id);
                  setIsSedeDropdownOpen(false);
                }}
                className={`w-full text-left px-4 py-2.5 flex items-center justify-between hover:bg-[var(--color-page-bg)] transition-colors cursor-pointer ${
                  sede.id === activeSedeId ? 'bg-[var(--color-page-bg)] font-bold text-[var(--color-primary-dark)]' : 'text-[var(--color-text-main)]'
                }`}
              >
                <div>
                  <div className="text-sm font-semibold">{sede.nombre}</div>
                  <div className="text-xs font-normal text-[var(--color-text-sec)]">{sede.ciudad} • Cap: {sede.capacidadTotal}</div>
                </div>
                {sede.id === activeSedeId && (
                  <CheckCircle2 className="w-4 h-4" />
                )}
              </button>
            ))}

            <div className="p-2 border-t border-[var(--color-border)]/60 mt-1">
              <button
                type="button"
                onClick={() => {
                  setIsSedeDropdownOpen(false);
                  setIsEditSedeOpen(true);
                }}
                className="w-full px-3 py-2 text-xs font-bold text-[var(--color-pending-text)] hover:bg-[var(--color-pending-bg)] rounded-xl flex items-center justify-center gap-2 transition-colors cursor-pointer border border-[var(--color-border)]"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>Editar Sede y Capacidad de Camas</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* 2. Global Search Bar with Live Spotlight Dropdown */}
      <div className="flex-1 min-w-[180px] max-w-md hidden md:block relative">
        <div className="relative">
          <Search className="w-4 h-4 text-[var(--color-text-sec)] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Buscar por nombre, documento o habitación..."
            value={searchQuery}
            onFocus={() => setIsSearchFocused(true)}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setIsSearchFocused(true);
            }}
            className="w-full pl-10 pr-10 py-2 rounded-xl bg-[var(--color-page-bg)] border border-[var(--color-border)] text-sm text-[var(--color-text-main)] placeholder:text-[var(--color-text-sec)] focus:outline-none focus:border-[var(--color-primary)] focus:bg-white transition-all shadow-2xs"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setIsSearchFocused(false);
              }}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--color-text-sec)] hover:text-[var(--color-primary-dark)] p-1 rounded-full hover:bg-[var(--color-surface-subtle)] transition-colors cursor-pointer"
              title="Limpiar búsqueda"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Live Search Dropdown */}
        {isSearchFocused && query && (
          <>
            <div
              className="fixed inset-0 z-30"
              onClick={() => setIsSearchFocused(false)}
            />
            <div className="absolute left-0 right-0 mt-2 bg-white rounded-2xl shadow-2xl border border-[var(--color-border)] py-2 z-40 max-h-[75vh] overflow-y-auto animate-in fade-in zoom-in-95 duration-150">
              <div className="px-4 py-2 border-b border-[var(--color-border)]/60 flex items-center justify-between text-xs text-[var(--color-text-sec)]">
                <span className="font-sans font-bold ">Resultados en {activeSede.nombre}</span>
                <span className="font-semibold text-[var(--color-text-sec)]">{totalResultsCount} encontrados</span>
              </div>

              {totalResultsCount === 0 ? (
                <div className="p-5 text-center text-sm text-[var(--color-text-sec)]">
                  <p className="font-semibold text-[var(--color-text-main)]">Sin coincidencias</p>
                  <p className="text-xs mt-1 text-[var(--color-text-sec)]">
                    No se encontró ningún residente, colaborador o familiar con "{searchQuery}"
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-[var(--color-border)]/40">
                  {/* Categoría: Residentes */}
                  {matchedResidentes.length > 0 && (
                    <div className="py-1.5">
                      <div className="px-4 py-1 text-xs font-bold text-[var(--color-text-sec)] flex items-center gap-1.5">
                        <Users className="w-3 h-3" />
                        <span>Residentes ({matchedResidentes.length})</span>
                      </div>
                      {matchedResidentes.map((res) => (
                        <div
                          key={res.id}
                          onClick={() => {
                            setSelectedResidente(res);
                            setIsResidenteDetailOpen(true);
                            setIsSearchFocused(false);
                          }}
                          className="px-4 py-2 hover:bg-[var(--color-page-bg)] cursor-pointer flex items-center justify-between transition-colors"
                        >
                          <div className="flex items-center gap-2.5">
                            <ResidentAvatar
                              fotoUrl={res.fotoUrl}
                              nombres={res.nombres}
                              apellidos={res.apellidos}
                              nombreCompleto={res.nombreCompleto}
                              sizeClass="w-8 h-8"
                              roundedClass="rounded-full"
                              textClass="text-[11px]"
                            />
                            <div>
                              <div className="text-sm font-bold text-[var(--color-text-main)]">{res.nombreCompleto}</div>
                              <div className="text-xs text-[var(--color-text-sec)]">
                                Hab. {res.habitacion} • Cama {res.cama} • CC {res.identificacion}
                              </div>
                            </div>
                          </div>
                          <span className="text-xs font-bold text-[var(--color-success-text)] bg-[var(--color-success-bg)] px-2 py-0.5 rounded-md">
                            {res.estado}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Categoría: Talento Humano */}
                  {matchedTrabajadores.length > 0 && (
                    <div className="py-1.5">
                      <div className="px-4 py-1 text-xs font-bold text-[var(--color-primary)] flex items-center gap-1.5">
                        <UserCheck className="w-3 h-3" />
                        <span>Talento Humano ({matchedTrabajadores.length})</span>
                      </div>
                      {matchedTrabajadores.map((worker) => (
                        <div
                          key={worker.id}
                          onClick={() => {
                            setActiveTab('trabajadores');
                            setIsSearchFocused(false);
                          }}
                          className="px-4 py-2 hover:bg-[var(--color-page-bg)] cursor-pointer flex items-center justify-between transition-colors"
                        >
                          <div className="flex items-center gap-2.5">
                            <img
                              src={resolverAvatarUrl(worker.avatarUrl)}
                              alt={worker.nombreCompleto}
                              onError={(e) => {
                                e.currentTarget.onerror = null;
                                e.currentTarget.src = DEFAULT_AVATAR;
                              }}
                              className="w-8 h-8 rounded-full object-cover border border-[var(--color-border)]"
                            />
                            <div>
                              <div className="text-sm font-bold text-[var(--color-text-main)]">{worker.nombreCompleto}</div>
                              <div className="text-xs text-[var(--color-text-sec)]">
                                {worker.cargo} • <span className="text-[var(--color-primary)]">{worker.area}</span>
                              </div>
                            </div>
                          </div>
                          <span className="text-xs font-bold text-[var(--color-primary-dark)] bg-[var(--color-special-bg)] px-2 py-0.5 rounded-md">
                            {worker.estado}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Categoría: Familiares */}
                  {matchedFamiliares.length > 0 && (
                    <div className="py-1.5">
                      <div className="px-4 py-1 text-xs font-bold text-[var(--color-text-main)] flex items-center gap-1.5">
                        <HeartHandshake className="w-3 h-3" />
                        <span>Acudientes ({matchedFamiliares.length})</span>
                      </div>
                      {matchedFamiliares.map((fam) => (
                        <div
                          key={fam.id}
                          onClick={() => {
                            setActiveTab('familiares');
                            setIsSearchFocused(false);
                          }}
                          className="px-4 py-2 hover:bg-[var(--color-page-bg)] cursor-pointer flex items-center justify-between transition-colors"
                        >
                          <div>
                            <div className="text-sm font-bold text-[var(--color-text-main)]">{fam.nombreCompleto}</div>
                            <div className="text-xs text-[var(--color-text-sec)]">
                              Tel: {fam.telefonoPrincipal} • {fam.residentesAsociados?.[0]?.parentesco || 'Acudiente'}
                            </div>
                          </div>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </>
        )}
      </div>

      {/* 3. Action Buttons & Admin Profile */}
      <div className="flex items-center justify-between sm:justify-end w-full sm:w-auto gap-1.5 sm:gap-2.5 shrink-0">
        {/* Indicador y botón de Sincronización Oracle Cloud */}
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => sincronizarTodoConOracle(false)}
            disabled={isSyncingGlobal}
            title="Conectado al sistema. Clic para sincronizar en vivo."
            className={`min-w-[44px] min-h-[44px] justify-center flex items-center gap-1.5 px-2.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer shadow-2xs ${
              isSyncingGlobal
                ? 'bg-[var(--color-pending-bg)] text-[var(--color-pending-text)] border-[var(--color-border)]'
                : isOracleLive
                ? 'bg-[var(--color-success-bg)] text-[var(--color-success-text)] border-[var(--color-success-text)]/30 hover:bg-[var(--color-success-bg-hover)]'
                : 'bg-[var(--color-page-bg)] text-[var(--color-text-main)] border-[var(--color-border)] hover:bg-[var(--color-surface-subtle)]'
            }`}
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isSyncingGlobal ? 'animate-spin text-[var(--color-pending-text)]' : isOracleLive ? 'text-[var(--color-success-text)]' : 'text-[var(--color-text-sec)]'}`} />
            <span className="hidden xl:inline whitespace-nowrap">
              {isSyncingGlobal ? 'Sincronizando...' : isOracleLive ? 'En línea' : 'Sincronizar'}
            </span>
          </button>

          <button
            type="button"
            onClick={limpiarCacheYReconectarOracle}
            title="Borrar lo guardado en este equipo y cargar de nuevo"
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-[var(--color-text-sec)] hover:text-[var(--color-alert-text)] hover:bg-[var(--color-alert-bg)] border border-transparent hover:border-[var(--color-alert-text)]/30 transition-all cursor-pointer"
          >
            <Database className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Quick Action Button Dropdown */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setIsQuickActionOpen(!isQuickActionOpen)}
            className="flex items-center gap-2 px-3.5 py-2 bg-[var(--color-primary-dark)] hover:bg-[var(--color-primary-dark)] text-white rounded-xl text-sm font-semibold transition-all shadow-xs cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span className="hidden lg:inline whitespace-nowrap">Nuevo Registro</span>
            <ChevronDown className="w-3.5 h-3.5" />
          </button>

          {isQuickActionOpen && (
            <div className="fixed left-3 right-3 sm:absolute sm:left-auto sm:right-0 mt-2 sm:w-56 bg-white rounded-2xl shadow-xl border border-[var(--color-border)] py-2 z-40 animate-in fade-in zoom-in-95 duration-150">
              <button
                type="button"
                onClick={() => {
                  setIsQuickActionOpen(false);
                  setActiveTab('residentes');
                  setIsRegisterResidentOpen(true);
                }}
                className="w-full text-left px-4 py-2.5 text-sm hover:bg-[var(--color-page-bg)] flex items-center gap-2.5 text-[var(--color-primary-dark)] font-medium cursor-pointer"
              >
                <div className="w-7 h-7 rounded-lg bg-[var(--color-special-bg)] text-[var(--color-primary)] flex items-center justify-center">
                  <UserPlus className="w-4 h-4" />
                </div>
                <div className="font-semibold">Registrar Residente</div>
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsQuickActionOpen(false);
                  setActiveTab('familiares');
                  setIsRegisterFamilyOpen(true);
                }}
                className="w-full text-left px-4 py-2.5 text-sm hover:bg-[var(--color-page-bg)] flex items-center gap-2.5 text-[var(--color-primary-dark)] font-medium cursor-pointer"
              >
                <div className="w-7 h-7 rounded-lg bg-[var(--color-special-bg)] text-[var(--color-primary)] flex items-center justify-center">
                  <HeartHandshake className="w-4 h-4" />
                </div>
                <div className="font-semibold">Registrar Acudiente</div>
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsQuickActionOpen(false);
                  setActiveTab('trabajadores');
                  setIsRegisterWorkerOpen(true);
                }}
                className="w-full text-left px-4 py-2.5 text-sm hover:bg-[var(--color-page-bg)] flex items-center gap-2.5 text-[var(--color-primary-dark)] font-medium cursor-pointer"
              >
                <div className="w-7 h-7 rounded-lg bg-[var(--color-special-bg)] text-[var(--color-primary)] flex items-center justify-center">
                  <UserCheck className="w-4 h-4" />
                </div>
                <div className="font-semibold">Registrar Colaborador</div>
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsQuickActionOpen(false);
                  setActiveTab('turnos');
                  setIsProgramarTurnosOpen(true);
                }}
                className="w-full text-left px-4 py-2.5 text-sm hover:bg-[var(--color-page-bg)] flex items-center gap-2.5 text-[var(--color-primary-dark)] font-medium cursor-pointer"
              >
                <div className="w-7 h-7 rounded-lg bg-[var(--color-special-bg)] text-[var(--color-primary)] flex items-center justify-center">
                  <CalendarPlus className="w-4 h-4" />
                </div>
                <div className="font-semibold">Programar Turnos</div>
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsQuickActionOpen(false);
                  setActiveTab('incidentes');
                  setIsRegisterIncidentOpen(true);
                }}
                className="w-full text-left px-4 py-2.5 text-sm hover:bg-[var(--color-page-bg)] flex items-center gap-2.5 text-[var(--color-primary-dark)] font-medium cursor-pointer"
              >
                <div className="w-7 h-7 rounded-lg bg-[var(--color-special-bg)] text-[var(--color-primary)] flex items-center justify-center">
                  <ShieldAlert className="w-4 h-4" />
                </div>
                <div className="font-semibold">Reportar Incidente</div>
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsQuickActionOpen(false);
                  setActiveTab('tareas');
                  abrirTarea();
                }}
                className="w-full text-left px-4 py-2.5 text-sm hover:bg-[var(--color-page-bg)] flex items-center gap-2.5 text-[var(--color-primary-dark)] font-medium cursor-pointer"
              >
                <div className="w-7 h-7 rounded-lg bg-[var(--color-special-bg)] text-[var(--color-primary)] flex items-center justify-center">
                  <ClipboardList className="w-4 h-4" />
                </div>
                <div className="font-semibold">Nueva Tarea</div>
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsQuickActionOpen(false);
                  setActiveTab('consentimientos');
                  abrirConsentimiento();
                }}
                className="w-full text-left px-4 py-2.5 text-sm hover:bg-[var(--color-page-bg)] flex items-center gap-2.5 text-[var(--color-primary-dark)] font-medium cursor-pointer"
              >
                <div className="w-7 h-7 rounded-lg bg-[var(--color-special-bg)] text-[var(--color-primary)] flex items-center justify-center">
                  <FileSignature className="w-4 h-4" />
                </div>
                <div className="font-semibold">Nuevo Consentimiento</div>
              </button>
            </div>
          )}
        </div>

        {/* Notifications Bell */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setIsNotificationOpen(!isNotificationOpen)}
            className="w-10 h-10 rounded-xl bg-[var(--color-page-bg)] hover:bg-[var(--color-surface-subtle)] border border-[var(--color-border)] flex items-center justify-center text-[var(--color-text-main)] relative transition-colors cursor-pointer"
            title="Notificaciones Operativas"
          >
            <Bell className="w-4 h-4" />
            {metrics.alertasCriticas > 0 && (
              <span className="w-2.5 h-2.5 rounded-full bg-[var(--color-alert-text)] absolute top-2 right-2 ring-2 ring-white" />
            )}
          </button>

          {isNotificationOpen && (
            <div className="fixed left-3 right-3 sm:absolute sm:left-auto sm:right-0 mt-2 sm:w-80 bg-white rounded-2xl shadow-xl border border-[var(--color-border)] p-3 z-40 animate-in fade-in zoom-in-95 duration-150">
              <div className="text-xs font-sans font-bold text-[var(--color-text-sec)] mb-2">
                Avisos del Centro
              </div>
              <div className="space-y-2">
                {metrics.incidentesActivos > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setIsNotificationOpen(false);
                      setActiveTab('incidentes');
                    }}
                    className="w-full text-left cursor-pointer hover:opacity-90 p-2.5 bg-[var(--color-alert-bg)] border border-[#E5B8B8] rounded-xl text-xs text-[var(--color-text-main)]"
                  >
                    <div className="font-bold text-[var(--color-alert-text)]">
                      {metrics.incidentesActivos} {metrics.incidentesActivos === 1 ? 'incidente sin resolver' : 'incidentes sin resolver'}
                    </div>
                    <p className="mt-0.5 text-[var(--color-text-sec)]">Ver los incidentes.</p>
                  </button>
                )}
                {metrics.permisosPendientes > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setIsNotificationOpen(false);
                      setActiveTab('permisos');
                    }}
                    className="w-full text-left cursor-pointer hover:opacity-90 p-2.5 bg-[var(--color-pending-bg)] border border-[var(--color-border)] rounded-xl text-xs text-[var(--color-text-main)]"
                  >
                    <div className="font-bold text-[var(--color-pending-text)]">
                      {metrics.permisosPendientes} {metrics.permisosPendientes === 1 ? 'Solicitud de permiso' : 'Solicitudes de permiso'}
                    </div>
                    <p className="mt-0.5 text-[var(--color-text-sec)]">Por aprobar o rechazar.</p>
                  </button>
                )}
                {metrics.incidentesActivos === 0 && metrics.permisosPendientes === 0 && (
                  <div className="p-3 bg-[var(--color-page-bg)] border border-[var(--color-border)] rounded-xl text-xs text-[var(--color-text-sec)] text-center">
                    Sin avisos ni alertas pendientes en este centro.
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Admin Profile & Logout */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 sm:pl-3 sm:border-l border-[var(--color-border)]">
          <button
            type="button"
            onClick={() => setIsUserProfileOpen(true)}
            className="flex items-center gap-2.5 p-1 rounded-xl hover:bg-[var(--color-page-bg)] transition-colors text-left cursor-pointer group"
            title="Editar mi perfil y contraseña"
          >
            <div className="relative shrink-0">
              {currentUser?.avatarUrl && currentUser.avatarUrl.trim() !== '' && !avatarError ? (
                <img
                  src={resolverAvatarUrl(currentUser.avatarUrl)}
                  alt=""
                  onError={() => setAvatarError(true)}
                  className="w-9 h-9 rounded-full object-cover border border-[var(--color-border)] shadow-2xs group-hover:border-[var(--color-primary-dark)] transition-colors"
                />
              ) : (
                <div
                  className="w-9 h-9 rounded-full bg-[var(--color-primary-dark)] border border-[var(--color-border)] text-white flex items-center justify-center font-serif font-bold text-xs select-none"
                  title={currentUser?.nombreCompleto}
                >
                  {obtenerIniciales(undefined, undefined, currentUser?.nombreCompleto || 'Admin Principal')}
                </div>
              )}
            </div>
            <div className="hidden 2xl:block text-left leading-tight">
              <div className="text-xs font-bold text-[var(--color-text-main)] max-w-[150px] truncate group-hover:text-[var(--color-primary)] transition-colors">
                {currentUser?.nombreCompleto || 'Administrador'}
              </div>
              <div className="text-xs text-[var(--color-text-sec)]">
                {currentUser?.nombreRol || 'Administrador'}
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={async () => {
              const confirmed = await showConfirm({
                title: 'Cerrar Sesión',
                message: '¿Está seguro de cerrar su sesión?',
                type: 'warning',
                confirmText: 'Salir',
                cancelText: 'Cancelar'
              });
              if (confirmed) {
                logout();
              }
            }}
            className="min-w-[44px] min-h-[44px] px-2.5 rounded-xl bg-[var(--color-page-bg)] hover:bg-[var(--color-alert-bg)] text-[var(--color-text-sec)] hover:text-[var(--color-alert-text)] border border-[var(--color-border)] hover:border-[var(--color-alert-text)] flex items-center justify-center gap-1.5 text-xs font-semibold transition-colors cursor-pointer"
            title="Cerrar Sesión"
            aria-label="Cerrar Sesión"
          >
            <LogOut className="w-4 h-4" />
            <span className="hidden xl:inline">Salir</span>
          </button>
        </div>
      </div>
    </header>
  );
};
