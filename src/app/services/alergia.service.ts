import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { IAlergiaDTO, IUpsertAlergia } from '../interfaces/alergia';

@Injectable({ providedIn: 'root' })
export class AlergiaService {
  private http = inject(HttpClient);
  private base = `${environment.apiUrl}/api/alergias`;

  constructor() {
    console.log('[AlergiaService] base =', this.base);
  }

  findAll(): Observable<IAlergiaDTO[]> {
    return this.http.get<IAlergiaDTO[]>(this.base);
  }

  findById(id: number): Observable<IAlergiaDTO> {
    return this.http.get<IAlergiaDTO>(`${this.base}/${id}`);
  }

  create(payload: IUpsertAlergia): Observable<IAlergiaDTO> {
    return this.http.post<IAlergiaDTO>(this.base, payload);
  }

  update(id: number, payload: IUpsertAlergia): Observable<IAlergiaDTO> {
    return this.http.put<IAlergiaDTO>(`${this.base}/${id}`, payload);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/${id}`);
  }
}
