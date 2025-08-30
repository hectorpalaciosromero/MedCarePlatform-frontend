// src/app/services/medico.service.ts
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class MedicoService {
  private http = inject(HttpClient);
  private base = `${environment.apiUrl}/api/medicos`;

  findAll(): Observable<any[]> {
    return this.http.get<any[]>(this.base);
  }
}
