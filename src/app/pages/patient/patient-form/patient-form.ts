import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { PatientService } from '../../../services/patient.service';
import { AlergiaService } from '../../../services/alergia.service';

import { IUpsertPaciente, IPacienteDTO } from '../../../interfaces/patient';
import { IAlergiaDTO } from '../../../interfaces/alergia';

@Component({
  selector: 'app-patient-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './patient-form.html',
  styleUrls: ['./patient-form.css'],
})
export class PatientFormComponent {
  private fb = inject(FormBuilder);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private svc = inject(PatientService);
  private alergiaSvc = inject(AlergiaService);

  id = Number(this.route.snapshot.paramMap.get('id'));
  loading = false;
  error = '';

  alergias: IAlergiaDTO[] = []; 

  form: FormGroup = this.fb.group({
    nombre: ['', Validators.required],
    apellido: ['', Validators.required],
    numeroIdentificacion: ['', Validators.required],
    fechaNacimiento: ['', Validators.required], 
    telefono: [''],
    direccion: [''],

    tieneAlergias: [false],
    alergiaIds: this.fb.control<number[]>([]),
  });

  ngOnInit(): void {
    // cargar catálogo de alergias
    this.alergiaSvc.findAll().subscribe({
      next: (list: IAlergiaDTO[]) => (this.alergias = list),
      error: (e: unknown) => console.error('ALERGIAS CATALOGO ERROR =>', e),
    });

    if (this.id) {
      this.loading = true;
      this.svc.findById(this.id).subscribe({
        next: (dto: IPacienteDTO & { alergiaIds?: number[] }) => {
          // ids desde dto.alergiaIds o mapeando dto.alergias
          const ids = Array.isArray(dto.alergiaIds)
            ? dto.alergiaIds
            : (dto.alergias ?? []).map(a => a.id);

          this.form.patchValue({
            nombre: dto.nombre ?? '',
            apellido: dto.apellido ?? '',
            numeroIdentificacion: dto.numeroIdentificacion ?? '',
            fechaNacimiento: this.normalizeToInputDate(dto.fechaNacimiento),
            telefono: dto.telefono ?? '',
            direccion: dto.direccion ?? '',
            tieneAlergias: (ids?.length ?? 0) > 0,
            alergiaIds: ids ?? [],
          });
          this.loading = false;
        },
        error: (e: any) => {
          this.error = `Http failure during parsing para /api/pacientes/${this.id}`;
          this.loading = false;
          console.error(e);
        },
      });
    }

    // si desmarcan "tieneAlergias", vaciamos la selección
    this.form.get('tieneAlergias')!.valueChanges.subscribe((checked: boolean) => {
      if (!checked) this.form.get('alergiaIds')!.setValue([]);
    });
  }

  save(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }

    const f = this.form.value as any;
    const payload: IUpsertPaciente = {
      nombre: (f.nombre ?? '').trim(),
      apellido: (f.apellido ?? '').trim(),
      numeroIdentificacion: (f.numeroIdentificacion ?? '').trim(),
      fechaNacimiento: this.toIsoDate(f.fechaNacimiento),
      telefono: (f.telefono ?? '').trim(),
      direccion: (f.direccion ?? '').trim(),
      alergiaIds: f.tieneAlergias ? (Array.isArray(f.alergiaIds) ? f.alergiaIds : []) : [],
    };

    this.loading = true;
    const req$ = this.id ? this.svc.update(this.id, payload) : this.svc.create(payload);

    req$.subscribe({
      next: () => {
        this.loading = false;
        this.router.navigateByUrl('/admin/patient/list');
      },
      error: (err: any) => {
        this.loading = false;
        this.error = err?.error?.message || err?.message || 'No se pudo guardar';
        console.error('SAVE PATIENT ERROR =>', err);
      },
    });
  }

  // ====== helpers alergias (checkboxes) ======
  isChecked(id: number): boolean {
    const ids = (this.form.get('alergiaIds')?.value as number[]) || [];
    return ids.includes(id);
  }

  onToggleAlergia(id: number, checked: boolean): void {
    const ctrl = this.form.get('alergiaIds');
    const current = new Set<number>((ctrl?.value as number[]) || []);
    checked ? current.add(id) : current.delete(id);
    ctrl?.setValue([...current]);
    ctrl?.markAsDirty();
  }

  trackAlergiaId = (_: number, a: IAlergiaDTO) => a.id;

  // ====== helpers fecha ======
  private normalizeToInputDate(d: any): string {
    if (!d) return '';
    if (typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d)) return d;
    if (typeof d === 'string') {
      const m = d.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
      if (m) return `${m[3]}-${m[2]}-${m[1]}`;
    }
    if (d instanceof Date) return this.toIsoDate(d);
    return '';
  }

  private toIsoDate(d: any): string {
    if (!d) return '';
    if (d instanceof Date) {
      const pad = (n: number) => (n < 10 ? '0' : '') + n;
      return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
    }
    if (typeof d === 'string') {
      if (/^\d{4}-\d{2}-\d{2}$/.test(d)) return d;
      const m = d.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
      if (m) return `${m[3]}-${m[2]}-${m[1]}`;
    }
    return '';
  }
}
