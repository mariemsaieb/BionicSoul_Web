import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { ReclamationService, ReclamationRequest } from '../../services/reclamation.service';

@Component({
  selector: 'app-create-reclamation',
  templateUrl: './create-reclamation.component.html',
  styleUrls: ['./create-reclamation.component.css']
})
export class CreateReclamationComponent {
  
  reclamation: ReclamationRequest = {
    sujet: '',
    description: ''
  };
  
  selectedImage: File | null = null;
  imagePreview: string | null = null;
  isLoading = false;
  errorMessage = '';
  successMessage = '';
  
  constructor(
    private reclamationService: ReclamationService,
    private router: Router
  ) { }
  
  /**
   * Gérer la sélection d'image
   */
  onImageSelect(event: any): void {
    const file = event.target.files[0];
    if (file) {
      // Vérifier le type de fichier
      if (!file.type.startsWith('image/')) {
        this.errorMessage = 'Veuillez sélectionner un fichier image valide';
        return;
      }
      
      // Vérifier la taille (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        this.errorMessage = 'L\'image ne doit pas dépasser 5MB';
        return;
      }
      
      this.selectedImage = file;
      this.errorMessage = '';
      
      // Créer un aperçu
      const reader = new FileReader();
      reader.onload = (e: any) => {
        this.imagePreview = e.target.result;
      };
      reader.readAsDataURL(file);
    }
  }
  
  /**
   * Supprimer l'image sélectionnée
   */
  removeImage(): void {
    this.selectedImage = null;
    this.imagePreview = null;
    
    // Reset l'input file
    const fileInput = document.getElementById('image') as HTMLInputElement;
    if (fileInput) {
      fileInput.value = '';
    }
  }
  
  /**
   * Soumettre la réclamation
   */
  onSubmit(): void {
    this.errorMessage = '';
    this.successMessage = '';
    
    // Validation
    if (!this.reclamation.sujet.trim()) {
      this.errorMessage = 'Le sujet est obligatoire';
      return;
    }
    
    if (!this.reclamation.description.trim()) {
      this.errorMessage = 'La description est obligatoire';
      return;
    }
    
    this.isLoading = true;
    
    const reclamationData: ReclamationRequest = {
      sujet: this.reclamation.sujet.trim(),
      description: this.reclamation.description.trim(),
      image: this.selectedImage || undefined
    };
    
    this.reclamationService.creerReclamation(reclamationData).subscribe({
      next: (response) => {
        this.isLoading = false;
        if (response.success) {
          this.successMessage = 'Réclamation créée avec succès !';
          
          // Rediriger vers la liste des réclamations après 2 secondes
          setTimeout(() => {
            this.router.navigate(['/reclamations']);
          }, 2000);
        } else {
          this.errorMessage = response.detail || 'Erreur lors de la création de la réclamation';
        }
      },
      error: (error) => {
        this.isLoading = false;
        console.error('Erreur:', error);
        if (error.error && error.error.detail) {
          this.errorMessage = error.error.detail;
        } else {
          this.errorMessage = 'Une erreur s\'est produite lors de la création de la réclamation';
        }
      }
    });
  }
  
  /**
   * Annuler et retourner à la liste
   */
  cancel(): void {
    this.router.navigate(['/reclamations']);
  }
}