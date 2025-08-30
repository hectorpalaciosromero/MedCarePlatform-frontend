import { Routes } from '@angular/router';
import { roleGuard } from '../guards/role-guard';

export const adminRoutes: Routes = [
  {
    path: 'admin',
    loadComponent: () => import('../pages/admin/admin-shell').then(m => m.AdminShell), 
    canActivate: [roleGuard],
    data: { roles: ['ROLE_ADMIN'] },
    children: [
      { path: '', loadComponent: () => import('../pages/admin/admin').then(m => m.Admin) }, 
      { path: 'patient', children: (await import('./patient-routes')).patientRoutes },
      { path: 'medic',   children: (await import('./medic-routes')).medicRoutes },
      { path: 'cita',    children: (await import('./cita-routes')).citaRoutes },
      { path: 'receta',  children: (await import('./receta-routes')).recetaRoutes},
      {path: 'medicamento',  children: (await import('./medicamento-routes')).medicamentoRoutes},
      {path: 'expediente-medico',  children: (await import('./expediente-medico-routes')).expedienteMedicoRoutes},
      {path: 'entrada-expediente',  children: (await import('./entrada-expediente-routes')).entradaExpedienteRoutes},
      {path: 'alergia',  children: (await import('./alergia-routes')).alergiaRoutes},
    ]
  }
];
