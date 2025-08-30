import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { ICreatePatient } from '../interfaces/patient';

export interface JwtResponse {
  accessToken: string,
  token: string;
  id: number;
  username: string;
  email: string;
  roles: string[];
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private tokenKey = 'app_token';

  login(username: string, password: string) {
    return this.http.post<JwtResponse>(`${environment.apiUrl}/api/auth/login`, { username, password });
  }

  register(data: ICreatePatient) {
    return this.http.post(`${environment.apiUrl}/api/auth/register`, { ...data, role: ['patient'] });
  }

  setSession(res: JwtResponse) {
    localStorage.setItem(this.tokenKey, res.accessToken);
    localStorage.setItem('roles', JSON.stringify(res.roles))
  }
  getToken() { return localStorage.getItem(this.tokenKey); }
  isLoggedIn() { return !!this.getToken(); }
  getUserRoles() {
    const roles = JSON.parse(localStorage.getItem('roles') || '[]')
    return roles
  }
  logout() {
    localStorage.removeItem('roles')
    localStorage.removeItem(this.tokenKey);
  }
}
