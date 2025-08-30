export type DiaSemana =
  | 'LUNES'
  | 'MARTES'
  | 'MIERCOLES'
  | 'JUEVES'
  | 'VIERNES'
  | 'SABADO'
  | 'DOMINGO';
  
export interface ICreateSchedule {
  id?: number;
  dia: DiaSemana;   
  horaInicio: string;
  horaFin: string;
}
