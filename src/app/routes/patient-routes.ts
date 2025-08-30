import { Routes } from '@angular/router';
import { roleGuard } from '../guards/role-guard';

export const patientRoutes: Routes = [
  {
    path: 'list',
    canActivate: [roleGuard],
    data: { roles: ['ROLE_ADMIN'] },
    children: [
      {
        path: '',
        loadComponent: () =>
          import('../pages/patient/patient-list/patient-list')
            .then(m => m.PatientListComponent)
      },
      {
        path: 'add',
        loadComponent: () =>
          import('../pages/patient/patient-form/patient-form')
            .then(m => m.PatientFormComponent)
      },
      {
        path: 'edit/:id',
        loadComponent: () =>
          import('../pages/patient/patient-form/patient-form')
            .then(m => m.PatientFormComponent)
      }
    ]
  },

  {
    path: 'cita/form',
    canActivate: [roleGuard],
    data: { roles: ['ROLE_PACIENTE', 'ROLE_ADMIN'] },
    loadComponent: () =>
      import('../pages/cita/cita-form/cita-form')
        .then(m => m.CitaFormComponent)
  },

  { path: 'cita', children: (await import('./cita-routes')).citaRoutes },
];
