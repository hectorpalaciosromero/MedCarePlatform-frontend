import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../auth/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
   templateUrl: './login.html',
})
export class LoginComponent {
  private auth = inject(AuthService);
  private router = inject(Router);
  username = ''; password = ''; error = '';

  submit() {
  this.auth.login(this.username, this.password).subscribe({
    next: r => {
      this.auth.setSession(r);

      const roles = this.auth.getUserRoles?.() ?? []; 
      console.log(roles.includes('ROLE_MEDICO'));
      if (roles.includes('ROLE_ADMIN')) this.router.navigate(['/admin']);
      else if (roles.includes('ROLE_MEDICO')) this.router.navigate(['/medic']);
      else if (roles.includes('ROLE_PACIENTE')) this.router.navigate(['/patient']);
      else console.log(roles);
    },
    error: () => this.error = 'Usuario o contraseña incorrectos'
  });
}
}
