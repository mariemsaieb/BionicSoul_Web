import { Component } from '@angular/core';
import { AuthService } from 'src/app/services/auth.service';
import { Router } from '@angular/router';

interface Country {
  code: string;
  name: string;
  dialCode: string;
}

@Component({
  selector: 'app-signup',
  templateUrl: './signup.component.html',
  styleUrls: ['./signup.component.css']
})
export class SignupComponent {
  user = {
    nom: '',
    prenom: '',
    email: '',
    password: '',
    indicatifPays: '+216',
    numero: '',
    adresse: '',
    codePostal: '',
    ville: '',
    pays: 'Tunisie',
    role: 'ROLE_CLIENT'
  };
  
  confirmPassword: string = '';
  successMessage: string = '';
  errorMessage: string = '';
  isLoading: boolean = false;


 // Liste des pays avec indicatifs
countries: Country[] = [
  { code: 'TN', name: 'Tunisie', dialCode: '+216' },
  { code: 'FR', name: 'France', dialCode: '+33' },
  { code: 'DE', name: 'Allemagne', dialCode: '+49' },
  { code: 'IT', name: 'Italie', dialCode: '+39' },
  { code: 'ES', name: 'Espagne', dialCode: '+34' },
  { code: 'GB', name: 'Royaume-Uni', dialCode: '+44' },
  { code: 'US', name: 'États-Unis', dialCode: '+1' },
  { code: 'CA', name: 'Canada', dialCode: '+1' },
  { code: 'MA', name: 'Maroc', dialCode: '+212' },
  { code: 'DZ', name: 'Algérie', dialCode: '+213' },
  { code: 'LY', name: 'Libye', dialCode: '+218' },
  { code: 'EG', name: 'Égypte', dialCode: '+20' },

  // 🌍 Ajout pays du Golfe
  { code: 'QA', name: 'Qatar', dialCode: '+974' },
  { code: 'AE', name: 'Émirats Arabes Unis', dialCode: '+971' },
  { code: 'SA', name: 'Arabie Saoudite', dialCode: '+966' },
  { code: 'KW', name: 'Koweït', dialCode: '+965' },
  { code: 'OM', name: 'Oman', dialCode: '+968' },
  { code: 'BH', name: 'Bahreïn', dialCode: '+973' },

  // 🌍 Autres pays populaires
  { code: 'TR', name: 'Turquie', dialCode: '+90' },
  { code: 'IN', name: 'Inde', dialCode: '+91' },
  { code: 'CN', name: 'Chine', dialCode: '+86' },
  { code: 'JP', name: 'Japon', dialCode: '+81' },
  { code: 'KR', name: 'Corée du Sud', dialCode: '+82' },
  { code: 'BR', name: 'Brésil', dialCode: '+55' },
  { code: 'RU', name: 'Russie', dialCode: '+7' },
  { code: 'AU', name: 'Australie', dialCode: '+61' }
];

  constructor(private authService: AuthService, private router: Router) {}

  onSubmit(): void {
    this.successMessage = '';
    this.errorMessage = '';
    this.isLoading = true;

    // Validations côté client
    if (!this.validateForm()) {
      this.isLoading = false;
      return;
    }

    this.authService.register(this.user).subscribe({
      next: (response) => {
        this.isLoading = false;
        if (response.success) {
          this.successMessage = "✅ " + response.detail;
          setTimeout(() => {
            this.router.navigate(['/login'], { 
              queryParams: { message: 'Vérifiez votre email avant de vous connecter' }
            });
          }, 3000);
        }
      },
      error: (error) => {
        this.isLoading = false;
        console.error("Erreur d'inscription :", error);

        if (error.error?.error) {
          this.errorMessage = "❌ " + error.error.detail;
        } else {
          this.errorMessage = "❌ Échec de l'inscription. Veuillez réessayer !";
        }
      }
    });
  }

  private validateForm(): boolean {
    // Validation nom
    if (!this.user.nom || this.user.nom.trim().length < 2) {
      this.errorMessage = "Le nom doit contenir au moins 2 caractères !";
      return false;
    }

    // Validation prénom
    if (!this.user.prenom || this.user.prenom.trim().length < 2) {
      this.errorMessage = "Le prénom doit contenir au moins 2 caractères !";
      return false;
    }

    // Validation email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!this.user.email || !emailRegex.test(this.user.email)) {
      this.errorMessage = "Veuillez entrer une adresse email valide !";
      return false;
    }

    // Validation mot de passe
    if (!this.user.password || this.user.password.length < 8) {
      this.errorMessage = "Le mot de passe doit contenir au moins 8 caractères !";
      return false;
    }

    // Validation confirmation mot de passe
    if (this.user.password !== this.confirmPassword) {
      this.errorMessage = "Les mots de passe ne correspondent pas !";
      return false;
    }

    // Validation numéro de téléphone (optionnel mais si renseigné doit être valide)
    if (this.user.numero && this.user.numero.trim() !== '') {
      const phoneRegex = /^[0-9]{8,15}$/;
      if (!phoneRegex.test(this.user.numero.replace(/\s/g, ''))) {
        this.errorMessage = "Le numéro de téléphone doit contenir entre 8 et 15 chiffres !";
        return false;
      }
    }

    // Validation code postal (optionnel mais si renseigné doit être valide)
    if (this.user.codePostal && this.user.codePostal.trim() !== '') {
      const postalRegex = /^[0-9]{4,10}$/;
      if (!postalRegex.test(this.user.codePostal)) {
        this.errorMessage = "Le code postal doit contenir entre 4 et 10 chiffres !";
        return false;
      }
    }

    return true;
  }

  onCountryChange(): void {
    // Mettre à jour l'indicatif et le pays automatiquement
    const selectedCountry = this.countries.find(c => c.dialCode === this.user.indicatifPays);
    if (selectedCountry) {
      this.user.pays = selectedCountry.name;
    }
  }

  // Méthode pour formater le numéro de téléphone en temps réel
  formatPhoneNumber(): void {
    // Supprimer tous les caractères non numériques
    this.user.numero = this.user.numero.replace(/\D/g, '');
  }

  // Méthode pour formater le code postal
  formatPostalCode(): void {
    this.user.codePostal = this.user.codePostal.replace(/\D/g, '');
  }}