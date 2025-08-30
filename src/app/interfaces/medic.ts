import { ICreateSchedule } from './schedule'; 

export type Especialidad =
  | 'NEUROLOGIA' | 'CARDIOLOGIA' | 'ORTOPEDIA'
  | 'UROLOGIA' | 'GASTROENTEROLOGIA' | 'OFTALMOLOGIA'
  | 'ENDOCRINOLOGIA' | 'GINECOLOGIA' | 'PSIQUIATRIA'
  | 'DERMATOLOGIA' | 'PEDIATRIA' | 'MEDICINA_GENERAL'
  | 'OTORRINOLARINGOLOGIA';

export type EstadoDoctor = 'ACTIVO' | 'INACTIVO';

export interface ICreateMedic {
  id?: number;
  nombre: string;
  apellido: string;
  numeroLicencia: string;

  telefono?: string;
  email?: string;

  especialidad?: Especialidad;
  estado?: EstadoDoctor;     

  disponible?: boolean;
  tarifaConsulta?: number | null;

  horarios: ICreateSchedule[];

  usuario?: {
    username: string;
    password?: string;
  };
}

export interface IMedicoOption {
  id: number;
  nombre: string;
  apellido: string;
  especialidad?: string;
}
