import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, ActivatedRoute } from '@angular/router';
import { finalize } from 'rxjs/operators';
import { CitaDTO } from '../../../interfaces/cita';
import { CitaService } from '../../../services/cita.service';

@Component({
  selector: 'app-cita-list',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './cita-list.html',
  styleUrls: ['./cita-list.css']
})
export class CitaListComponent {
  private router = inject(Router);
  private route  = inject(ActivatedRoute);
  private citasSrv = inject(CitaService);   // 👈 nombre consistente

  citas: CitaDTO[] = [];
  loading = false;
  error = '';
  volverAlInicio() {
    this.router.navigate(['/admin']);
  } 

  ngOnInit() { this.load(); }

  load() {
    this.loading = true; this.error = '';
    this.citasSrv.list()                         // 👈 usa citasSrv
      .pipe(finalize(() => (this.loading = false)))
      .subscribe({
        next: (data) => (this.citas = Array.isArray(data) ? data : []),
        error: (err: any) =>
          (this.error = err?.error?.message || 'No se pudieron cargar las citas'),
      });
  }

  onCreate() {
    this.router.navigate(['add'], { relativeTo: this.route });
  }

  onEdit(c: CitaDTO) {
    if (!c?.id) return;
    this.router.navigate(['edit', c.id], { relativeTo: this.route });
  }

  onDelete(c: CitaDTO) {
    if (!c?.id) return;
    if (!confirm('¿Eliminar la cita?')) return;

    this.loading = true;
    this.citasSrv.delete(c.id)                 // 👈 usa citasSrv y el service corregido
      .pipe(finalize(() => (this.loading = false)))
      .subscribe({
        next: () => (this.citas = this.citas.filter((x) => x.id !== c.id)),
        error: (err: any) => alert(err?.error?.message || 'No se pudo eliminar'),
      });
  }

  trackById = (_: number, c: CitaDTO) => c.id;
}
