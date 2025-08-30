import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { SlotDTO } from '../interfaces/cita';

@Injectable({ providedIn: 'root' })
export class HorarioService {
  private http = inject(HttpClient);
  private base = (environment as any).api ?? (environment as any).apiUrl;

  getSlots(medicoId: number, fechaISO: string, duracion = 30): Observable<SlotDTO[]> {

    return this.http.get<SlotDTO[]>(
      `${this.base}/api/horarios/medico/${medicoId}/slots`,
      { params: { fecha: fechaISO, duracion } as any }
    );
  }
}
