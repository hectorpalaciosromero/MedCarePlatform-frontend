import { Routes } from '@angular/router';
import { adminRoutes } from './routes/admin-routes';
import { patientRoutes } from './routes/patient-routes';
import { medicRoutes } from './routes/medic-routes';

export const routes: Routes = [
  { path: '', redirectTo: 'admin', pathMatch: 'full' },
  { path: 'login',    loadComponent: () => import('./pages/auth/login').then(m => m.LoginComponent) },
  { path: 'register', loadComponent: () => import('./pages/auth/register').then(m => m.RegisterComponent) },
  ...adminRoutes,
  {
  path: 'patient',
  loadComponent: () =>
    import('./pages/patient/patient').then(m => m.Patient),
  children: patientRoutes 
},
{
  path: 'medic',
  loadComponent: () =>
    import('./pages/medic/medic').then(m => m.Medic),
  children: medicRoutes 
},
  { path: '**', redirectTo: 'admin' }
];

