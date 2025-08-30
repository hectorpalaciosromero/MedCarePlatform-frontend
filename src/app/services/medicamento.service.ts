import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { IMedicamento, ICreateMedicamento, IMedicamentoOption } from '../interfaces/medicamento';

@Injectable({ providedIn: 'root' })
export class MedicamentoService {
  private http = inject(HttpClient);
  private base = `${environment.apiUrl}/api/medicamentos`;

  findAll(): Observable<IMedicamento[]> { return this.http.get<IMedicamento[]>(this.base); }
  findById(id: number): Observable<IMedicamento> { return this.http.get<IMedicamento>(`${this.base}/${id}`); }
  create(payload: ICreateMedicamento): Observable<IMedicamento> { return this.http.post<IMedicamento>(this.base, payload); }
  update(id: number, payload: ICreateMedicamento): Observable<IMedicamento> { return this.http.put<IMedicamento>(`${this.base}/${id}`, payload); }
  delete(id: number): Observable<void> { return this.http.delete<void>(`${this.base}/${id}`); }

  // para combos
  options(): Observable<IMedicamentoOption[]> {
    return this.http.get<IMedicamentoOption[]>(`${this.base}?view=options`);
  }
}
