import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, ActivatedRoute } from '@angular/router';
import { IEntradaExpediente } from '../../../interfaces/entrada-expediente';
import { EntradaExpedienteService } from '../../../services/entrada-expediente.service';

@Component({
  selector: 'app-entrada-expediente-list',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './entrada-expediente-list.html',
})
export class EntradaExpedienteListComponent {
  private svc = inject(EntradaExpedienteService);
  private route = inject(ActivatedRoute);

  expedienteId: number | null = null;

  loading = true;
  error = '';
  data: IEntradaExpediente[] = [];
  deleting: Record<number, boolean> = {};

  ngOnInit() {
    const p = Number(this.route.snapshot.paramMap.get('expedienteId'));
    const q = Number(this.route.snapshot.queryParamMap.get('expedienteId'));
    this.expedienteId = Number.isFinite(p) && p > 0 ? p : (Number.isFinite(q) && q > 0 ? q : null);

    if (!this.expedienteId) {
      this.loading = false;
      this.error = 'Falta expedienteId (use /admin/entrada-expediente/list?expedienteId=123 o una ruta con :expedienteId).';
      return;
    }

    this.load();
  }

  load() {
    if (!this.expedienteId) return;
    this.loading = true;
    this.error = '';
    this.svc.findAllByExpediente(this.expedienteId).subscribe({
      next: res => { this.data = res || []; this.loading = false; },
      error: err => { console.error(err); this.error = 'No se pudo cargar'; this.loading = false; }
    });
  }

  delete(id: number) {
    if (!confirm('¿Eliminar la entrada?')) return;
    this.deleting[id] = true;
    const backup = [...this.data];
    this.data = this.data.filter(e => e.id !== id);
    this.svc.delete(id).subscribe({
      next: () => delete this.deleting[id],
      error: err => {
        console.error(err);
        this.error = 'No se pudo eliminar';
        this.data = backup;
        delete this.deleting[id];
      }
    });
  }

  trackById = (_: number, r: IEntradaExpediente) => r.id!;
}
