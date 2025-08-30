export interface IRegisterPayload {
  // credenciales
  username: string;
  email: string;
  password: string;

  // datos del paciente
  nombre: string;
  apellido: string;
  numeroIdentificacion: string;
  fechaNacimiento: string; 
  telefono?: string;
  direccion?: string;

  // IDs de alergias seleccionadas (puede ir vacío)
  alergiaIds?: number[];
}
