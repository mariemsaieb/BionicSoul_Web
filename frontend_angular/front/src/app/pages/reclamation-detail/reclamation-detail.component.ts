import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ReclamationService, Reclamation } from '../../services/reclamation.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-reclamation-detail',
  templateUrl: './reclamation-detail.component.html',
  styleUrls: ['./reclamation-detail.component.css']
})
export class ReclamationDetailComponent implements OnInit {
  
  reclamation: Reclamation | null = null;
  isLoading = false;
  errorMessage = '';
  isAdmin = false;
  
  // Modal de mise à jour (pour admin)
  showModal = false;
  newStatut = '';
  reponseAdmin = '';
  isUpdating = false;
  
  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private reclamationService: ReclamationService,
    private authService: AuthService
  ) { }
  
  ngOnInit(): void {
    this.isAdmin = this.authService.getUserRole() === 'ROLE_ADMIN';
    
    this.route.params.subscribe(params => {
      const id = +params['id'];
      if (id) {
        this.loadReclamation(id);
      }
    });
  }
  
  /**
   * Charger les détails de la réclamation
   */
  loadReclamation(id: number): void {
    this.isLoading = true;
    this.errorMessage = '';
    
    this.reclamationService.getReclamationById(id).subscribe({
      next: (response) => {
        this.isLoading = false;
        if (response.success && response.reclamation) {
          this.reclamation = response.reclamation;
        } else {
          this.errorMessage = response.detail || 'Réclamation non trouvée';
        }
      },
      error: (error) => {
        this.isLoading = false;
        console.error('Erreur:', error);
        if (error.status === 403) {
          this.errorMessage = 'Vous n\'avez pas l\'autorisation d\'accéder à cette réclamation';
        } else if (error.status === 404) {
          this.errorMessage = 'Réclamation non trouvée';
        } else {
          this.errorMessage = 'Une erreur s\'est produite lors du chargement de la réclamation';
        }
      }
    });
  }
  
  /**
   * Retourner à la liste
   */
  retourListe(): void {
    if (this.isAdmin) {
      this.router.navigate(['/admin/reclamations']);
    } else {
      this.router.navigate(['/reclamations']);
    }
  }
  
  /**
   * Ouvrir le modal de mise à jour (admin)
   */
  openUpdateModal(): void {
    if (!this.reclamation) return;
    
    this.newStatut = this.reclamation.statut;
    this.reponseAdmin = this.reclamation.reponseAdmin || '';
    this.showModal = true;
  }
  
  /**
   * Fermer le modal
   */
  closeModal(): void {
    this.showModal = false;
    this.newStatut = '';
    this.reponseAdmin = '';
  }
  
  /**
   * Mettre à jour le statut
   */
  updateStatut(): void {
    if (!this.reclamation || !this.newStatut) return;
    
    this.isUpdating = true;
    
    this.reclamationService.mettreAJourStatut(
      this.reclamation.id!,
      this.newStatut,
      this.reponseAdmin
    ).subscribe({
      next: (response) => {
        this.isUpdating = false;
        if (response.success && response.reclamation) {
          this.reclamation = response.reclamation;
          this.closeModal();
        } else {
          this.errorMessage = response.detail || 'Erreur lors de la mise à jour';
        }
      },
      error: (error) => {
        this.isUpdating = false;
        console.error('Erreur:', error);
        this.errorMessage = 'Une erreur s\'est produite lors de la mise à jour';
      }
    });
  }
  
  /**
   * Utilitaires
   */
  getStatutLabel(statut: string): string {
    return this.reclamationService.getStatutLabel(statut);
  }
  
  getStatutClass(statut: string): string {
    return this.reclamationService.getStatutClass(statut);
  }
  
  getStatutIcon(statut: string): string {
    switch (statut) {
      case 'EN_ATTENTE':
        return 'fas fa-clock';
      case 'EN_COURS':
        return 'fas fa-cog fa-spin';
      case 'RESOLUE':
        return 'fas fa-check-circle';
      case 'FERMEE':
        return 'fas fa-times-circle';
      default:
        return 'fas fa-question-circle';
    }
  }
  
  formatDate(dateStr: string): string {
    const date = new Date(dateStr);
    return date.toLocaleDateString('fr-FR', {
      weekday: 'long',
      day: '2-digit',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }
  
  /**
   * Ouvrir l'image en plein écran
   */
  openImageFullscreen(imageUrl: string): void {
    window.open('http://localhost:8089/bionicSoul' + imageUrl, '_blank');
  }
}
