import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { Observable } from 'rxjs';
import { IRegisterPayload } from '../interfaces/auth';

export interface UserProfile {
  id: number;
  nombreCompleto: string;
  roles: string[];      
  pacienteId?: number; 
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http: HttpClient = inject(HttpClient);
  private base = environment.apiUrl; 

  register(payload: IRegisterPayload): Observable<any> {
    return this.http.post(`${this.base}/api/auth/register`, payload);
  }

  me(): Observable<UserProfile> {
    return this.http.get<UserProfile>(`${this.base}/api/auth/me`);
  }
}
