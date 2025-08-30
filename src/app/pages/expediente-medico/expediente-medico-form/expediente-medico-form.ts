import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';

import { ExpedienteMedicoService } from '../../../services/expediente-medico.service';
import { IExpedienteMedico } from '../../../interfaces/expediente-medico';
import { PatientService } from '../../../services/patient.service';

type PacienteOpcion = { id: number; nombre: string };

@Component({
  selector: 'app-expediente-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './expediente-medico-form.html',
})
export class ExpedienteFormComponent {
  private fb = inject(FormBuilder);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private svc = inject(ExpedienteMedicoService);
  private patientSvc = inject(PatientService);

  id = Number(this.route.snapshot.paramMap.get('id'));
  loading = false;
  error = '';

  pacientes: PacienteOpcion[] = [];

  form = this.fb.group({
    pacienteId: [null as number | null, Validators.required],
    tipoSangre: [''],
    altura: [null as number | null],
    peso: [null as number | null],
    condicionesCronicas: [''],
  });

  ngOnInit() {
    // Cargar pacientes para el select (nombre + apellido)
    this.patientSvc.findAll().subscribe({
      next: rows => {
        this.pacientes = (rows || []).map((p: any) => {
          const nombre =
            p?.nombreCompleto ||
            [p?.nombre, p?.apellido].filter(Boolean).join(' ') ||
            [p?.nombres, p?.apellidos].filter(Boolean).join(' ') ||
            `Paciente ${p?.id}`;

          return {
            id: Number(p.id),
            nombre: String(nombre).trim(),
          };
        });
      },
      error: err => console.error('Error cargando pacientes', err),
    });

    // Si es edición, cargar expediente existente
    if (this.id) {
      this.loading = true;
      this.svc.findById(this.id).subscribe({
        next: e => {
          this.form.patchValue({
            pacienteId: e.pacienteId,
            tipoSangre: e.tipoSangre ?? '',
            altura: e.altura ?? null,
            peso: e.peso ?? null,
            condicionesCronicas: e.condicionesCronicas ?? '',
          });
          this.loading = false;
        },
        error: err => {
          console.error(err);
          this.error = 'No se pudo cargar el expediente';
          this.loading = false;
        }
      });
    }
  }

  save() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.loading = true;
    this.error = '';

    const payload: IExpedienteMedico = this.form.getRawValue() as IExpedienteMedico;

    const req$ = this.id
      ? this.svc.update(this.id, payload)
      : this.svc.create(payload);

    req$.subscribe({
      next: () => {
        this.loading = false;
        // ✅ siempre ir a la lista de expedientes
        this.router.navigate(['/admin/expediente-medico/list']);
      },
      error: err => {
        console.error(err);
        this.error = 'No se pudo guardar';
        this.loading = false;
      }
    });
  }
}
