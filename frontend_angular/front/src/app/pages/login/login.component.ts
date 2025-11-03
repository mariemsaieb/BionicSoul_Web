import { Component, AfterViewInit, OnInit } from '@angular/core';
import { AuthService } from 'src/app/services/auth.service';
import { Router, ActivatedRoute } from '@angular/router';

interface GoogleResponse {
  credential: string;
}

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent implements AfterViewInit, OnInit {
  user = { email: '', password: '' };
  successMessage: string = '';
  errorMessage: string = '';
  isLoading: boolean = false;
  showResendEmail: boolean = false;

  constructor(
    private authService: AuthService, 
    private router: Router,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    // Récupérer le message depuis les paramètres de route
    this.route.queryParams.subscribe(params => {
      if (params['message']) {
        this.successMessage = params['message'];
      }
    });
  }

  ngAfterViewInit(): void {
    google.accounts.id.initialize({
      client_id: '602422834073-9q908hecoq31ko6oqe4unel1lodm3b6m.apps.googleusercontent.com',
      callback: (response: GoogleResponse) => this.handleGoogleResponse(response),
    });

    google.accounts.id.renderButton(
      document.getElementById("google-signin-button"),
      {
        theme: "outline",
        size: "large",
      }
    );
  }

  handleGoogleResponse(response: GoogleResponse) {
    const idToken = response.credential;
    this.isLoading = true;
    
    this.authService.signInWithGoogle(idToken).subscribe({
      next: (response) => {
        this.isLoading = false;
        if (response.success) {
          this.successMessage = '✅ Connexion Google réussie !';
          
          if (response.needsProfileCompletion) {
            setTimeout(() => this.router.navigate(['/complete-profile']), 2000);
          } else {
            setTimeout(() => this.redirectUser(response.role), 2000);
          }
        }
      },
      error: (error) => {
        this.isLoading = false;
        this.errorMessage = '❌ ' + (error.error?.detail || 'Erreur lors de la connexion avec Google');
      }
    });
  }

  onSubmit() {
    this.successMessage = '';
    this.errorMessage = '';
    this.showResendEmail = false;
    this.isLoading = true;

    // Validation côté client
    if (!this.validateForm()) {
      this.isLoading = false;
      return;
    }

    this.authService.login(this.user).subscribe({
      next: (response) => {
        this.isLoading = false;
        if (response?.success && response?.token && response?.role) {
          this.authService.saveUserData(
            response.token, 
            response.role, 
            response.firstName, 
            response.lastName, 
            response.userId
          );
          this.successMessage = '✅ Connexion réussie ! Redirection en cours...';
          setTimeout(() => this.redirectUser(response.role), 2000);
        }
      },
      error: (error) => {
        this.isLoading = false;
        console.error('Erreur de connexion:', error);
        
        if (error.error?.error) {
          this.errorMessage = '❌ ' + error.error.detail;
          
          // Afficher le bouton de renvoi d'email si le problème est la vérification
          if (error.error.error === 'EMAIL_NON_VERIFIE') {
            this.showResendEmail = true;
          }
        } else {
          this.errorMessage = '❌ Erreur de connexion. Veuillez réessayer.';
        }
      }
    });
  }

  private validateForm(): boolean {
    // Validation email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!this.user.email || !emailRegex.test(this.user.email)) {
      this.errorMessage = "Veuillez entrer une adresse email valide !";
      return false;
    }

    // Validation mot de passe
    if (!this.user.password || this.user.password.length < 6) {
      this.errorMessage = "Le mot de passe est requis !";
      return false;
    }

    return true;
  }

  resendVerificationEmail() {
    if (!this.user.email) {
      this.errorMessage = "Veuillez entrer votre adresse email";
      return;
    }

    this.isLoading = true;
    this.authService.resendVerificationEmail(this.user.email).subscribe({
      next: (response) => {
        this.isLoading = false;
        if (response.success) {
          this.successMessage = '✅ ' + response.detail;
          this.showResendEmail = false;
          this.errorMessage = '';
        }
      },
      error: (error) => {
        this.isLoading = false;
        this.errorMessage = '❌ ' + (error.error?.detail || 'Erreur lors du renvoi de l\'email');
      }
    });
  }

  private redirectUser(role: string) {
    if (role === 'ROLE_CLIENT') {
      this.router.navigate(['/home']);
    } else if (role === 'ROLE_ADMIN') {
      this.router.navigate(['/dashboard']);
    } else {
      this.errorMessage = 'Rôle utilisateur inconnu.';
      console.error('Rôle inconnu:', role);
    }
  }
}