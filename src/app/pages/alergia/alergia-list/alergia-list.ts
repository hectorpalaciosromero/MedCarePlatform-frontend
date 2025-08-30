// src/app/pages/alergia/alergia-list/alergia-list.ts
import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { AlergiaService } from '../../../services/alergia.service';
import { IAlergiaDTO } from '../../../interfaces/alergia';

@Component({
  selector: 'app-alergia-list',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './alergia-list.html',
  styleUrls: ['./alergia-list.css']
})
export class AlergiaListComponent {
  private svc = inject(AlergiaService);
  private router = inject(Router);

  loading = true;
  error = '';
  alergias: IAlergiaDTO[] = [];

  ngOnInit() { this.fetch(); }
  
  volverAlInicio() {
    this.router.navigate(['/admin']);
  } 


  fetch(): void {
    this.loading = true;
    this.svc.findAll().subscribe({
      next: (res) => {
        this.alergias = Array.isArray(res) ? res : [];
        this.error = ''; // limpiar error si hubo uno previo
        this.loading = false;
      },
      error: (e: HttpErrorResponse) => {
        // Si ves "Error 200: OK" es parseo; aquí mostramos algo útil
        this.error = e?.error?.message || e.message || `Error ${e.status}: ${e.statusText}`;
        this.loading = false;
        console.error('ALERGIAS LIST ERROR =>', e);
      }
    });
  }

  onEdit(a: IAlergiaDTO): void {
    this.router.navigate(['/admin/alergia/list/edit', a.id]);
  }

  onDelete(a: IAlergiaDTO): void {
    if (!confirm('¿Eliminar esta alergia?')) return;
    this.svc.delete(a.id).subscribe({
      next: () => this.fetch(),
      error: (e: HttpErrorResponse) => {
        this.error = e?.error?.message || e.message || `No se pudo eliminar (Error ${e.status})`;
        console.error(e);
      }
    });
  }

  trackById = (_: number, a: IAlergiaDTO) => a.id;
}
