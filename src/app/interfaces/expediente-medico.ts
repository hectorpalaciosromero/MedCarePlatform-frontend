export interface IExpedienteMedico {
  id?: number;
  pacienteId: number;
  tipoSangre?: string | null;
  altura?: number | null;
  peso?: number | null;
  condicionesCronicas?: string | null;
}