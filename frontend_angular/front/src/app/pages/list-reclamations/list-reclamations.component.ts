import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ReclamationService, Reclamation } from '../../services/reclamation.service';

@Component({
  selector: 'app-list-reclamations',
  templateUrl: './list-reclamations.component.html',
  styleUrls: ['./list-reclamations.component.css']
})
export class ListReclamationsComponent implements OnInit {
  
  // Add Math property to make it available in template
  Math = Math;
  
  reclamations: Reclamation[] = [];
  isLoading = false;
  errorMessage = '';
  
  // Pagination
  currentPage = 0;
  totalPages = 0;
  totalElements = 0;
  pageSize = 10;
  
  // Recherche
  searchKeyword = '';
  isSearching = false;
  
  constructor(
    private reclamationService: ReclamationService,
    private router: Router
  ) { }
  
  ngOnInit(): void {
    this.loadReclamations();
  }
  
  /**
   * Charger les réclamations
   */
  loadReclamations(): void {
    this.isLoading = true;
    this.errorMessage = '';
    
    const loadMethod = this.searchKeyword.trim() 
      ? this.reclamationService.rechercherReclamations(this.searchKeyword, this.currentPage, this.pageSize)
      : this.reclamationService.getMesReclamations(this.currentPage, this.pageSize);
    
    loadMethod.subscribe({
      next: (response) => {
        this.isLoading = false;
        if (response.success) {
          this.reclamations = response.reclamations || [];
          this.totalPages = response.totalPages || 0;
          this.totalElements = response.totalElements || 0;
        } else {
          this.errorMessage = response.detail || 'Erreur lors du chargement des réclamations';
        }
      },
      error: (error) => {
        this.isLoading = false;
        console.error('Erreur:', error);
        this.errorMessage = 'Une erreur s\'est produite lors du chargement des réclamations';
      }
    });
  }
  
  /**
   * Rechercher des réclamations
   */
  onSearch(): void {
    this.currentPage = 0;
    this.isSearching = true;
    this.loadReclamations();
    this.isSearching = false;
  }
  
  /**
   * Effacer la recherche
   */
  clearSearch(): void {
    this.searchKeyword = '';
    this.currentPage = 0;
    this.loadReclamations();
  }
  
  /**
   * Aller à une page
   */
  goToPage(page: number): void {
    if (page >= 0 && page < this.totalPages) {
      this.currentPage = page;
      this.loadReclamations();
    }
  }
  
  /**
   * Page précédente
   */
  previousPage(): void {
    if (this.currentPage > 0) {
      this.currentPage--;
      this.loadReclamations();
    }
  }
  
  /**
   * Page suivante
   */
  nextPage(): void {
    if (this.currentPage < this.totalPages - 1) {
      this.currentPage++;
      this.loadReclamations();
    }
  }
  
  /**
   * Voir les détails d'une réclamation
   */
  voirDetails(reclamationId: number): void {
    this.router.navigate(['/reclamations', reclamationId]);
  }
  
  /**
   * Créer une nouvelle réclamation
   */
  nouvelleReclamation(): void {
    this.router.navigate(['/reclamations/nouvelle']);
  }
  
  /**
   * Obtenir le libellé du statut
   */
  getStatutLabel(statut: string): string {
    return this.reclamationService.getStatutLabel(statut);
  }
  
  /**
   * Obtenir la classe CSS du statut
   */
  getStatutClass(statut: string): string {
    return this.reclamationService.getStatutClass(statut);
  }
  
  /**
   * Formater la date
   */
  formatDate(dateStr: string): string {
    const date = new Date(dateStr);
    return date.toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }
  
  /**
   * Rafraîchir la liste
   */
  refresh(): void {
    this.currentPage = 0;
    this.loadReclamations();
  }
  
  /**
   * Obtenir l'icône du statut
   */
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
}