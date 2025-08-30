import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { IExpedienteMedico } from '../interfaces/expediente-medico';

@Injectable({ providedIn: 'root' })
export class ExpedienteMedicoService {
  private http = inject(HttpClient);
  private base = `${environment.apiUrl}/api/expedientes`; 

  findAll(): Observable<IExpedienteMedico[]> {
    return this.http.get<IExpedienteMedico[]>(this.base);
  }
  findById(id: number): Observable<IExpedienteMedico> {
    return this.http.get<IExpedienteMedico>(`${this.base}/${id}`);
  }
  create(payload: IExpedienteMedico): Observable<IExpedienteMedico> {
    return this.http.post<IExpedienteMedico>(this.base, payload);
  }
  update(id: number, payload: IExpedienteMedico): Observable<IExpedienteMedico> {
    return this.http.put<IExpedienteMedico>(`${this.base}/${id}`, payload);
  }
  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/${id}`);
  }
}
