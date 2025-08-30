import { Routes } from '@angular/router';
import { roleGuard } from '../guards/role-guard';

export const medicRoutes: Routes = [
  {
    path: 'list',
    canActivate: [roleGuard],
    data: { roles: ['ROLE_ADMIN','ROLE_MEDICO'] },
    children: [
      {
        path: '',
        loadComponent: () =>
          import('../pages/medic/medic-list/medic-list')
            .then(m => m.MedicListComponent)
      },
      {
        path: 'add',
        loadComponent: () =>
          import('../pages/medic/medic-form/medic-form')
            .then(m => m.MedicFormComponent)
      },
      {
        path: 'edit/:id',
        loadComponent: () =>
          import('../pages/medic/medic-form/medic-form')
            .then(m => m.MedicFormComponent)
      }
    ]
  }
];
