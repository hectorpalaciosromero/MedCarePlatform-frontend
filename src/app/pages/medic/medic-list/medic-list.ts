import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { finalize } from 'rxjs/operators';
import { Router } from '@angular/router';
import { environment } from '../../../../environments/environment';
import { ICreateMedic } from '../../../interfaces/medic';

@Component({
  selector: 'app-medic-list',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './medic-list.html',
  styleUrls: ['./medic-list.css'],
})
export class MedicListComponent {
  private http = inject(HttpClient);
  private router = inject(Router);

  loading = false;
  error = '';
  medicos: ICreateMedic[] = [];

  ngOnInit() {
    this.load();
  }
  
  volverAlInicio() {
    this.router.navigate(['/admin']);
  } 

  load() {
    this.loading = true;
    this.http
      .get<ICreateMedic[]>(`${environment.apiUrl}/api/medicos`)
      .pipe(finalize(() => (this.loading = false)))
      .subscribe({
        next: (data) => (this.medicos = Array.isArray(data) ? data : []),
        error: (err) => {
          console.log(err);
          //this.error = err?.error?.message || `Error ${err?.status ?? ''} cargando médicos`, 
        }
      });
  }

  onCreate() {
    this.router.navigate(['/admin/medic/list/add']);
  }

  onEdit(m: ICreateMedic) {
    if (!m?.id) return;
    this.router.navigate(['/admin/medic/list/edit', m.id]);
  }

  onDelete(m: ICreateMedic) {
    if (!m?.id) return;
    if (!confirm(`¿Eliminar al médico ${m.nombre} ${m.apellido}?`)) return;

    this.loading = true;
    this.http
      .delete<void>(`${environment.apiUrl}/api/medicos/${m.id}`)
      .pipe(finalize(() => (this.loading = false)))
      .subscribe({
        next: () => (this.medicos = this.medicos.filter((x) => x.id !== m.id)),
        error: (err) => alert(err?.error?.message || 'No se pudo eliminar'),
      });
  }

  trackById(index: number, m: ICreateMedic): number {
    return m.id ?? -1;
  }
}
