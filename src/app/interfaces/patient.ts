import { IAlergiaDTO } from './alergia';

export interface IPacienteDTO {
  id: number;
  nombre: string;
  apellido: string;
  numeroIdentificacion: string;
  fechaNacimiento: string;
  telefono: string;
  direccion: string;

  alergias?: IAlergiaDTO[];
}

export type IUpsertPaciente = Omit<IPacienteDTO, 'id' | 'alergias'> & {
  alergiaIds?: number[];
};

export type ICreatePatient = IUpsertPaciente;
export type IPatient = IPacienteDTO;
