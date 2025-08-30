import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { CitaCreate, CitaDTO } from '../interfaces/cita';

@Injectable({ providedIn: 'root' })
export class CitaService {
  private http = inject(HttpClient);
  private base = `${environment.apiUrl}/api/citas`;  

  list(): Observable<CitaDTO[]> {
    return this.http.get<CitaDTO[]>(this.base);
  }
  get(id: number): Observable<CitaDTO> {
    return this.http.get<CitaDTO>(`${this.base}/${id}`);
  }
  create(body: CitaCreate): Observable<CitaDTO> {
    return this.http.post<CitaDTO>(this.base, body);
  }
  update(id: number, body: CitaCreate): Observable<CitaDTO> {
    return this.http.put<CitaDTO>(`${this.base}/${id}`, body);
  }
  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/${id}`); 
  }
}
