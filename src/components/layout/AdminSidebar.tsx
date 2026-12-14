import React, { useEffect } from 'react';
import { Heart } from 'lucide-react';
import { useAdmin } from '../../context/AdminContext';
import { GrupoMenu, useGruposMenu } from './useGruposMenu';

export const AdminSidebar: React.FC = () => {
  const { activeTab, setActiveTab, activeSede } = useAdmin();
  const grupos = useGruposMenu();

  useEffect(() => {
    const oculta =
      (activeTab === 'inventario' && activeSede?.manejaInventario === false) ||
      (activeTab === 'alimentacion' && activeSede?.manejaAlimentacion === false);
    if (oculta) setActiveTab('dashboard');
  }, [activeTab, activeSede, setActiveTab]);

  const boton = (g: GrupoMenu, clase: string) => {
    const activo = g.secciones.some((s) => s.id === activeTab);
    const pendientes = g.secciones.reduce((t, s) => t + (s.total || 0), 0);
    const urgente = g.secciones.some((s) => s.urgente && s.total);
    return (
      <button
        key={g.nombre}
        type="button"
        aria-current={activo ? 'page' : undefined}
        onClick={() => !activo && setActiveTab(g.secciones[0].id)}
        className={`flex items-center gap-3 rounded-xl text-sm cursor-pointer transition-colors ${clase} ${
          activo
            ? 'bg-[var(--color-special-bg)] text-[var(--color-primary-dark)] font-bold'
            : 'text-[var(--color-text-sec)] font-medium hover:bg-[var(--color-surface-muted)] hover:text-[var(--color-text-main)]'
        }`}
      >
        <g.Icono className="w-5 h-5 shrink-0" aria-hidden="true" />
        <span className="whitespace-nowrap">{g.nombre}</span>
        {pendientes > 0 && (
          <span
            title={`${pendientes} pendientes`}
            className={`ml-auto text-xs font-semibold px-2 py-0.5 rounded-lg ${
              urgente
                ? 'bg-[var(--color-alert-bg)] text-[var(--color-alert-text)]'
                : 'bg-[var(--color-surface-hover)] text-[var(--color-text-sec)]'
            }`}
          >
            {pendientes}
          </span>
        )}
      </button>
    );
  };

  return (
    <>
      {/* Barra horizontal en celular y tableta */}
      <nav
        aria-label="Menú"
        className="lg:hidden bg-[var(--color-card-bg)] border-b border-[var(--color-border)] px-3 py-2 flex items-center gap-1.5 overflow-x-auto sin-barra"
      >
        {grupos.map((g) => boton(g, 'min-h-[44px] px-3 shrink-0'))}
      </nav>

      {/* Menú lateral en computador */}
      <aside className="hidden lg:flex w-64 bg-[var(--color-card-bg)] text-[var(--color-text-main)] flex-col shrink-0 h-screen sticky top-0 border-r border-[var(--color-border)] select-none">
        <div className="p-5 border-b border-[var(--color-border)] flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[var(--color-special-bg)] flex items-center justify-center text-[var(--color-primary)]">
            <Heart className="w-5 h-5 fill-current" aria-hidden="true" />
          </div>
          <div>
            <div className="font-serif text-lg font-bold leading-tight">Samanya</div>
            <div className="text-xs font-medium text-[var(--color-text-sec)]">Gestión Asistencial</div>
          </div>
        </div>
        <nav aria-label="Menú" className="flex-1 px-3 py-4 space-y-1.5 overflow-y-auto custom-scrollbar">
          {grupos.map((g) => boton(g, 'w-full min-h-[48px] px-3.5'))}
        </nav>
      </aside>
    </>
  );
};
