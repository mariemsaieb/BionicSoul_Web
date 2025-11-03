import { Injectable } from '@angular/core';
import { CanActivate, ActivatedRouteSnapshot, RouterStateSnapshot, Router } from '@angular/router';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root'
})
export class AuthGuardService implements CanActivate {

  constructor(private authService: AuthService, private router: Router) { }

  canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): boolean {
    if (this.authService.isAuthenticated()) {
      // Vérifier si l'utilisateur doit compléter son profil
      if (this.authService.needsProfileCompletion() && state.url !== '/complete-profile') {
        // Rediriger vers la page de complétion de profil si nécessaire
        this.router.navigate(['/complete-profile']);
        return false;
      }
      
      const requiredRole = route.data['role'];
      if (requiredRole && this.authService.getUserRole() !== requiredRole) {
        // Rediriger vers la page d'accueil si l'utilisateur n'a pas le rôle requis
        this.router.navigate(['/home']);
        return false;
      }
      
      return true;
    }
    
    // Rediriger vers la page de connexion si l'utilisateur n'est pas authentifié
    this.router.navigate(['/login']);
    return false;
  }
}