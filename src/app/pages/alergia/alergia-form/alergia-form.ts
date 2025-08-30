import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators, AbstractControl, ValidationErrors } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { AlergiaService } from '../../../services/alergia.service';
import { IAlergiaDTO, IUpsertAlergia } from '../../../interfaces/alergia';

function noWhitespaceValidator(ctrl: AbstractControl): ValidationErrors | null {
  const v = (ctrl.value ?? '') as string;
  return v.trim().length > 0 ? null : { whitespace: true };
}

@Component({
  selector: 'app-alergia-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './alergia-form.html',
  styleUrls: ['./alergia-form.css']
})
export class AlergiaFormComponent {
  private fb = inject(FormBuilder);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private svc = inject(AlergiaService);

  id = Number(this.route.snapshot.paramMap.get('id'));
  loading = false;
  error = '';

  form: FormGroup = this.fb.group({
    nombre: ['', [Validators.required, Validators.maxLength(100), noWhitespaceValidator]],
    descripcion: ['', [Validators.maxLength(500)]]
  });

volverAlInicio() {
    this.router.navigate(['/admin']);
  } 

  get nombreCtrl() { return this.form.get('nombre')!; }
  get descripcionCtrl() { return this.form.get('descripcion')!; }

  ngOnInit(): void {
    if (this.id) {
      this.loading = true;
      this.svc.findById(this.id).subscribe({
        next: (dto: IAlergiaDTO) => {
          this.form.patchValue({
            nombre: dto.nombre ?? '',
            descripcion: dto.descripcion ?? ''
          });
          this.loading = false;
        },
        error: (e: HttpErrorResponse) => {
          this.error = `No se pudo cargar /api/alergias/${this.id} (Error ${e.status})`;
          this.loading = false;
          console.error(e);
        }
      });
    }
  }

  save(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }

    const f = this.form.value as { nombre?: string; descripcion?: string };
    const payload: IUpsertAlergia = {
      nombre: (f.nombre ?? '').trim(),
      descripcion: ((f.descripcion ?? '').trim() || null)
    };

    this.loading = true;
    const req$ = this.id ? this.svc.update(this.id, payload) : this.svc.create(payload);

    req$.subscribe({
      next: () => {
        this.loading = false;
        this.router.navigateByUrl('/admin/alergia/list');
      },
      
      error: (e: HttpErrorResponse) => {
        this.loading = false;
        this.error = e?.error?.message || e.message || `No se pudo guardar (Error ${e.status})`;
        console.error('SAVE ALERGIA ERROR =>', e);
      }
    });
  }
}
