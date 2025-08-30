export interface IRecetaItem {
  medicamentoId: number; 
  dosis: string;
  frecuencia: string;
}

export interface IReceta {
  id: number;
  pacienteId: number;
  medicoId: number;
  fechaEmision: string;     
  fechaCaducidad?: string; 
  indicaciones?: string;
  observaciones?: string;
  items?: IRecetaItem[];
}

export type ICreateReceta = Omit<IReceta, 'id'>;
