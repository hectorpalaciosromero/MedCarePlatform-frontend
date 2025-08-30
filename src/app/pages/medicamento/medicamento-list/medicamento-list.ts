import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MedicamentoService } from '../../../services/medicamento.service';
import { IMedicamento } from '../../../interfaces/medicamento';
import { Router } from '@angular/router';

@Component({
  selector: 'app-medicamento-list',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './medicamento-list.html',
})
export class MedicamentoListComponent {  
   constructor(
    private router: Router  
  ) {}
  volverAlInicio() {
    this.router.navigate(['/admin']);
  } 
  private svc = inject(MedicamentoService);
  loading = true;
  error = '';
  data: IMedicamento[] = [];

  ngOnInit() { this.fetch(); }
  

  fetch() {
    this.loading = true;
    this.svc.findAll().subscribe({
      next: (res: any) => {
        // Soporta array o Page<{content: IMedicamento[]}>
        this.data = Array.isArray(res) ? res : (res?.content ?? []);
        this.loading = false;
      },
      error: (e) => {
        this.error = 'No se pudo cargar medicamentos';
        this.loading = false;
        console.error(e);
      }
    });
  }

  remove(id: number) {
    if (!confirm('¿Eliminar medicamento?')) return;
    this.svc.delete(id).subscribe({
      next: () => this.fetch(),
      error: (e) => {
        this.error = 'No se pudo eliminar el medicamento';
        console.error(e);
      }
    });
  }
  

  trackById = (_: number, it: IMedicamento) => it.id;
}
