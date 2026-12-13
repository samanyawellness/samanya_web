import React, { useState, useRef, useEffect, useMemo } from 'react';
import { Search, X } from 'lucide-react';

interface SearchableFilterOption {
  id: string | number;
  label: string;
  sublabel?: string;
}

interface SearchableFilterInputProps {
  value: string;
  onChange: (value: string) => void;
  options: SearchableFilterOption[];
  placeholder?: string;
  onSelectOption?: (option: SearchableFilterOption) => void;
}

export const SearchableFilterInput: React.FC<SearchableFilterInputProps> = ({
  value,
  onChange,
  options,
  placeholder = 'Buscar...',
  onSelectOption
}) => {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const filteredOptions = useMemo(() => {
    const q = value.trim().toLowerCase();
    if (!q) return options.slice(0, 12);

    const startsWithWord = (text: string) =>
      text
        .toLowerCase()
        .split(/\s+/)
        .some((word) => word.startsWith(q));

    const starts = options.filter((o) => startsWithWord(o.label));
    const contains = options.filter(
      (o) => !startsWithWord(o.label) && (o.label.toLowerCase().includes(q) || (o.sublabel || '').toLowerCase().includes(q))
    );
    return [...starts, ...contains].slice(0, 12);
  }, [value, options]);

  return (
    <div ref={containerRef} className="relative flex-1 min-w-[220px]">
      <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--color-text-sec)] pointer-events-none" />
      <input
        type="text"
        placeholder={placeholder}
        value={value}
        onFocus={() => setOpen(true)}
        onChange={(e) => {
          onChange(e.target.value);
          setOpen(true);
        }}
        className="w-full min-h-[44px] pl-10 pr-9 py-2.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-page-bg)] text-sm text-[var(--color-text-main)] placeholder:text-[var(--color-text-placeholder)] focus:outline-none focus:border-[var(--color-primary)] focus:ring-1 focus:ring-[var(--color-primary)]"
      />
      {value && (
        <button
          type="button"
          onClick={() => {
            onChange('');
            setOpen(false);
          }}
          aria-label="Limpiar búsqueda"
          className="w-8 h-8 rounded-full hover:bg-[var(--color-surface-subtle)] text-[var(--color-text-sec)] flex items-center justify-center absolute right-1.5 top-1/2 -translate-y-1/2 cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      )}

      {open && filteredOptions.length > 0 && (
        <div className="absolute left-0 right-0 mt-1.5 bg-[var(--color-card-bg)] border border-[var(--color-border)] rounded-2xl shadow-lg max-h-60 overflow-y-auto z-30 divide-y divide-[var(--color-border)]/60">
          {filteredOptions.map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => {
                onChange(opt.label);
                onSelectOption?.(opt);
                setOpen(false);
              }}
              className="w-full text-left px-4 py-2.5 hover:bg-[var(--color-page-bg)] flex items-center justify-between gap-2 cursor-pointer transition-colors"
            >
              <span className="text-sm font-semibold text-[var(--color-text-main)] truncate">
                {opt.label}
              </span>
              {opt.sublabel && (
                <span className="text-xs text-[var(--color-text-sec)] shrink-0">
                  {opt.sublabel}
                </span>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
