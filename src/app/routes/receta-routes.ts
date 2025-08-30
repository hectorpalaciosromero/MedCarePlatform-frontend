import { Routes } from '@angular/router';
import { roleGuard } from '../guards/role-guard';

export const recetaRoutes: Routes = [
  {
    path: 'list',
    canActivate: [roleGuard],
    data: { roles: ['ROLE_ADMIN', 'ROLE_MEDICO'] }, 
    children: [
      {
        path: '',
        loadComponent: () =>
          import('../pages/receta/receta-list/receta-list')
            .then(m => m.RecetaListComponent),
      },
      {
        path: 'add',
        loadComponent: () =>
          import('../pages/receta/receta-form/receta-form')
            .then(m => m.RecetaFormComponent),
      },
      {
        path: 'edit/:id',
        loadComponent: () =>
          import('../pages/receta/receta-form/receta-form')
            .then(m => m.RecetaFormComponent),
      },
    ],
  },
];
