import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { MedicamentoService } from '../../../services/medicamento.service';
import { ICreateMedicamento } from '../../../interfaces/medicamento';

@Component({
  selector: 'app-medicamento-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './medicamento-form.html',
})
export class MedicamentoFormComponent {  
  private fb = inject(FormBuilder);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private svc = inject(MedicamentoService);

  
  volverAlInicio() {
    this.router.navigate(['/admin']);
  } 

  id = Number(this.route.snapshot.paramMap.get('id'));
  loading = false;
  error = '';

  form: FormGroup = this.fb.group({
    nombre: ['', Validators.required],
    descripcion: ['']
  });

  ngOnInit() {
    if (this.id) {
      this.loading = true;
      this.svc.findById(this.id).subscribe({
        next: m => { this.form.patchValue(m); this.loading = false; },
        error: e => { this.error = 'No se pudo cargar el medicamento'; this.loading = false; console.error(e); }
      });
    }
  }

  save() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    const payload: ICreateMedicamento = this.form.value;

    this.loading = true;
    const req$ = this.id ? this.svc.update(this.id, payload) : this.svc.create(payload);
    req$.subscribe({
      next: () => {
        this.loading = false;
        this.router.navigateByUrl('/admin/medicamento/list');
      },
      error: e => {
        this.loading = false;
        this.error = 'No se pudo guardar el medicamento';
        console.error(e);
      }
    });
  }
}
