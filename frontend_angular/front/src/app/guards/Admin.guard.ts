// admin.guard.ts
import { Injectable } from '@angular/core';
import { CanActivate, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

@Injectable({
  providedIn: 'root'
})
export class AdminGuard implements CanActivate {
  
  constructor(private authService: AuthService, private router: Router) { }
  
  canActivate(): boolean {
    if (!this.authService.isAuthenticated()) {
      this.router.navigate(['/login']);
      return false;
    }

    const userRole = this.authService.getUserRole();
    
    if (userRole === 'ROLE_ADMIN') {
      return true;
    } else {
      // Rediriger vers la page des réclamations client si ce n'est pas un admin
      this.router.navigate(['/reclamations']);
      return false;
    }
  }
}