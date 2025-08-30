// src/app/services/receta.service.ts
import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, catchError, map, throwError } from 'rxjs';
import { environment } from '../../environments/environment';
import { IReceta, ICreateReceta } from '../interfaces/receta';

@Injectable({ providedIn: 'root' })
export class RecetaService {
  private http = inject(HttpClient);
  private base = `${environment.apiUrl}/api/recetas`;

  private mapReceta = (r: any): IReceta => ({
    id: r.id,
    pacienteId: r.pacienteId ?? r.paciente?.id,
    medicoId:   r.medicoId   ?? r.medico?.id,
    fechaEmision:   r.fechaEmision ?? r.fecha,
    fechaCaducidad: r.fechaCaducidad ?? null,
    indicaciones:   r.indicaciones ?? null,
    observaciones:  r.observaciones ?? null,
    items: r.items ?? []
  });

  private handleError = (err: any) => {
    console.error('[RecetaService] error:', err);
    return throwError(() => err);
  };

  // --------- CRUD ---------
  findAll(): Observable<IReceta[]> {
    return this.http.get<any[]>(this.base).pipe(
      map(arr => (arr ?? []).map(this.mapReceta)),
      catchError(this.handleError)
    );
  }

  findById(id: number): Observable<IReceta> {
    return this.http.get<any>(`${this.base}/${id}`).pipe(
      map(this.mapReceta),
      catchError(this.handleError)
    );
  }

  create(payload: ICreateReceta): Observable<IReceta> {
    return this.http.post<any>(this.base, payload).pipe(
      map(this.mapReceta),
      catchError(this.handleError)
    );
  }

  update(id: number, payload: ICreateReceta): Observable<IReceta> {
    return this.http.put<any>(`${this.base}/${id}`, payload).pipe(
      map(this.mapReceta),
      catchError(this.handleError)
    );
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/${id}`).pipe(
      catchError(this.handleError)
    );
  }

  /** Crea si no hay id, actualiza si lo hay */
  upsert(payload: ICreateReceta & { id?: number }): Observable<IReceta> {
    return payload.id
      ? this.update(payload.id, payload)
      : this.create(payload);
  }


  /** Estadística: total de recetas emitidas en el mes actual */
  countMes(): Observable<number> {
    return this.http.get<number>(`${this.base}/estadisticas/mes`).pipe(
      catchError(this.handleError)
    );
  }

  /** Filtrar por paciente */
  findByPaciente(pacienteId: number): Observable<IReceta[]> {
    const params = new HttpParams().set('pacienteId', pacienteId);
    return this.http.get<any[]>(this.base, { params }).pipe(
      map(arr => (arr ?? []).map(this.mapReceta)),
      catchError(this.handleError)
    );
  }

  /** Filtrar por médico */
  findByMedico(medicoId: number): Observable<IReceta[]> {
    const params = new HttpParams().set('medicoId', medicoId);
    return this.http.get<any[]>(this.base, { params }).pipe(
      map(arr => (arr ?? []).map(this.mapReceta)),
      catchError(this.handleError)
    );
  }

  /** Filtrar por rango de fechas (YYYY-MM-DD) en fechaEmision */
  findByRangoFechas(start: string, end: string): Observable<IReceta[]> {
    const params = new HttpParams().set('start', start).set('end', end);
    return this.http.get<any[]>(this.base, { params }).pipe(
      map(arr => (arr ?? []).map(this.mapReceta)),
      catchError(this.handleError)
    );
  }
}
