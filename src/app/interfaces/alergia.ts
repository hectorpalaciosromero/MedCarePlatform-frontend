export interface IAlergiaDTO {
  id: number;
  nombre: string;
  descripcion: string | null;
}
export type IUpsertAlergia = Omit<IAlergiaDTO, 'id'>;
