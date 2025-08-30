import { Routes } from '@angular/router';
import { roleGuard } from '../guards/role-guard';

export const entradaExpedienteRoutes: Routes = [
  {
    path: 'list',
    canActivate: [roleGuard],
    data: { roles: ['ROLE_ADMIN', 'ROLE_MEDICO'] },
    children: [
      {
        path: '',
        loadComponent: () =>
          import('../pages/entrada-expediente/entrada-expediente-list/entrada-expediente-list')
            .then(m => m.EntradaExpedienteListComponent),
      },
      {
        path: 'add',
        loadComponent: () =>
          import('../pages/entrada-expediente/entrada-expediente-form/entrada-expediente-form')
            .then(m => m.EntradaExpedienteFormComponent),
      },
      {
        path: 'edit/:id',
        loadComponent: () =>
          import('../pages/entrada-expediente/entrada-expediente-form/entrada-expediente-form')
            .then(m => m.EntradaExpedienteFormComponent),
      },
    ],
  },
];
