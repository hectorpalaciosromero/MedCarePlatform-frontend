import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../auth/auth.service';

export const roleGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  const expectedRoles = route.data["roles"] as string[];
  const userRoles = authService.getUserRoles();

  console.log(expectedRoles, userRoles)
  if(expectedRoles.some(role => userRoles.includes(role))) {
    return true;
  }
  router.navigate(["/login"]);
  return false;
};
