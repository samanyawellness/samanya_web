/**
 * LISTAS ÚNICAS DE LA WEB
 *
 * Referencia: app móvil de Samanya. Cada lista se define solo aquí; ninguna pantalla
 * debe escribir sus propias opciones. Las funciones `normalizar…` traducen los valores
 * que ya estaban guardados con los nombres anteriores, para no perder información.
 */

const limpio = (v: unknown): string =>
  String(v ?? '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .trim()
    .toLowerCase();

// ---------------------------------------------------------------------------
// Turnos
// ---------------------------------------------------------------------------
export const HORARIOS_TURNO = {
  Mañana: '07:00 - 15:00',
  Tarde: '15:00 - 23:00',
  Noche: '23:00 - 07:00',
  '24 Horas': '07:00 - 07:00 (+1)'
} as const;

export const TURNOS_HABITUALES: string[] = [
  `Mañana (${HORARIOS_TURNO.Mañana})`,
  `Tarde (${HORARIOS_TURNO.Tarde})`,
  `Noche (${HORARIOS_TURNO.Noche})`,
  'Jornada Completa Diurna (08:00 - 17:00)',
  'Diurno Administrativo',
  'Rotativo'
];

/** Un turno habitual guardado con un horario anterior pasa al horario vigente de ese turno. */
export function normalizarTurnoHabitual(valor?: string): string {
  if (!valor) return 'Rotativo';
  const v = limpio(valor);
  if (v.startsWith('manana')) return TURNOS_HABITUALES[0];
  if (v.startsWith('tarde')) return TURNOS_HABITUALES[1];
  if (v.startsWith('noche')) return TURNOS_HABITUALES[2];
  return valor;
}

// ---------------------------------------------------------------------------
// Incidentes
// ---------------------------------------------------------------------------
export const TIPOS_INCIDENTE = [
  'Caída',
  'Cambio de estado de salud',
  'Conflicto entre residentes',
  'Error o reacción a medicación',
  'Alteración de Signos',
  'Traslado a Urgencias',
  'Comportamiento / Agitación',
  'Otro evento'
] as const;
export type TipoIncidente = (typeof TIPOS_INCIDENTE)[number];

/** Los tres niveles del móvil. «Alta» solo se conserva para casos antiguos. */
export const SEVERIDADES_INCIDENTE = ['Leve', 'Moderada', 'Crítica'] as const;
export type SeveridadIncidente = (typeof SEVERIDADES_INCIDENTE)[number] | 'Alta';

export const ESTADOS_INCIDENTE = ['Recibido', 'En revisión', 'Resuelto'] as const;
export type EstadoIncidente = (typeof ESTADOS_INCIDENTE)[number];

export function normalizarTipoIncidente(valor: unknown): TipoIncidente {
  const v = limpio(valor);
  return TIPOS_INCIDENTE.find((t) => limpio(t) === v) || 'Otro evento';
}

export function normalizarSeveridad(valor: unknown): SeveridadIncidente {
  const v = limpio(valor);
  if (v === 'baja' || v === 'leve') return 'Leve';
  if (v === 'critica') return 'Crítica';
  if (v === 'alta') return 'Alta';
  return 'Moderada';
}

export function normalizarEstadoIncidente(valor: unknown): EstadoIncidente {
  const v = limpio(valor).replace('_', ' ');
  if (v === 'cerrado' || v === 'resuelto') return 'Resuelto';
  if (v === 'en seguimiento' || v === 'en revision') return 'En revisión';
  return 'Recibido';
}

// ---------------------------------------------------------------------------
// Bitácora
// ---------------------------------------------------------------------------
export const CATEGORIA_INCIDENTE = 'Incidente / Evento Adverso';

export const CATEGORIAS_BITACORA = [
  'Observación general',
  'Visita médica',
  'Salud',
  'Comportamiento',
  'Alimentación',
  'Actividad Recreativa',
  'Visitante',
  'Recepción',
  'Gasto adicional',
  'Alerta',
  'Otra'
] as const;

export function normalizarCategoriaBitacora(valor?: string): string {
  const v = limpio(valor);
  if (!v || v === 'rutina') return 'Observación general';
  if (v === 'visita familiar') return 'Visitante';
  return CATEGORIAS_BITACORA.find((c) => limpio(c) === v) || String(valor);
}

// ---------------------------------------------------------------------------
// Residente: movilidad, dieta, documentos, parentesco
// ---------------------------------------------------------------------------
export const NIVELES_MOVILIDAD = [
  'Independiente',
  'Asistencia Leve',
  'Asistencia Moderada',
  'Dependiente Total'
] as const;
export type NivelMovilidad = (typeof NIVELES_MOVILIDAD)[number] | 'Sin registrar';

/**
 * Traduce el texto del servidor. Un texto que no se reconoce queda «Sin registrar»:
 * nunca se supone que la persona es independiente.
 */
export function normalizarMovilidad(valor: unknown): NivelMovilidad {
  const v = limpio(valor);
  if (!v) return 'Sin registrar';
  if (/(dependiente total|gran dependencia|total|encamad|postrad|reposo|cama)/.test(v)) return 'Dependiente Total';
  if (/(moderada|silla|rueda)/.test(v)) return 'Asistencia Moderada';
  if (/(leve|asistid|andador|caminador|baston)/.test(v)) return 'Asistencia Leve';
  if (/(independiente|autonom)/.test(v)) return 'Independiente';
  return 'Sin registrar';
}

export const DIETAS = [
  'Normal / General',
  'Hiposódica',
  'Diabética',
  'Blanda',
  'Licuada / Papilla',
  'Hipoproteica / Renal',
  'Hipercalórica / Hiperproteica',
  'Astringente / Gastroentérica'
] as const;
export type TipoDieta = (typeof DIETAS)[number];

export function normalizarDieta(valor: unknown): TipoDieta {
  const v = limpio(valor);
  if (v.includes('hiposod')) return 'Hiposódica';
  if (v.includes('diabet')) return 'Diabética';
  if (v.includes('blanda')) return 'Blanda';
  if (/(licuad|papilla|pure|disfagia)/.test(v)) return 'Licuada / Papilla';
  if (/(renal|hipoprot)/.test(v)) return 'Hipoproteica / Renal';
  if (/(hipercal|hiperprot)/.test(v)) return 'Hipercalórica / Hiperproteica';
  if (/(astring|gastro)/.test(v)) return 'Astringente / Gastroentérica';
  return 'Normal / General';
}

/**
 * Números con que el servidor guarda la dieta y la movilidad del residente.
 *
 * REVISAR AL CONECTAR LA BASE: estos números son los que la web ya enviaba, pero no coinciden
 * con los de Alimentación (PrescribirPlanNutricionalModal) ni con los datos de
 * datos_prueba_dummy.sql, donde 3 parece «Diabética» y 4 «Hiposódica».
 * Compararlos con:  SELECT id, nombre_tipo_dieta FROM smy_tipos_dietas ORDER BY id;
 * Las dietas sin número confirmado no envían número; el nombre viaja siempre en `tipoDieta`.
 */
export const ID_DIETA: Partial<Record<TipoDieta, number>> = {
  'Normal / General': 1,
  Blanda: 2,
  Hiposódica: 3,
  Diabética: 4,
  'Licuada / Papilla': 5
};

export const ID_MOVILIDAD: Partial<Record<NivelMovilidad, number>> = {
  Independiente: 1,
  'Asistencia Leve': 2,
  'Asistencia Moderada': 3,
  'Dependiente Total': 4
};

export const PARENTESCOS = [
  'Hijo/a',
  'Cónyuge',
  'Hermano/a',
  'Nieto/a',
  'Sobrino/a',
  'Tutor / Apoderado Legal',
  'Otro'
] as const;

export function normalizarParentesco(valor?: string): string {
  const v = limpio(valor);
  if (!v) return 'Otro';
  if (/(tutor|apoderad)/.test(v)) return 'Tutor / Apoderado Legal';
  if (/^hij/.test(v)) return 'Hijo/a';
  if (/(conyuge|espos|pareja)/.test(v)) return 'Cónyuge';
  if (/^herman/.test(v)) return 'Hermano/a';
  if (/^niet/.test(v)) return 'Nieto/a';
  if (/^sobrin/.test(v)) return 'Sobrino/a';
  return String(valor);
}

/** Números que el servidor espera para el parentesco (6 = cualquier otro). */
export function idParentesco(valor?: string): number {
  const ids: Record<string, number> = {
    'Hijo/a': 1,
    Cónyuge: 2,
    'Hermano/a': 3,
    'Tutor / Apoderado Legal': 4,
    'Sobrino/a': 5
  };
  return ids[normalizarParentesco(valor)] || 6;
}

export const TIPOS_IDENTIFICACION = [
  { valor: 'CC', nombre: 'Cédula de Ciudadanía (CC)' },
  { valor: 'CE', nombre: 'Cédula de Extranjería (CE)' },
  { valor: 'PA', nombre: 'Pasaporte (PA)' },
  { valor: 'TI', nombre: 'Tarjeta de Identidad (TI)' }
] as const;

export function normalizarTipoIdentificacion(valor?: string): string {
  const v = limpio(valor).toUpperCase();
  if (v === 'PAS' || v === 'PASAPORTE') return 'PA';
  return v || 'CC';
}

export const idTipoIdentificacion = (valor?: string): number => {
  const v = normalizarTipoIdentificacion(valor);
  return v === 'CC' ? 1 : v === 'CE' ? 2 : 3;
};

/** Clases de documento del móvil más las que la web ya usaba. */
export const CLASES_DOCUMENTO = [
  'Historia Clínica / Epicrisis',
  'Exámenes / Laboratorios',
  'Fórmulas y Órdenes Médicas',
  'Nota clínica',
  'Documento de Identidad',
  'Consentimiento Informado',
  'Afiliación EPS / Seguro',
  'Administrativo / Contrato',
  'Otro / Soporte General'
] as const;

// ---------------------------------------------------------------------------
// Talento
// ---------------------------------------------------------------------------
export const AREAS_TRABAJO = [
  'Enfermería',
  'Cuidado Asistencial',
  'Medicina / Especialistas',
  'Nutrición / Cocina',
  'Servicios Generales',
  'Administrativo'
] as const;

export const TIPOS_CONTRATO = ['Término Indefinido', 'Término Fijo', 'Prestación de Servicios'] as const;

// ---------------------------------------------------------------------------
// Tareas, consentimientos y gastos de la familia (app móvil)
// ---------------------------------------------------------------------------
export const TIPOS_TAREA = ['Medicación', 'Alimentación', 'Higiene', 'Actividad', 'Fisioterapia', 'Otro'] as const;
export type TipoTarea = (typeof TIPOS_TAREA)[number];

export const ESTADOS_TAREA = ['Pendiente', 'En curso', 'Completada'] as const;
export type EstadoTarea = (typeof ESTADOS_TAREA)[number];

export const TIPOS_CONSENTIMIENTO = [
  'Procedimiento de enfermería',
  'Tratamiento médico',
  'Vacunación o tratamiento',
  'Salida del centro / Excursión',
  'Salida con familiar',
  'Actividad especial',
  'Uso de contención / Barandillas',
  'Uso de imágenes',
  'Otro'
] as const;

export const ESTADOS_CONSENTIMIENTO = ['Pendiente', 'Aprobado', 'Rechazado'] as const;
export type EstadoConsentimiento = (typeof ESTADOS_CONSENTIMIENTO)[number];

export const TIPOS_SUMINISTRO = ['Recepción', 'Gasto adicional', 'Entrega de la familia'] as const;
export type TipoSuministro = (typeof TIPOS_SUMINISTRO)[number];

// ---------------------------------------------------------------------------
// Colores por estado (mismo criterio en toda la web)
// ---------------------------------------------------------------------------
const VERDE = 'bg-[var(--color-success-bg)] text-[var(--color-success-text)]';
const AMBAR = 'bg-[var(--color-pending-bg)] text-[var(--color-pending-text)]';
const ROJO = 'bg-[var(--color-alert-bg)] text-[var(--color-alert-text)]';
const AZUL = 'bg-[var(--color-special-bg)] text-[var(--color-special-text)]';

export function colorEstado(estado: string): string {
  switch (estado) {
    case 'Completada':
    case 'Aprobado':
    case 'Resuelto':
    case 'Pagado':
    case 'Leve':
    case 'Activo':
      return VERDE;
    case 'En curso':
    case 'En revisión':
      return AZUL;
    case 'Rechazado':
    case 'Crítica':
    case 'Alta':
    case 'Recibido':
    case 'Hospitalizado':
      return ROJO;
    default:
      return AMBAR;
  }
}

/**
 * Número de cada canal en SMY_CANALES_NOTIFICACION. Registrar y editar enviaban números distintos
 * para «Llamada» y «Push App»: confirmar con `SELECT * FROM smy_canales_notificacion ORDER BY id`.
 */
export const ID_CANAL_NOTIFICACION = { WhatsApp: 1, Correo: 2, 'Push App': 3, Llamada: 4 } as const;
