import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { BehaviorSubject, Observable, throwError } from 'rxjs';
import { SocialAuthService, GoogleLoginProvider, SocialUser } from '@abacritt/angularx-social-login';
import { catchError, tap } from 'rxjs/operators';
import { Router } from '@angular/router';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private apiUrl = 'http://localhost:8089/bionicSoul/auth';
  private authStatus = new BehaviorSubject<boolean>(this.isAuthenticated());
  private profileCompleteStatus = new BehaviorSubject<boolean>(true);

  constructor(
    private http: HttpClient,
    private socialAuthService: SocialAuthService,
    private router: Router
  ) { }

  user: SocialUser | undefined;

  /**
   * Crée les headers HTTP avec le token d'authentification
   */
  private createAuthHeaders(): HttpHeaders {
    const token = this.getToken();
    let headers = new HttpHeaders({
      'Content-Type': 'application/json'
    });

    if (token) {
      headers = headers.set('Authorization', `Bearer ${token}`);
    }

    return headers;
  }

  /**
   * Crée les headers HTTP avec CORS et authentification
   */
  private createCorsAuthHeaders(): HttpHeaders {
    const token = this.getToken();
    let headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Cross-Origin-Opener-Policy': 'same-origin',
      'Cross-Origin-Embedder-Policy': 'require-corp'
    });

    if (token) {
      headers = headers.set('Authorization', `Bearer ${token}`);
    }

    return headers;
  }

  /**
   * Gère les erreurs HTTP
   */
  private handleError(error: any): Observable<never> {
    console.error('Erreur HTTP:', error);
    
    if (error.status === 401 || error.status === 403) {
      // Token expiré ou invalide
      this.logout();
      this.router.navigate(['/login']);
      return throwError('Session expirée. Veuillez vous reconnecter.');
    }
    
    if (error.error && error.error.detail) {
      return throwError(error.error.detail);
    }
    
    if (error.error && error.error.error) {
      return throwError(error.error.error);
    }
    
    return throwError('Une erreur s\'est produite. Veuillez réessayer.');
  }

  /**
   * Enregistre un utilisateur
   */
  register(user: any): Observable<any> {
    const headers = this.createCorsAuthHeaders();
    return this.http.post(`${this.apiUrl}/register`, user, { headers })
      .pipe(catchError(this.handleError.bind(this)));
  }

  /**
   * Connecte un utilisateur
   */
  login(user: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/login`, user)
      .pipe(catchError(this.handleError.bind(this)));
  }

  /**
   * Vérifie un email avec un token
   */
  verifyEmail(token: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/verify-email`, null, { 
      params: { token: token } 
    }).pipe(catchError(this.handleError.bind(this)));
  }

  /**
   * Renvoie un email de vérification
   */
  resendVerificationEmail(email: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/resend-verification`, { email: email })
      .pipe(catchError(this.handleError.bind(this)));
  }

  /**
   * Sauvegarde les données utilisateur dans le localStorage et met à jour l'état de connexion
   */
  saveUserData(token: string, role: string, firstName: string, lastName: string, userId: number, needsProfileCompletion: boolean = false): void {
    localStorage.setItem('token', token);
    localStorage.setItem('userRole', role);
    localStorage.setItem('firstName', firstName);
    localStorage.setItem('lastName', lastName);
    localStorage.setItem('userId', userId.toString());
    localStorage.setItem('needsProfileCompletion', needsProfileCompletion.toString());
    
    console.log("Données sauvegardées :", { token: token.substring(0, 20) + '...', role, firstName, lastName, userId, needsProfileCompletion });
    
    this.authStatus.next(true);
    this.profileCompleteStatus.next(!needsProfileCompletion);
  }

  /**
   * Récupère le token d'authentification
   */
  getToken(): string | null {
    return localStorage.getItem('token');
  }

  /**
   * Récupère le rôle de l'utilisateur
   */
  getUserRole(): string | null {
    return localStorage.getItem('userRole');
  }

  /**
   * Récupère l'ID de l'utilisateur
   */
  getUserId(): number | null {
    const id = localStorage.getItem('userId');
    return id ? parseInt(id, 10) : null;
  }

  /**
   * Récupère le nom complet de l'utilisateur
   */
  getUserName(): string | null {
    const firstName = localStorage.getItem('firstName');
    const lastName = localStorage.getItem('lastName');
    return firstName && lastName ? `${firstName} ${lastName}` : null;
  }

  /**
   * Vérifie si l'utilisateur a besoin de compléter son profil
   */
  needsProfileCompletion(): boolean {
    return localStorage.getItem('needsProfileCompletion') === 'true';
  }

  /**
   * Vérifie si l'utilisateur est authentifié
   */
  isAuthenticated(): boolean {
    const token = this.getToken();
    if (!token) {
      return false;
    }

    try {
      // Vérification basique de la structure du token
      const payload = JSON.parse(atob(token.split('.')[1]));
      const now = Date.now() / 1000;
      
      // Vérifier si le token n'est pas expiré
      if (payload.exp && payload.exp < now) {
        this.logout();
        return false;
      }
      
      return true;
    } catch (error) {
      console.error('Token invalide:', error);
      this.logout();
      return false;
    }
  }

  /**
   * Déconnecte l'utilisateur et supprime toutes les données du localStorage
   */
  logout(): void {
    localStorage.clear();
    this.authStatus.next(false);
    this.profileCompleteStatus.next(true);
  }

  /**
   * Connexion avec Google
   */
  signInWithGoogle(idToken: string): Observable<any> {
    const headers = this.createCorsAuthHeaders();
    return this.http.post(`${this.apiUrl}/google-login`, { token: idToken }, { headers })
      .pipe(
        tap((response: any) => {
          if (response && response.success && response.token) {
            this.saveUserData(
              response.token,
              response.role,
              response.firstName || '',
              response.lastName || '',
              response.userId,
              response.needsProfileCompletion
            );
          }
        }),
        catchError((err) => {
          console.error("Erreur lors de la connexion Google", err);
          return this.handleError(err);
        })
      );
  }

  /**
   * Met à jour le profil de l'utilisateur - CORRIGÉ
   */
  updateProfile(profileData: any): Observable<any> {
    const headers = this.createAuthHeaders();
    
    console.log('Envoi de la requête de mise à jour du profil avec headers:', headers);
    console.log('Données envoyées:', profileData);
    
    return this.http.post(`${this.apiUrl}/update-profile`, profileData, { headers })
      .pipe(
        tap((response: any) => {
          console.log('Réponse du serveur:', response);
          if (response && response.token) {
            this.saveUserData(
              response.token,
              response.role,
              response.firstName,
              response.lastName,
              response.userId,
              false
            );
          }
        }),
        catchError(this.handleError.bind(this))
      );
  }

  /**
   * Déconnexion Google
   */
  signOut(): void {
    this.socialAuthService.signOut();
    this.logout();
  }

  /**
   * Permet aux composants d'écouter l'état d'authentification
   */
  getAuthStatus(): Observable<boolean> {
    return this.authStatus.asObservable();
  }

  /**
   * Permet aux composants d'écouter l'état de complétude du profil
   */
  getProfileCompleteStatus(): Observable<boolean> {
    return this.profileCompleteStatus.asObservable();
  }

  /**
   * Récupère un utilisateur par son ID - CORRIGÉ
   */
  getUserById(userId: number): Observable<any> {
    const headers = this.createAuthHeaders();
    
    console.log('Récupération des données utilisateur avec headers:', headers);
    
    return this.http.get<any>(`${this.apiUrl}/${userId}`, { headers })
      .pipe(catchError(this.handleError.bind(this)));
  }
}