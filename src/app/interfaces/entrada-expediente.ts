export interface IEntradaExpediente {
  id?: number; 

  expedienteId: number;   
  medicoId: number;      

  fecha?: string;         
  tipo?: string | null;   
  titulo?: string | null;
  descripcion?: string | null;
  notas?: string | null;
}
