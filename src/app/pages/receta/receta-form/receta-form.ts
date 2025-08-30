import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormArray, FormBuilder, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../../environments/environment';
import { RecetaService } from '../../../services/receta.service';
import { ICreateReceta } from '../../../interfaces/receta';

type PacienteOption     = { id: number; nombre: string; apellido: string; };
type MedicoOption       = { id: number; nombre: string; apellido: string; especialidad?: string; };
type MedicamentoOption  = { id: number; nombre: string };

@Component({
  selector: 'app-receta-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './receta-form.html',
})
export class RecetaFormComponent {
  private fb = inject(FormBuilder);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private http = inject(HttpClient);
  private recetaSvc = inject(RecetaService);

  id = Number(this.route.snapshot.paramMap.get('id'));
  loading = false;
  error = '';

  pacientes: PacienteOption[] = [];
  medicos: MedicoOption[] = [];
  medicamentosCat: MedicamentoOption[] = [];

  form: FormGroup = this.fb.group({
    pacienteId:     [null, Validators.required],
    medicoId:       [null, Validators.required],
    fechaEmision:   [this.todayISO(), Validators.required],
    fechaCaducidad: [this.addDaysISO(this.todayISO(), 30), Validators.required],
    indicaciones: [''],
    items: this.fb.array([]),
    observaciones: ['']
  });

  get items(): FormArray {
    return this.form.get('items') as FormArray;
  }

  ngOnInit() {
    // combos
    this.http.get<any[]>(`${environment.apiUrl}/api/pacientes`).subscribe({
      next: r => this.pacientes = r.map(p => ({ id: p.id, nombre: p.nombre, apellido: p.apellido })),
      error: e => console.error('PACIENTES error', e)
    });

    this.http.get<any[]>(`${environment.apiUrl}/api/medicos`).subscribe({
      next: r => this.medicos = r.map(m => ({ id: m.id, nombre: m.nombre, apellido: m.apellido, especialidad: m.especialidad })),
      error: e => console.error('MEDICOS error', e)
    });

    this.http.get<any[]>(`${environment.apiUrl}/api/medicamentos`).subscribe({
      next: r => this.medicamentosCat = r.map(x => ({ id: x.id, nombre: x.nombre })),
      error: e => console.error('MEDICAMENTOS error', e)
    });

    // recálculo automático de caducidad cuando cambia la fecha de emisión
    this.form.get('fechaEmision')!.valueChanges.subscribe((v: string) => {
      if (v) this.form.get('fechaCaducidad')!.setValue(this.addDaysISO(v, 30));
    });

    if (this.id) {
      this.loading = true;
      this.recetaSvc.findById(this.id).subscribe({
        next: (r: any) => {
          this.form.patchValue({
            pacienteId: r.pacienteId ?? r.paciente?.id ?? null,
            medicoId:   r.medicoId   ?? r.medico?.id   ?? null,
            fechaEmision:   r.fechaEmision ?? r.fecha ?? this.todayISO(),
            fechaCaducidad: r.fechaCaducidad ?? this.addDaysISO(this.todayISO(), 30),
            indicaciones:   r.indicaciones ?? '',
            observaciones:  r.observaciones ?? '',
          });

          const arr = Array.isArray(r.items) ? r.items
                    : Array.isArray(r.medicamentos) ? r.medicamentos
                    : [];
          arr.forEach((it: any) => this.items.push(this.newItem(
            it.medicamentoId ?? it.medicamento?.id ?? null,
            it.dosis ?? '',
            it.frecuencia ?? ''
          )));
          if (this.items.length === 0) this.addItem();

          this.loading = false;
        },
        error: (e) => {
          this.error = 'No se pudo cargar la receta';
          this.loading = false;
          console.error(e);
        }
      });
    } else {
      this.addItem();
    }
  }

  private newItem(medicamentoId: number | null = null, dosis = '', frecuencia = ''): FormGroup {
    return this.fb.group({
      medicamentoId: new FormControl(medicamentoId, Validators.required),
      dosis: new FormControl(dosis, Validators.required),
      frecuencia: new FormControl(frecuencia, Validators.required),
    });
  }

  addItem() { this.items.push(this.newItem()); }
  removeItem(i: number) { this.items.removeAt(i); }

  save() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }

    const f = this.form.value as any;
    const items = (f.items ?? []).filter((it: any) => it && it.medicamentoId && it.dosis && it.frecuencia);

    const payload: ICreateReceta = {
      pacienteId:   f.pacienteId,
      medicoId:     f.medicoId,
      fechaEmision: f.fechaEmision,     
      fechaCaducidad: f.fechaCaducidad, 
      indicaciones: f.indicaciones || null,
      observaciones: f.observaciones || null,
      items
    };

    this.loading = true;
    const req$ = this.id ? this.recetaSvc.update(this.id, payload)
                         : this.recetaSvc.create(payload);

    req$.subscribe({
      next: () => {
        this.loading = false;
        this.router.navigateByUrl('/admin/receta/list');
      },
      error: (e) => {
        this.loading = false;
        this.error = 'No se pudo guardar la receta';
        console.error('RECETA SAVE ERROR =>', e);
      }
    });
  }

    
  volverAlInicio() {
    this.router.navigate(['/admin']);
  }


  // helpers fecha
  private todayISO(): string {
    const d = new Date();
    const pad = (n: number) => (n < 10 ? '0' : '') + n;
    return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
  }
  private addDaysISO(dateISO: string, days: number): string {
    const d = new Date(dateISO);
    d.setDate(d.getDate() + days);
    const pad = (n: number) => (n < 10 ? '0' : '') + n;
    return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
  }
}
