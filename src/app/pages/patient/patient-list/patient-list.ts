import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { PatientService } from '../../../services/patient.service';
import { IPacienteDTO } from '../../../interfaces/patient';

@Component({
  selector: 'app-patient-list',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './patient-list.html',
  
})
export class PatientListComponent {
  private svc = inject(PatientService);
  private router = inject(Router);

  loading = true;
  error = '';
  pacientes: IPacienteDTO[] = [];

  ngOnInit() {
    this.fetch();
  }

  volverAlInicio() {
    this.router.navigate(['/admin']);
  }

  fetch(): void {
    this.loading = true;
    this.svc.findAll().subscribe({
      next: (res: IPacienteDTO[]) => {
        this.pacientes = res;
        this.loading = false;
      },
      error: (e: unknown) => {
        this.error = 'No se pudo cargar pacientes';
        this.loading = false;
        console.error(e);
      }
    });
  }

  onEdit(p: IPacienteDTO): void {
    this.router.navigate(['/admin/patient/list/edit', p.id]);
  }

  onDelete(p: IPacienteDTO): void {
    if (!confirm('¿Eliminar este paciente?')) return;
    this.svc.delete(p.id).subscribe({
      next: () => this.fetch(),
      error: (e: unknown) => {
        this.error = 'No se pudo eliminar';
        console.error(e);
      }
    });
  }

  trackById = (_: number, p: IPacienteDTO) => p.id;

  // ===== Helpers para mostrar alergias en la tabla =====
  private getAlgName(a: any): string {
    // Soporta backend con {nombre} o con {name}
    return (a?.nombre ?? a?.name ?? '').toString();
  }

  formatAlergias(p: IPacienteDTO): string {
    const arr = (p.alergias ?? []) as any[];
    const names = arr.map(a => this.getAlgName(a)).filter(Boolean);
    if (names.length === 0) return '—';
    if (names.length <= 3) return names.join(', ');
    return `${names.slice(0, 3).join(', ')} +${names.length - 3}`;
  }
}
