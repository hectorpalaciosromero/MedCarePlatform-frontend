import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators, AbstractControl, ValidationErrors } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../../environments/environment';
import { CitaCreate, EstadoCita, SlotDTO } from '../../../interfaces/cita';
import { HorarioService } from '../../../services/horario.service';
import { CitaService } from '../../../services/cita.service';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';

function dateNotPast(control: AbstractControl): ValidationErrors | null {
  const v = control.value;
  if (!v) return null;
  const today = new Date(); today.setHours(0,0,0,0);
  const d = new Date(v);    d.setHours(0,0,0,0);
  return d >= today ? null : { pastDate: true };
}

@Component({
  selector: 'app-cita-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './cita-form.html',
  styleUrls: ['./cita-form.css']
})
export class CitaFormComponent {
  private fb = inject(FormBuilder);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private http = inject(HttpClient);
  private horarioSrv = inject(HorarioService);
  private citaSrv = inject(CitaService);

  id: number | null = null;
  loading = false;
  error = '';

  estados = [EstadoCita.PROGRAMADA, EstadoCita.CANCELADA, EstadoCita.COMPLETADA];

  pacientes: Array<{ id:number; nombre:string; apellido?:string }> = [];
  medicos:   Array<{ id:number; nombre:string; apellido?:string; tarifaConsulta?:number|null }> = [];

  trackSlot = (_: number, s: SlotDTO) => s.hora;

  slots: SlotDTO[] = [];

  form = this.fb.group({
    pacienteId: [null as number | null, Validators.required],
    medicoId:   [null as number | null, Validators.required],
    fecha:      ['', [Validators.required, dateNotPast]],
    hora:       ['', Validators.required],
    estado:     [EstadoCita.PROGRAMADA, Validators.required],
    motivo:     [''],
    tarifaAplicada: [null as number | null, [Validators.min(0)]],
  });

  private base = (environment as any).api ?? (environment as any).apiUrl;

  ngOnInit() {
    // Catálogos
    this.http.get<any[]>(`${this.base}/api/pacientes`)
      .subscribe(p => this.pacientes = (p || []).map(x => ({ id:x.id, nombre:x.nombre, apellido:x.apellido })));

    this.http.get<any[]>(`${this.base}/api/medicos`)
      .subscribe(m => this.medicos = (m || []).map(x => ({
        id:x.id, nombre:x.nombre, apellido:x.apellido, tarifaConsulta:x.tarifaConsulta ?? null
      })));

    // ¿Edición?
    const rawId = this.route.snapshot.paramMap.get('id');
    this.id = rawId ? Number(rawId) : null;
    if (this.id) this.cargar(this.id);

    // Sugerir tarifa al cambiar de médico
    this.form.get('medicoId')!.valueChanges.subscribe(mid => {
      const med = this.medicos.find(m => m.id === Number(mid));
      if (med && med.tarifaConsulta != null) {
        this.form.patchValue({ tarifaAplicada: med.tarifaConsulta }, { emitEvent: false });
      }
    });

    // Cargar slots cuando cambien médico o fecha (con pequeño debounce)
    this.form.get('medicoId')!.valueChanges
      .pipe(debounceTime(50), distinctUntilChanged())
      .subscribe(() => this.loadSlots());

    this.form.get('fecha')!.valueChanges
      .pipe(debounceTime(50), distinctUntilChanged())
      .subscribe(() => this.loadSlots());
  }

  cargar(id: number) {
    this.loading = true; this.error = '';
    this.citaSrv.get(id).subscribe({
      next: (c) => {
        this.form.patchValue({
          pacienteId: c.pacienteId,
          medicoId:   c.medicoId,
          fecha: (c.fecha || '').substring(0,10),
          hora:  (c.hora  || '').substring(0,5),
          estado: (c.estado as EstadoCita) || EstadoCita.PROGRAMADA,
          motivo: c.motivo || '',
          tarifaAplicada: c.tarifaAplicada ?? null
        }, { emitEvent: true });
        this.loading = false;
        this.loadSlots();
      },
      error: (err) => { this.error = err?.error?.message || 'No se pudo cargar la cita'; this.loading = false; }
    });
  }

  loadSlots() {
    const medicoId = Number(this.form.value.medicoId);
    const fecha = this.form.value.fecha;
    if (!medicoId || !fecha) { this.slots = []; this.form.patchValue({ hora: '' }, { emitEvent:false }); return; }

    this.horarioSrv.getSlots(medicoId, fecha, 30).subscribe({
      next: slots => {
        this.slots = (slots || []).slice().sort((a,b) => a.hora.localeCompare(b.hora));
        const sel = this.form.value.hora;
        if (!sel || !this.slots.some(s => s.hora === sel && s.disponible)) {
          this.form.patchValue({ hora: '' }, { emitEvent:false });
        }
      },
      error: _ => this.slots = []
    });
  }

  save() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }

    const v = this.form.value;
    const body: CitaCreate = {
      pacienteId: Number(v.pacienteId),
      medicoId:   Number(v.medicoId),
      fecha:      this.form.value.fecha!,   
      hora:       String(v.hora),   
      estado:     (v.estado as EstadoCita) || EstadoCita.PROGRAMADA,
      motivo:     v.motivo || null,
      tarifaAplicada: v.tarifaAplicada != null ? Number(v.tarifaAplicada) : null
    };

    // Seguridad extra: sólo permitir horas disponibles
    const slot = this.slots.find(s => s.hora === body.hora);
    if (!slot || !slot.disponible) { alert('Selecciona una hora disponible.'); return; }

    this.loading = true; this.error = '';
    const req$ = this.id ? this.citaSrv.update(this.id, body) : this.citaSrv.create(body);
    req$.subscribe({
      next: _ => { this.loading = false; this.router.navigate(['/admin/cita/list']); },
      error: err => {
        this.loading = false;
        this.error = typeof err?.error === 'string'
          ? err.error
          : (err?.error?.message || 'No se pudo guardar');
      }
    });
  }
  volverAlInicio() {
    this.router.navigate(['/admin']);
  } 

  cancel() { this.router.navigate(['/admin/cita/list']); }
}
