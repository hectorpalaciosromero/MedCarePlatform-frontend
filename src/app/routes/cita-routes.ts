import { Routes } from '@angular/router';
import { roleGuard } from '../guards/role-guard';

export const citaRoutes: Routes = [
  {
    path: 'list',
    canActivate: [roleGuard],
    data: { roles: ['ROLE_ADMIN'] },
    children: [
      {
        path: '',
        loadComponent: () =>
          import('../pages/cita/cita-list/cita-list')
            .then(m => m.CitaListComponent),
      },
      {
        path: 'add',
        loadComponent: () =>
          import('../pages/cita/cita-form/cita-form')
            .then(m => m.CitaFormComponent),
      },
      {
        path: 'edit/:id',
        loadComponent: () =>
          import('../pages/cita/cita-form/cita-form')
            .then(m => m.CitaFormComponent),
      },
    ],
  },
];