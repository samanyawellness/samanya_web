/** Día YYYY-MM-DD en Bogotá. Reemplaza a `toISOString()`, que desde las 7:00 p. m. ya marca mañana. */
export const fechaBogota = (momento: Date = new Date()): string =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Bogota' }).format(momento);

/** Suma días a una fecha YYYY-MM-DD sin depender de la zona horaria del equipo. */
export function sumarDias(fecha: string, dias: number): string {
  const [a, m, d] = fecha.split('-').map(Number);
  return new Date(Date.UTC(a, m - 1, d + dias)).toISOString().slice(0, 10);
}

/** Fecha corta en español: «lun, 14 dic». Devuelve el texto original si no es una fecha. */
export function fechaCorta(fecha?: string): string {
  if (!fecha || !/^\d{4}-\d{2}-\d{2}/.test(fecha)) return fecha || 'Sin fecha';
  const [a, m, d] = fecha.slice(0, 10).split('-').map(Number);
  return new Intl.DateTimeFormat('es-CO', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    timeZone: 'UTC'
  }).format(new Date(Date.UTC(a, m - 1, d)));
}

export const pesos = (valor: number): string =>
  new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(valor);
