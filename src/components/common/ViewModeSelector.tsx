import React from 'react';
import { LayoutGrid, List, Table } from 'lucide-react';

export type ViewMode = 'grid' | 'list' | 'table';

interface ViewModeSelectorProps {
  viewMode: ViewMode;
  onChange: (mode: ViewMode) => void;
  className?: string;
}

export const ViewModeSelector: React.FC<ViewModeSelectorProps> = ({
  viewMode,
  onChange,
  className = ''
}) => {
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <span className="text-xs font-semibold text-[var(--color-text-sec)] whitespace-nowrap">
        Vista:
      </span>
      <div className="flex items-center p-1 bg-[var(--color-surface-hover)] rounded-xl border border-[var(--color-border)]">
        <button
          type="button"
          title="Vista en Tarjetas"
          aria-label="Vista en Tarjetas"
          onClick={() => onChange('grid')}
          className={`w-9 h-9 rounded-lg transition-all cursor-pointer flex items-center justify-center ${
            viewMode === 'grid'
              ? 'bg-[var(--color-card-bg)] text-[var(--color-text-main)] shadow-xs'
              : 'text-[var(--color-text-sec)] hover:text-[var(--color-text-main)]'
          }`}
        >
          <LayoutGrid className="w-4 h-4" />
        </button>

        <button
          type="button"
          title="Vista en Lista"
          aria-label="Vista en Lista"
          onClick={() => onChange('list')}
          className={`w-9 h-9 rounded-lg transition-all cursor-pointer flex items-center justify-center ${
            viewMode === 'list'
              ? 'bg-[var(--color-card-bg)] text-[var(--color-text-main)] shadow-xs'
              : 'text-[var(--color-text-sec)] hover:text-[var(--color-text-main)]'
          }`}
        >
          <List className="w-4 h-4" />
        </button>

        <button
          type="button"
          title="Vista en Tabla"
          aria-label="Vista en Tabla"
          onClick={() => onChange('table')}
          className={`w-9 h-9 rounded-lg transition-all cursor-pointer flex items-center justify-center ${
            viewMode === 'table'
              ? 'bg-[var(--color-card-bg)] text-[var(--color-text-main)] shadow-xs'
              : 'text-[var(--color-text-sec)] hover:text-[var(--color-text-main)]'
          }`}
        >
          <Table className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
