
// auth.guard.ts
import { Injectable } from '@angular/core';
import { CanActivate, ActivatedRouteSnapshot, RouterStateSnapshot, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

@Injectable({
  providedIn: 'root'
})
export class AuthGuard implements CanActivate {

  constructor(private authService: AuthService, private router: Router) { }

  canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): boolean {
    if (this.authService.isAuthenticated()) {
      // Vérifier si l'utilisateur doit compléter son profil
      if (this.authService.needsProfileCompletion && 
          this.authService.needsProfileCompletion() && 
          state.url !== '/complete-profile') {
        this.router.navigate(['/complete-profile']);
        return false;
      }
      
      const requiredRole = route.data['role'];
      if (requiredRole && this.authService.getUserRole() !== requiredRole) {
        // Rediriger selon le rôle de l'utilisateur
        if (this.authService.getUserRole() === 'ROLE_ADMIN') {
          this.router.navigate(['/admin/reclamations']);
        } else {
          this.router.navigate(['/reclamations']);
        }
        return false;
      }
      
      return true;
    }
    
    // Rediriger vers la page de connexion si l'utilisateur n'est pas authentifié
    this.router.navigate(['/login']);
    return false;
  }
}