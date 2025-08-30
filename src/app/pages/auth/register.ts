import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators, FormGroup } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { AuthService } from '../../services/auth.service';
import { IRegisterPayload } from '../../interfaces/auth';

import { AlergiaService } from '../../services/alergia.service';
import { IAlergiaDTO } from '../../interfaces/alergia';
import { HttpErrorResponse } from '@angular/common/http';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './register.html',
  styleUrls: ['./register.css']
})
export class RegisterComponent {
  private fb: FormBuilder = inject(FormBuilder);
  private auth: AuthService = inject(AuthService);
  private alergiaSvc: AlergiaService = inject(AlergiaService);
  private router: Router = inject(Router);

  form: FormGroup = this.fb.group({
    // Credenciales
    username: ['', [Validators.required, Validators.minLength(3)]],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],

    // Datos del Paciente
    nombre: ['', Validators.required],
    apellido: ['', Validators.required],
    numeroIdentificacion: ['', Validators.required],
    fechaNacimiento: ['', Validators.required],
    telefono: [''],
    direccion: [''],

    // Alergias
    hasAlergias: [false],
    alergiaIds: this.fb.control<number[]>([])
  });

  alergias: IAlergiaDTO[] = [];
  loading = false;
  msg = '';
  error = '';

  ngOnInit(): void {
    this.alergiaSvc.findAll().subscribe({
      next: (list: IAlergiaDTO[]) => (this.alergias = list),
      error: (e: any) => console.error('ALERGIAS LOAD ERROR', e),
    });

    this.form.get('hasAlergias')?.valueChanges.subscribe((v: boolean) => {
      if (!v) this.form.get('alergiaIds')?.setValue([]);
    });
  }

  // checkboxes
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

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const f = this.form.value as any;
    const payload: IRegisterPayload = {
      username: (f.username ?? '').trim(),
      email: (f.email ?? '').trim(),
      password: f.password ?? '',

      nombre: (f.nombre ?? '').trim(),
      apellido: (f.apellido ?? '').trim(),
      numeroIdentificacion: (f.numeroIdentificacion ?? '').trim(),
      fechaNacimiento: this.toIsoDate(f.fechaNacimiento),
      telefono: (f.telefono ?? '').trim() || undefined,
      direccion: (f.direccion ?? '').trim() || undefined,

      alergiaIds: f.hasAlergias ? (f.alergiaIds as number[]) : []
    };

    this.loading = true;
    this.error = '';
    this.msg = '';

    this.auth.register(payload).subscribe({
      next: () => {
        this.loading = false;
        this.msg = 'Registro exitoso. Redirigiendo al login...';
        this.router.navigateByUrl('/login');
      },
      error: (e: HttpErrorResponse) => {
        this.loading = false;
        this.error = e?.error?.message || e.message || 'Error al registrar';
        console.error('REGISTER ERROR =>', e);
      }
    });
  }

  hasError(ctrl: string, err: string): boolean {
    const c = this.form.get(ctrl);
    return !!c && c.touched && c.hasError(err);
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
