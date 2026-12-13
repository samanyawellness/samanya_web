import React, { useState, useRef, useEffect, useMemo } from 'react';
import { ChevronDown, X } from 'lucide-react';

export interface SearchableSelectOption {
  value: string;
  label: string;
  group?: string;
}

interface SearchableSelectFilterProps {
  value: string;
  onChange: (value: string) => void;
  options: SearchableSelectOption[];
  allLabel?: string;
  placeholder?: string;
  className?: string;
}

function normalizeText(str: string): string {
  return str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

export const SearchableSelectFilter: React.FC<SearchableSelectFilterProps> = ({
  value,
  onChange,
  options,
  allLabel = 'Todos los filtros',
  placeholder = 'Escribir para filtrar...',
  className = ''
}) => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
        setQuery('');
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 0);
    }
  }, [open]);

  const selectedOption = useMemo(
    () => options.find((o) => o.value === value),
    [options, value]
  );

  const filteredOptions = useMemo(() => {
    const q = normalizeText(query.trim());
    if (!q) return options;

    return options.filter((opt) => {
      const words = normalizeText(opt.label).split(/[\s:/-]+/).filter(Boolean);
      return words.some((w) => w.startsWith(q));
    });
  }, [options, query]);

  return (
    <div ref={containerRef} className={`relative min-w-[210px] ${className}`}>
      {!open ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-page-bg)] text-xs font-semibold text-[var(--color-text-main)] flex items-center justify-between gap-2 cursor-pointer hover:border-[var(--color-primary)] transition-colors"
        >
          <span className="truncate">{selectedOption ? selectedOption.label : allLabel}</span>
          <ChevronDown className="w-4 h-4 text-[var(--color-text-sec)] shrink-0" />
        </button>
      ) : (
        <div className="relative">
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={selectedOption ? selectedOption.label : placeholder}
            className="w-full min-h-[44px] pl-3.5 pr-8 py-2 rounded-xl border border-[var(--color-primary)] ring-1 ring-[var(--color-primary)] bg-[var(--color-card-bg)] text-xs font-semibold text-[var(--color-text-main)] placeholder:text-[var(--color-text-sec)] focus:outline-none"
          />
          {query ? (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Limpiar texto"
              className="w-7 h-7 rounded-full hover:bg-[var(--color-page-bg)] text-[var(--color-text-sec)] flex items-center justify-center absolute right-1.5 top-1/2 -translate-y-1/2 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          ) : (
            <ChevronDown className="w-4 h-4 text-[var(--color-text-sec)] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          )}
        </div>
      )}

      {open && (
        <div className="absolute left-0 right-0 mt-1.5 bg-[var(--color-card-bg)] border border-[var(--color-border)] rounded-2xl shadow-lg max-h-64 overflow-y-auto z-30 divide-y divide-[var(--color-border)]/50">
          {!query.trim() && (
            <button
              type="button"
              onClick={() => {
                onChange('TODOS');
                setOpen(false);
                setQuery('');
              }}
              className={`w-full text-left px-3.5 py-2.5 text-xs font-semibold cursor-pointer transition-colors ${
                value === 'TODOS'
                  ? 'bg-[var(--color-special-bg)] text-[var(--color-special-text)]'
                  : 'text-[var(--color-text-main)] hover:bg-[var(--color-page-bg)]'
              }`}
            >
              {allLabel}
            </button>
          )}

          {filteredOptions.length === 0 ? (
            <div className="px-3.5 py-3 text-xs text-[var(--color-text-sec)]">
              Sin coincidencias
            </div>
          ) : (
            filteredOptions.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => {
                  onChange(opt.value);
                  setOpen(false);
                  setQuery('');
                }}
                className={`w-full text-left px-3.5 py-2.5 text-xs font-semibold flex items-center justify-between gap-2 cursor-pointer transition-colors ${
                  value === opt.value
                    ? 'bg-[var(--color-special-bg)] text-[var(--color-special-text)]'
                    : 'text-[var(--color-text-main)] hover:bg-[var(--color-page-bg)]'
                }`}
              >
                <span className="truncate">{opt.label}</span>
                {opt.group && (
                  <span className="text-[11px] font-normal text-[var(--color-text-sec)] shrink-0">
                    {opt.group}
                  </span>
                )}
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
};
