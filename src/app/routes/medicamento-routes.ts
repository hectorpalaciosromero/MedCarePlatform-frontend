import { Routes } from '@angular/router';
import { roleGuard } from '../guards/role-guard';

export const medicamentoRoutes: Routes = [
    { path: '', redirectTo: 'list', pathMatch: 'full' },
  {
    path: 'list',
    canActivate: [roleGuard],
    data: { roles: ['ROLE_ADMIN', 'ROLE_MEDICO'] },
    children: [
      {
        path: '',
        loadComponent: () =>
          import('../pages/medicamento/medicamento-list/medicamento-list')
            .then(m => m.MedicamentoListComponent),
      },
      {
        path: 'add',
        loadComponent: () =>
          import('../pages/medicamento/medicamento-form/medicamento-form')
            .then(m => m.MedicamentoFormComponent),
      },
      {
        path: 'edit/:id',
        loadComponent: () =>
          import('../pages/medicamento/medicamento-form/medicamento-form')
            .then(m => m.MedicamentoFormComponent),
      },
    ],
  },
];
