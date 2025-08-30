
import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';   // <-- importa Router

import { ExpedienteMedicoService } from '../../../services/expediente-medico.service';
import { PatientService } from '../../../services/patient.service';
import { IExpedienteMedico } from '../../../interfaces/expediente-medico';

@Component({
  selector: 'app-expediente-list',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './expediente-medico-list.html',
})
export class ExpedienteListComponent {
  private svc = inject(ExpedienteMedicoService);
  private patientSvc = inject(PatientService);
  private router = inject(Router);                  

  loading = true;
  error = '';
  data: IExpedienteMedico[] = [];
  deleting: Record<number, boolean> = {};

  // diccionario: pacienteId -> "Nombre Apellido"
  pacNames: Record<number, string> = {};

  ngOnInit() {
    // Traer pacientes y armar diccionario de nombres
    this.patientSvc.findAll().subscribe({
      next: (rows: any[]) => {
        for (const p of rows || []) {
          const nombre =
            p?.nombreCompleto ??
            ([p?.nombre, p?.apellido].filter(Boolean).join(' ') ||
             [p?.nombres, p?.apellidos].filter(Boolean).join(' ') ||
             `Paciente ${p?.id}`);
          this.pacNames[Number(p.id)] = String(nombre).trim();
        }
        // Luego cargar expedientes
        this.load();
      },
      error: (err) => {
        console.error('Error cargando pacientes', err);
        // aunque falle, intentamos cargar expedientes
        this.load();
      }
    });
  }

  load() {
    this.loading = true;
    this.error = '';
    this.svc.findAll().subscribe({
      next: (res: IExpedienteMedico[]) => {
        this.data = res || [];
        this.loading = false;
      },
      error: (err) => {
        console.error(err);
        this.error = 'No se pudo cargar';
        this.loading = false;
      }
    });
  }

  goEntradas(id: number) {
    this.router.navigate(
      ['/admin/entrada-expediente/list'],
      { queryParams: { expedienteId: id } }
    );
  }

  delete(id: number) {
    if (!confirm('¿Eliminar expediente?')) return;
    this.deleting[id] = true;

    const backup = [...this.data];
    this.data = this.data.filter(x => x.id !== id);

    this.svc.delete(id).subscribe({
      next: () => delete this.deleting[id],
      error: (err) => {
        console.error(err);
        this.error = 'No se pudo eliminar';
        this.data = backup;
        delete this.deleting[id];
      }
    });
  }
  volverAlInicio() {
    this.router.navigate(['/admin']);
  } 

  trackById = (_: number, r: IExpedienteMedico) => r.id!;
}
