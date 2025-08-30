import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable /*, map*/ } from 'rxjs';
import { environment } from '../../environments/environment';
import { IPacienteDTO, IUpsertPaciente } from '../interfaces/patient';

@Injectable({ providedIn: 'root' })
export class PatientService {
  private http = inject(HttpClient);
  private base = `${environment.apiUrl}/api/pacientes`;

  findAll(): Observable<IPacienteDTO[]> {
    return this.http.get<IPacienteDTO[]>(this.base);
  }

  // con interceptores (JWT) y JSON directo
  findById(id: number): Observable<IPacienteDTO> {
    return this.http.get<IPacienteDTO>(`${this.base}/${id}`);
  }

  create(payload: IUpsertPaciente): Observable<IPacienteDTO> {
    return this.http.post<IPacienteDTO>(this.base, payload);
  }

  update(id: number, payload: IUpsertPaciente): Observable<IPacienteDTO> {
    return this.http.put<IPacienteDTO>(`${this.base}/${id}`, payload);
  }

  delete(id: number) {
    return this.http.delete<void>(`${this.base}/${id}`);
  }
}
