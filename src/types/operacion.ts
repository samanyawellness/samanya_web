import { EstadoConsentimiento, EstadoTarea, TipoSuministro, TipoTarea } from '../data/catalogos';

/** Datos que la app móvil ya maneja: tareas, consentimientos, signos vitales y gastos. */

export interface Tarea {
  id: number;
  idCentro: number;
  titulo: string;
  tipo: TipoTarea;
  descripcion: string;
  fecha: string;
  hora: string;
  asignadoA: 'residentes' | 'trabajador';
  idsResidentes: number[];
  idTrabajador?: number;
  estado: EstadoTarea;
  nota?: string;
  completadaPor?: string;
  completadaEn?: string;
  creadaPor: string;
}

export interface DestinatarioConsentimiento {
  idFamiliar: number;
  nombre: string;
  parentesco: string;
  email: string;
}

export interface Consentimiento {
  id: number;
  idCentro: number;
  idResidente: number;
  tipo: string;
  descripcion: string;
  fechaEnvio: string;
  estado: EstadoConsentimiento;
  destinatarios: DestinatarioConsentimiento[];
  nombreDocumento?: string;
  documentoUrl?: string;
  respondidoPor?: string;
  fechaRespuesta?: string;
  motivoRechazo?: string;
  creadoPor: string;
}

export interface SignoVital {
  id: number;
  idResidente: number;
  fecha: string;
  hora: string;
  sistolica: number;
  diastolica: number;
  frecuenciaCardiaca: number;
  saturacion: number;
  temperatura: number;
  glucosa?: number;
  nota?: string;
  tomadoPor: string;
}

export interface Suministro {
  id: number;
  idResidente: number;
  tipo: TipoSuministro;
  descripcion: string;
  cantidad: string;
  fecha: string;
  hora: string;
  costo?: number;
  estadoPago?: 'Pendiente' | 'Pagado';
  pagadoPor?: string;
  fechaPago?: string;
  entregadoPor?: string;
  recibidoPor?: string;
  nota?: string;
}
