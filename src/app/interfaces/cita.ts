export enum EstadoCita {
  PROGRAMADA = 'PROGRAMADA',
  CANCELADA = 'CANCELADA',
  COMPLETADA = 'COMPLETADA'
}

export interface CitaCreate {
  pacienteId: number;
  medicoId: number;
  fecha: string;    
  hora: string;     
  estado?: EstadoCita;
  motivo?: string | null;
  tarifaAplicada?: number | null;
}

export interface CitaDTO {
  id: number;
  fecha: string;
  hora: string;
  pacienteId: number;
  pacienteNombre: string;
  medicoId: number;
  medicoNombre: string;
  estado: string;
  motivo: string;
  tarifaAplicada: number;
}

export interface IPersonaMini {
  id: number;
  nombre: string;
  apellido?: string | null;
}

export interface SlotDTO {
  hora: string;        
  disponible: boolean; 
}

export type ICreateCita = CitaCreate;
