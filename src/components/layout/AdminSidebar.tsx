import React, { useEffect } from 'react';
import { useAdmin, AdminTab } from '../../context/AdminContext';
import {
  LayoutDashboard,
  Users,
  HeartHandshake,
  UserCheck,
  CalendarDays,
  FileCheck2,
  Heart,
  Boxes,
  BookOpen,
  UtensilsCrossed
} from 'lucide-react';

export const AdminSidebar: React.FC = () => {
  const {
    activeTab,
    setActiveTab,
    residentes,
    familiares,
    trabajadores,
    permisos,
    activeSede,
    inventarioStock
  } = useAdmin();

  useEffect(() => {
    if (activeTab === 'inventario' && activeSede && activeSede.manejaInventario === false) {
      setActiveTab('dashboard');
    }
  }, [activeTab, activeSede, setActiveTab]);

  useEffect(() => {
    if (activeTab === 'alimentacion' && activeSede && activeSede.manejaAlimentacion === false) {
      setActiveTab('dashboard');
    }
  }, [activeTab, activeSede, setActiveTab]);

  const sedeResidentesCount = residentes.filter(r => r.idCentro === activeSede.id).length;
  const permisosPendientesCount = permisos.filter(p => p.estado === 'Pendiente').length;
  const stockBajoCount = inventarioStock.filter(s => s.idCentro === activeSede.id && s.estadoSuministro === 'BAJO').length;

  const navItems: Array<{
    tab: AdminTab;
    label: string;
    icon: React.ReactNode;
    badge?: number | string;
    badgeColor?: string;
  }> = [
    {
      tab: 'dashboard',
      label: 'Resumen',
      icon: <LayoutDashboard className="w-4 h-4 lg:w-5 lg:h-5" />
    },
    {
      tab: 'residentes',
      label: 'Residentes',
      icon: <Users className="w-4 h-4 lg:w-5 lg:h-5" />
    },
    {
      tab: 'familiares',
      label: 'Acudientes',
      icon: <HeartHandshake className="w-4 h-4 lg:w-5 lg:h-5" />
    },
    {
      tab: 'trabajadores',
      label: 'Talento',
      icon: <UserCheck className="w-4 h-4 lg:w-5 lg:h-5" />
    },
    {
      tab: 'turnos',
      label: 'Turnos',
      icon: <CalendarDays className="w-4 h-4 lg:w-5 lg:h-5" />
    },
    {
      tab: 'permisos',
      label: 'Permisos',
      icon: <FileCheck2 className="w-4 h-4 lg:w-5 lg:h-5" />,
      badge: permisosPendientesCount > 0 ? permisosPendientesCount : undefined,
      badgeColor: 'bg-[var(--color-alert-bg)] text-[var(--color-alert-text)]'
    },
    {
      tab: 'clinico',
      label: 'Bitácora',
      icon: <BookOpen className="w-4 h-4 lg:w-5 lg:h-5" />
    },
    ...(activeSede && activeSede.manejaInventario !== false ? [{
      tab: 'inventario' as AdminTab,
      label: 'Inventario',
      icon: <Boxes className="w-4 h-4 lg:w-5 lg:h-5" />,
      badge: stockBajoCount > 0 ? stockBajoCount : undefined,
      badgeColor: 'bg-[var(--color-pending-bg)] text-[var(--color-pending-text)]'
    }] : []),
    ...(activeSede && activeSede.manejaAlimentacion !== false ? [{
      tab: 'alimentacion' as AdminTab,
      label: 'Alimentación',
      icon: <UtensilsCrossed className="w-4 h-4 lg:w-5 lg:h-5" />
    }] : [])
  ];

  return (
    <>
      {/* Barra horizontal responsive en móvil / tablet */}
      <nav className="lg:hidden bg-[var(--color-card-bg)] border-b border-[var(--color-border)] px-3 py-2 flex items-center gap-1.5 overflow-x-auto custom-scrollbar sticky top-0 z-30">
        {navItems.map((item) => {
          const isActive = activeTab === item.tab;
          return (
            <button
              key={item.tab}
              type="button"
              onClick={() => setActiveTab(item.tab)}
              className={`min-h-[44px] flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer shrink-0 ${
                isActive
                  ? 'bg-[var(--color-special-bg)] text-[var(--color-primary-dark)] font-bold'
                  : 'text-[var(--color-text-sec)] hover:bg-[var(--color-surface-muted)]'
              }`}
            >
              <span className={isActive ? 'text-[var(--color-primary)]' : 'text-[var(--color-text-sec)]'}>
                {item.icon}
              </span>
              <span>{item.label}</span>
              {item.badge !== undefined && (
                <span className={`text-xs px-1.5 py-0.5 rounded-full font-semibold ${item.badgeColor || 'bg-[var(--color-surface-muted)] text-[var(--color-text-main)]'}`}>
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Menú lateral institucional claro en computador */}
      <aside className="hidden lg:flex w-64 bg-[var(--color-card-bg)] text-[var(--color-text-main)] flex-col shrink-0 h-screen sticky top-0 border-r border-[var(--color-border)] select-none">
        {/* Marca */}
        <div className="p-5 border-b border-[var(--color-border)]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[var(--color-special-bg)] flex items-center justify-center text-[var(--color-primary)] border border-[var(--color-primary)]/20">
              <Heart className="w-5 h-5 fill-[var(--color-primary)]" />
            </div>
            <div>
              <div className="font-serif text-lg font-bold text-[var(--color-text-main)] tracking-tight leading-tight">
                Samanya
              </div>
              <div className="text-xs font-medium text-[var(--color-text-sec)]">
                Gestión Asistencial
              </div>
            </div>
          </div>
        </div>

        {/* Navegación */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto custom-scrollbar">
          {navItems.map((item) => {
            const isActive = activeTab === item.tab;
            return (
              <button
                key={item.tab}
                type="button"
                onClick={() => setActiveTab(item.tab)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[var(--color-special-bg)] text-[var(--color-primary-dark)] font-bold border-l-4 border-[var(--color-primary)]'
                    : 'text-[var(--color-text-sec)] hover:bg-[var(--color-surface-muted)] hover:text-[var(--color-text-main)]'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className={isActive ? 'text-[var(--color-primary)]' : 'text-[var(--color-text-sec)]'}>
                    {item.icon}
                  </span>
                  <span className="truncate">{item.label}</span>
                </div>

                {item.badge !== undefined && (
                  <span
                    className={`text-xs px-2 py-0.5 rounded-full font-semibold shrink-0 ${
                      item.badgeColor || 'bg-[var(--color-surface-muted)] text-[var(--color-text-sec)] border border-[var(--color-border)]'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </aside>
    </>
  );
};
