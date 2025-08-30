import { Routes } from '@angular/router';
import { roleGuard } from '../guards/role-guard';

export const expedienteMedicoRoutes: Routes = [
  {
    path: 'list',
    canActivate: [roleGuard],
    data: { roles: ['ROLE_ADMIN', 'ROLE_MEDICO'] },
    children: [
      {
        path: '',
        loadComponent: () =>
          import('../pages/expediente-medico/expediente-medico-list/expediente-medico-list')
            .then(m => m.ExpedienteListComponent),
      },
      {
        path: 'add',
        loadComponent: () =>
          import('../pages/expediente-medico/expediente-medico-form/expediente-medico-form')
            .then(m => m.ExpedienteFormComponent),
      },
      {
        path: 'edit/:id',
        loadComponent: () =>
          import('../pages/expediente-medico/expediente-medico-form/expediente-medico-form')
            .then(m => m.ExpedienteFormComponent),
      },
    ],
  },
];
