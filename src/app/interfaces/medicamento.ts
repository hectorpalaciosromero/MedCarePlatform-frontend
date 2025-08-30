export interface IMedicamento {
  id: number;
  nombre: string;
  descripcion?: string;
}

export type ICreateMedicamento = Omit<IMedicamento, 'id'>;

export interface IMedicamentoOption {
  id: number;
  nombre: string;
}