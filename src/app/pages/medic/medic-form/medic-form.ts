import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormArray, FormBuilder, FormGroup, ReactiveFormsModule, Validators,
  AbstractControl, ValidationErrors, ValidatorFn, AsyncValidatorFn
} from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../../environments/environment';
import { ICreateMedic } from '../../../interfaces/medic';
import { DiaSemana, ICreateSchedule } from '../../../interfaces/schedule';
import { map, catchError, of } from 'rxjs';

/* ---------- Validador de límites + orden para horaInicio/horaFin (08:00–17:00) ---------- */
function timeBoundsValidator(min = '08:00', max = '17:00'): ValidatorFn {
  const toMin = (t?: string) => {
    if (!t) return NaN;
    const [H, M] = t.split(':').map(Number);
    return H * 60 + M;
  };
  const minV = toMin(min);
  const maxV = toMin(max);

  return (group: AbstractControl): ValidationErrors | null => {
    const g = group as FormGroup;
    const hi = g.get('horaInicio')?.value as string | undefined;
    const hf = g.get('horaFin')?.value as string | undefined;

    const hiV = toMin(hi);
    const hfV = toMin(hf);

    const errors: any = {};
    if (hi && hiV < minV) errors['horaInicioMin'] = { min };
    if (hf && hfV > maxV) errors['horaFinMax'] = { max };
    if (hi && hf && hiV >= hfV) errors['timeOrder'] = true;

    return Object.keys(errors).length ? errors : null;
  };
}

/* ---------- Validador: teléfono 9 dígitos ---------- */
const phoneValidators = [
  Validators.required,
  Validators.pattern(/^\d+$/),
  Validators.minLength(9),
  Validators.maxLength(9),
];

/* ---------- Validador asíncrono: licencia única (usa /exists-licencia y no manda id vacío) ---------- */
function uniqueLicenseValidator(http: HttpClient, id: number | null): AsyncValidatorFn {
  return (control: AbstractControl) => {
    const numero = (control.value ?? '').toString().trim();
    if (!numero) return of(null);

    const url =
      `${environment.apiUrl}/api/medicos/exists-licencia?numero=${encodeURIComponent(numero)}` +
      (id ? `&id=${id}` : '');

    return http.get<boolean>(url).pipe(
      map(exists => (exists ? { licenciaExiste: true } : null)),
      catchError(() => of(null))
    );
  };
}

@Component({
  selector: 'app-medic-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './medic-form.html',
  styleUrls: ['./medic-form.css'],
})
export class MedicFormComponent {
  private fb = inject(FormBuilder);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private http = inject(HttpClient);

  id: number | null = null;
  loading = false;
  error = '';

  dias: DiaSemana[] = ['LUNES','MARTES','MIERCOLES','JUEVES','VIERNES','SABADO','DOMINGO'];

  // Deben coincidir con los enums del backend
  especialidades: string[] = [
    'NEUROLOGIA', 'CARDIOLOGIA', 'ORTOPEDIA', 'UROLOGIA', 'GASTROENTEROLOGIA',
    'OFTALMOLOGIA', 'ENDOCRINOLOGIA', 'GINECOLOGIA', 'PSIQUIATRIA',
    'DERMATOLOGIA', 'PEDIATRIA', 'MEDICINA_GENERAL', 'OTORRINOLARINGOLOGIA'
  ];

  estados: Array<'ACTIVO' | 'INACTIVO'> = ['ACTIVO', 'INACTIVO'];

  form = this.fb.group({
    // credenciales (obligatorias solo en creación)
    usuarioUsername: [''],
    usuarioPassword: [''],

    // datos del médico
    nombre: ['', Validators.required],
    apellido: ['', Validators.required],
    numeroLicencia: ['', {
      validators: [Validators.required],
      asyncValidators: [uniqueLicenseValidator(this.http, this.id)],
      updateOn: 'blur'
    }],
    telefono: ['', phoneValidators],
    email: ['', Validators.email],
    especialidad: ['', Validators.required],
    estado: ['ACTIVO', Validators.required],
    disponible: [true],
    tarifaConsulta: [null as number | null, [Validators.min(0)]],
    horarios: this.fb.array<FormGroup>([]),
  });

  get f() { return this.form.controls; }
  get horariosFA() { return this.form.get('horarios') as FormArray<FormGroup>; }

  ngOnInit() {
    this.route.paramMap.subscribe(pm => {
      const raw = pm.get('id');
      this.id = raw ? Number(raw) : null;

      // Actualiza el validador asíncrono con el id correcto (para edición)
      this.form.get('numeroLicencia')
        ?.setAsyncValidators(uniqueLicenseValidator(this.http, this.id));

      // Si es creación, hacemos obligatorios username/password
      if (!this.id) {
        this.form.get('usuarioUsername')?.addValidators([Validators.required]);
        this.form.get('usuarioPassword')?.addValidators([Validators.required, Validators.minLength(6)]);
      }

      if (this.id && !Number.isNaN(this.id)) {
        this.cargar(this.id);
      }
    });
  }

  private cargar(id: number) {
    this.loading = true;
    this.error = '';
    this.http.get<ICreateMedic>(`${environment.apiUrl}/api/medicos/${id}`)
      .subscribe({
        next: (m) => {
          this.horariosFA.clear();
          (m.horarios ?? []).forEach(h => this.addHorario(h));

          this.form.patchValue({
            nombre: m.nombre ?? '',
            apellido: m.apellido ?? '',
            numeroLicencia: m.numeroLicencia ?? '',
            telefono: m.telefono ?? '',
            email: m.email ?? '',
            especialidad: m.especialidad ?? '',
            estado: m.estado ?? 'ACTIVO',
            disponible: m.disponible ?? true,
            tarifaConsulta: m.tarifaConsulta ?? null,
          });

          // Mostrar username si viene del backend (solo lectura en edición)
          const username = m['usuario']?.['username'] ?? '';
          if (username) {
            this.form.get('usuarioUsername')?.setValue(username);
            this.form.get('usuarioUsername')?.disable();
            this.form.get('usuarioPassword')?.disable();
          }

          this.loading = false;
        },
        error: (err) => {
          this.error = err?.error?.message || 'No se pudo cargar el médico';
          this.loading = false;
        }
      });
  }

  /* ---------- Horarios ---------- */
  private horarioGroup(h?: ICreateSchedule) {
    return this.fb.group({
      id: [h?.id ?? null],
      dia: [h?.dia ?? null, Validators.required],
      horaInicio: [h?.horaInicio ?? '', Validators.required],
      horaFin: [h?.horaFin ?? '', Validators.required],
    }, { validators: timeBoundsValidator('08:00','17:00') });
  }

  addHorario(h?: ICreateSchedule) { this.horariosFA.push(this.horarioGroup(h)); }
  removeHorario(index: number) { this.horariosFA.removeAt(index); }

  save() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      alert('Revisa los campos: faltan obligatorios o hay valores inválidos.');
      return;
    }

    this.loading = true;
    this.error = '';

    const v = this.form.getRawValue();

    const dto: ICreateMedic = {
      nombre: v.nombre!,
      apellido: v.apellido!,
      numeroLicencia: v.numeroLicencia!,
      telefono: v.telefono || undefined,
      email: v.email || undefined,
      especialidad: v.especialidad ? String(v.especialidad).toUpperCase() as any : undefined,
      estado: v.estado ? String(v.estado).toUpperCase() as any : undefined,
      disponible: v.disponible ?? true,
      tarifaConsulta: v.tarifaConsulta === null || v.tarifaConsulta === undefined
        ? null : Number(v.tarifaConsulta),
      horarios: (this.horariosFA.value ?? []) as ICreateSchedule[],
    };

    // Solo en creación incluimos usuario (si ambos campos vienen)
    if (!this.id && (v.usuarioUsername || '').trim() && (v.usuarioPassword || '').trim()) {
      (dto as any).usuario = {
        username: v.usuarioUsername!.trim(),
        password: v.usuarioPassword!
      };
    }

    const base = `${environment.apiUrl}/api/medicos`;
    const req$ = this.id
      ? this.http.put(`${base}/${this.id}`, dto)
      : this.http.post(base, dto);

    req$.subscribe({
      next: () => {
        this.loading = false;
        this.router.navigate(['/admin/medic/list']);
      },
      error: (err) => {
        this.loading = false;
        const msg = typeof err?.error === 'string'
          ? err.error
          : err?.error?.message || 'No se pudo guardar';
        this.error = msg;
        console.error('MEDIC SAVE ERROR', err);
      }
    });
  }

  volverAlInicio() {
    this.router.navigate(['/admin']);
  } 
  cancel() {
    this.router.navigate(['/admin/medic/list']);
  }
}
