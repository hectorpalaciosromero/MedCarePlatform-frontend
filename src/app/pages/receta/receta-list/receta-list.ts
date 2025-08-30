import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { RecetaService } from '../../../services/receta.service';
import { IReceta } from '../../../interfaces/receta';
import { Router } from '@angular/router';

@Component({
  selector: 'app-receta-list',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './receta-list.html',
})
export class RecetaListComponent {
  private recetaSvc = inject(RecetaService);

  loading = true;
  error = '';
  data: IReceta[] = [];
  deleting: Record<number, boolean> = {};  

  ngOnInit() {
    this.recetaSvc.findAll().subscribe({
      next: (res: any[]) => {
        this.data = (res || []).map(r => ({
          id: r.id,
          pacienteId: r.pacienteId ?? r.paciente?.id,
          medicoId:   r.medicoId   ?? r.medico?.id,
          fechaEmision:   r.fechaEmision ?? r.fecha,
          fechaCaducidad: r.fechaCaducidad,
          indicaciones:   r.indicaciones,
          observaciones:  r.observaciones,
          items: r.items
        }));
        this.loading = false;
      },
      error: (err) => {
        this.error = 'No se pudo cargar las recetas';
        this.loading = false;
        console.error(err);
      }
    });
  }

  deleteReceta(id: number) {
    if (!confirm('¿Seguro que deseas eliminar esta receta?')) return;

    this.deleting[id] = true;

    const backup = [...this.data];
    this.data = this.data.filter(r => r.id !== id);

    this.recetaSvc.delete(id).subscribe({
      next: () => { delete this.deleting[id]; },
      error: err => {
        console.error(err);
        this.error = 'No se pudo eliminar la receta';
        this.data = backup;              
        delete this.deleting[id];
      }
    });
  }
  constructor(
    private router: Router 
  ) {}
  volverAlInicio() {
    this.router.navigate(['/admin']);
  }

  trackById = (_: number, r: IReceta) => r.id;
}
