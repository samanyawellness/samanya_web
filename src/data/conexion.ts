/**
 * QUÉ YA GUARDA EN LA BASE DE DATOS Y QUÉ FALTA
 *
 * Lista de control para el equipo conectado a Oracle. Al conectar una parte, cambiar su
 * valor a `true`: desaparece el aviso «Se guarda solo en este equipo» en las pantallas.
 * Tablas y paquetes de cada parte: ver `adaptacion_base_de_datos.md`.
 */
export const CONEXION = {
  tareas: false,
  consentimientos: false,
  signosVitales: false,
  gastosFamilia: false,
  incidentes: false,
  cierreTurno: false,
  /** Cambiar salidas, pagos o parentesco de un acudiente ya vinculado: el servidor solo permite vincular. */
  vinculoAcudiente: false,
  /**
   * pr_actualizar_residente debe guardar `visibleAcudiente`. El script ya está corregido;
   * falta compilarlo. Mientras sea `false`, una nota marcada como no visible para la familia
   * NO se envía, porque el servidor la guardaría como visible.
   */
  notasPrivadas: false
};
