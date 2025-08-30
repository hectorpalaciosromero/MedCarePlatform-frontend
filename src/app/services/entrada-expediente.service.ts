// src/app/services/entrada-expediente.service.ts
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { IEntradaExpediente } from '../interfaces/entrada-expediente';

@Injectable({ providedIn: 'root' })
export class EntradaExpedienteService {
  private http = inject(HttpClient);

  private baseEntradas = `${environment.apiUrl}/api/entradas`;
  private baseExpedientes = `${environment.apiUrl}/api/expedientes`;

  // GET /api/expedientes/{expedienteId}/entradas
  findAllByExpediente(expedienteId: number): Observable<IEntradaExpediente[]> {
    return this.http.get<IEntradaExpediente[]>(
      `${this.baseExpedientes}/${expedienteId}/entradas`
    );
  }

  // CRUD
  findById(id: number): Observable<IEntradaExpediente> {
    return this.http.get<IEntradaExpediente>(`${this.baseEntradas}/${id}`);
  }

  create(payload: IEntradaExpediente): Observable<IEntradaExpediente> {
    return this.http.post<IEntradaExpediente>(this.baseEntradas, payload);
  }

  createInExpediente(expedienteId: number, payload: IEntradaExpediente): Observable<IEntradaExpediente> {
    return this.http.post<IEntradaExpediente>(
      `${this.baseExpedientes}/${expedienteId}/entradas`,
      payload
    );
  }

  update(id: number, payload: IEntradaExpediente): Observable<IEntradaExpediente> {
    return this.http.put<IEntradaExpediente>(`${this.baseEntradas}/${id}`, payload);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseEntradas}/${id}`);
  }
}
