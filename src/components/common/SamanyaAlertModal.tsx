import React, { useEffect } from 'react';
import { useAdmin } from '../../context/AdminContext';
import { AlertCircle, AlertTriangle, CheckCircle2, HelpCircle, Info, Trash2, X } from 'lucide-react';

export const SamanyaAlertModal: React.FC = () => {
  const { alertModal, closeAlert } = useAdmin();

  const handleConfirm = () => {
    if (alertModal?.onConfirm) {
      alertModal.onConfirm();
    }
    closeAlert(true);
  };

  const handleCancel = () => {
    if (alertModal?.onCancel) {
      alertModal.onCancel();
    }
    closeAlert(false);
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!alertModal?.isOpen) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        if (alertModal.isConfirm) {
          handleCancel();
        } else {
          handleConfirm();
        }
      } else if (e.key === 'Enter') {
        e.preventDefault();
        handleConfirm();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [alertModal]);

  if (!alertModal?.isOpen) return null;

  const type = alertModal.type || (alertModal.isConfirm ? 'info' : 'alert');
  const isDestructive = type === 'danger' || type === 'alert';

  const typeConfig: Record<string, {
    icon: React.ReactNode;
    iconBg: string;
    titleDefault: string;
    confirmBtnClass: string;
  }> = {
    danger: {
      icon: <Trash2 className="w-5 h-5 text-[var(--color-alert-text)]" />,
      iconBg: 'bg-[var(--color-alert-bg)]',
      titleDefault: '¿Está seguro de continuar?',
      confirmBtnClass: 'bg-[var(--color-alert-text)] hover:bg-[var(--color-alert-strong)] text-white'
    },
    alert: {
      icon: <AlertCircle className="w-5 h-5 text-[var(--color-alert-text)]" />,
      iconBg: 'bg-[var(--color-alert-bg)]',
      titleDefault: 'Atención requerida',
      confirmBtnClass: 'bg-[var(--color-alert-text)] hover:bg-[var(--color-alert-strong)] text-white'
    },
    warning: {
      icon: <AlertTriangle className="w-5 h-5 text-[var(--color-pending-text)]" />,
      iconBg: 'bg-[var(--color-pending-bg)]',
      titleDefault: '¿Desea continuar?',
      confirmBtnClass: 'bg-[var(--color-primary-dark)] hover:bg-[var(--color-primary)] text-white'
    },
    info: {
      icon: alertModal.isConfirm
        ? <HelpCircle className="w-5 h-5 text-[var(--color-primary-dark)]" />
        : <Info className="w-5 h-5 text-[var(--color-primary-dark)]" />,
      iconBg: 'bg-[var(--color-special-bg)]',
      titleDefault: alertModal.isConfirm ? '¿Confirmar acción?' : 'Información',
      confirmBtnClass: 'bg-[var(--color-primary-dark)] hover:bg-[var(--color-primary)] text-white'
    },
    success: {
      icon: <CheckCircle2 className="w-5 h-5 text-[var(--color-success-text)]" />,
      iconBg: 'bg-[var(--color-success-bg)]',
      titleDefault: 'Operación exitosa',
      confirmBtnClass: 'bg-[var(--color-primary-dark)] hover:bg-[var(--color-primary)] text-white'
    }
  };

  const config = typeConfig[type] || typeConfig.info;

  const handleBackdropClick = () => {
    if (isDestructive && alertModal.isConfirm) return;
    if (alertModal.isConfirm) {
      handleCancel();
    } else {
      handleConfirm();
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-[99999] flex items-center justify-center p-4 bg-black/60 animate-in fade-in duration-200"
      onClick={handleBackdropClick}
    >
      <div
        className="bg-[var(--color-card-bg)] rounded-3xl max-w-sm w-full p-5 border border-[var(--color-border)] shadow-xl flex flex-col gap-4 animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Encabezado */}
        <div className="flex items-center justify-between gap-3 pb-3 border-b border-[var(--color-border)]">
          <div className="flex items-center gap-3 min-w-0">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${config.iconBg}`}>
              {config.icon}
            </div>
            <h3 className="font-serif text-base font-bold text-[var(--color-text-main)] leading-snug truncate">
              {alertModal.title || config.titleDefault}
            </h3>
          </div>
          <button
            type="button"
            onClick={alertModal.isConfirm ? handleCancel : handleConfirm}
            aria-label="Cerrar ventana"
            className="w-11 h-11 rounded-full hover:bg-[var(--color-surface-hover)] text-[var(--color-text-sec)] flex items-center justify-center transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Caja resumen plana sin borde */}
        <div className="bg-[var(--color-page-bg)] p-3 rounded-2xl">
          <p className="text-sm text-[var(--color-text-main)] leading-relaxed whitespace-pre-line">
            {alertModal.message}
          </p>
        </div>

        {/* Pie */}
        <div className="flex items-center gap-2.5">
          {alertModal.isConfirm && (
            <button
              type="button"
              onClick={handleCancel}
              className="min-h-[44px] px-4 py-2.5 bg-[var(--color-surface-hover)] hover:bg-[var(--color-surface-subtle)] text-[var(--color-text-sec)] font-semibold rounded-xl transition-colors cursor-pointer text-sm shrink-0"
            >
              {alertModal.cancelText || 'Cancelar'}
            </button>
          )}
          <button
            type="button"
            autoFocus
            onClick={handleConfirm}
            className={`flex-1 min-h-[44px] px-4 py-2.5 font-semibold rounded-xl transition-colors flex items-center justify-center cursor-pointer text-sm ${config.confirmBtnClass}`}
          >
            {alertModal.confirmText || (alertModal.isConfirm ? 'Confirmar' : 'Aceptar')}
          </button>
        </div>
      </div>
    </div>
  );
};
