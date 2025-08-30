import { Routes } from '@angular/router';
import { roleGuard } from '../guards/role-guard';

export const alergiaRoutes: Routes = [
  {
    path: 'list',
    canActivate: [roleGuard],
    data: { roles: ['ROLE_ADMIN'] },
    children: [
      {
        path: '',
        loadComponent: () =>
          import('../pages/alergia/alergia-list/alergia-list')
            .then(m => m.AlergiaListComponent)
      },
      {
        path: 'add',
        loadComponent: () =>
          import('../pages/alergia/alergia-form/alergia-form')
            .then(m => m.AlergiaFormComponent)
      },
      {
        path: 'edit/:id',
        loadComponent: () =>
          import('../pages/alergia/alergia-form/alergia-form')
            .then(m => m.AlergiaFormComponent)
      }
    ]
  }
];
