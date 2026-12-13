import { useCallback } from 'react';
import { useAdmin } from '../context/AdminContext';

/**
 * Envuelve el cierre de un formulario/modal: si hay cambios sin guardar (isDirty),
 * solicita confirmación al usuario antes de descartar el progreso.
 */
export function useUnsavedClose(isDirty: boolean, onClose: () => void) {
  const { showConfirm } = useAdmin();

  return useCallback(async () => {
    if (!isDirty) {
      onClose();
      return;
    }
    const confirmed = await showConfirm({
      title: '¿Salir sin guardar?',
      message: 'Si sale ahora, los cambios que realizó no se guardarán.',
      confirmText: 'Sí, salir sin guardar',
      cancelText: 'Seguir editando',
      type: 'warning'
    });
    if (confirmed) {
      onClose();
    }
  }, [isDirty, onClose, showConfirm]);
}
