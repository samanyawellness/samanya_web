import React from 'react';
import { useAdmin } from '../../context/AdminContext';
import { CheckCircle2, AlertCircle, Info } from 'lucide-react';

export const ToastNotification: React.FC = () => {
  const { toast } = useAdmin();

  if (!toast) return null;

  const icons = {
    success: <CheckCircle2 className="w-5 h-5 text-[var(--color-success-text)] shrink-0" />,
    alert: <AlertCircle className="w-5 h-5 text-[var(--color-alert-text)] shrink-0" />,
    info: <Info className="w-5 h-5 text-[var(--color-special-text)] shrink-0" />
  };

  const bgStyles = {
    success: 'bg-[var(--color-success-bg)] border-[var(--color-success-text)]/30 text-[var(--color-success-text)]',
    alert: 'bg-[var(--color-alert-bg)] border-[var(--color-alert-text)]/30 text-[var(--color-alert-text)]',
    info: 'bg-[var(--color-special-bg)] border-[var(--color-special-text)]/30 text-[var(--color-special-text)]'
  };

  return (
    <div className="fixed bottom-6 right-6 z-[9999] animate-in slide-in-from-bottom-5 fade-in duration-200 pointer-events-auto">
      <div
        className={`flex items-center gap-3 px-4 py-3 rounded-2xl border shadow-sm max-w-md ${
          bgStyles[toast.type]
        }`}
      >
        {icons[toast.type]}
        <p className="text-sm font-semibold leading-snug whitespace-pre-line">{toast.message}</p>
      </div>
    </div>
  );
};
