import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';

import { IEntradaExpediente } from '../../../interfaces/entrada-expediente';
import { EntradaExpedienteService } from '../../../services/entrada-expediente.service';
import { MedicoService } from '../../../services/medico.service';

type MedicoOpcion = { id: number; nombre: string };

@Component({
  selector: 'app-entrada-expediente-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './entrada-expediente-form.html',
})
export class EntradaExpedienteFormComponent {
  private fb = inject(FormBuilder);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private svc = inject(EntradaExpedienteService);
  private medicoSvc = inject(MedicoService);

  id = Number(this.route.snapshot.paramMap.get('id'));
  expedienteIdParam = Number(this.route.snapshot.paramMap.get('expedienteId'));
  expedienteIdQuery = Number(this.route.snapshot.queryParamMap.get('expedienteId'));
  expedienteId: number | null = null;

  loading = false;
  error = '';

  medicos: MedicoOpcion[] = [];

  form = this.fb.group({
    expedienteId: [null as number | null, Validators.required],
    medicoId: [null as number | null, Validators.required],
    fecha: [''], // datetime-local
    tipo: [''],
    titulo: [''],
    descripcion: [''],
    notas: [''],
  });

  ngOnInit() {
    // Cargar médicos
    this.medicoSvc.findAll().subscribe({
      next: (rows: any[]) => {
        this.medicos = (rows || []).map((m: any) => {
          const nombre =
            m?.nombreCompleto ??
            ([m?.nombre, m?.apellido].filter(Boolean).join(' ') ||
              [m?.nombres, m?.apellidos].filter(Boolean).join(' ') ||
              `Médico ${m?.id}`);
          return { id: Number(m.id), nombre: String(nombre).trim() };
        });
      },
      error: (err) => console.error('Error cargando médicos', err),
    });

    // Determinar expedienteId
    this.expedienteId =
      Number.isFinite(this.expedienteIdParam) && this.expedienteIdParam > 0
        ? this.expedienteIdParam
        : Number.isFinite(this.expedienteIdQuery) && this.expedienteIdQuery > 0
        ? this.expedienteIdQuery
        : null;

    if (!this.id && this.expedienteId) {
      this.form.patchValue({ expedienteId: this.expedienteId });
    }

    // Si es edición
    if (this.id) {
      this.loading = true;
      this.svc.findById(this.id).subscribe({
        next: (e) => {
          this.form.patchValue({
            expedienteId: e.expedienteId,
            medicoId: e.medicoId,
            fecha: this.toDatetimeLocalForInput(e.fecha),
            tipo: e.tipo ?? '',
            titulo: e.titulo ?? '',
            descripcion: e.descripcion ?? '',
            notas: e.notas ?? '',
          });
          if (!this.expedienteId) this.expedienteId = e.expedienteId;
          this.loading = false;
        },
        error: (err) => {
          console.error(err);
          this.error = 'No se pudo cargar la entrada';
          this.loading = false;
        },
      });
    }
  }

  private toDatetimeLocalForInput(value?: string | null): string {
    if (!value) return '';
    if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value)) return value;
    return value.replace('Z', '').slice(0, 16);
  }

  private normalizeForBackend(datetimeLocal?: string | null): string | undefined {
    if (!datetimeLocal) return undefined;
    if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(datetimeLocal)) {
      return `${datetimeLocal}:00`;
    }
    return datetimeLocal;
  }

  save() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.loading = true;
    this.error = '';

    const raw = this.form.getRawValue();
    const payload: IEntradaExpediente = {
      id: this.id || undefined,
      expedienteId: raw.expedienteId!,
      medicoId: raw.medicoId!,
      fecha: this.normalizeForBackend(raw.fecha || undefined),
      tipo: raw.tipo || undefined,
      titulo: raw.titulo || undefined,
      descripcion: raw.descripcion || undefined,
      notas: raw.notas || undefined,
    };

    const req$ = this.id
      ? this.svc.update(this.id, payload)
      : this.expedienteId
      ? this.svc.createInExpediente(this.expedienteId, payload)
      : this.svc.create(payload);

    req$.subscribe({
      next: () => {
        this.loading = false;
        this.router.navigate(['/admin/entrada-expediente/list'], {
          queryParams: { expedienteId: this.expedienteId ?? payload.expedienteId },
        });
      },
      error: (err) => {
        console.error(err);
        this.error = 'No se pudo guardar';
        this.loading = false;
      },
    });
  }
  
volverAlInicio() {
    this.router.navigate(['/admin']);
  } 

  cancel() {
    this.router.navigate(['/admin/entrada-expediente/list'], {
      queryParams: { expedienteId: this.expedienteId ?? this.form.value.expedienteId },
    });
  }
}
