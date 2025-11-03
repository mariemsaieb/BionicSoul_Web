import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ReclamationService, Reclamation } from '../../services/reclamation.service';

@Component({
  selector: 'app-admin-reclamations',
  templateUrl: './admin-reclamations.component.html',
  styleUrls: ['./admin-reclamations.component.css']
})
export class AdminReclamationsComponent implements OnInit {
  
  // Add Math property to make it available in template
  Math = Math;
  
  reclamations: Reclamation[] = [];
  isLoading = false;
  errorMessage = '';
  successMessage = '';
  
  // Pagination
  currentPage = 0;
  totalPages = 0;
  totalElements = 0;
  pageSize = 10;
  
  // Filters and search
  searchKeyword = '';
  selectedStatut = '';
  isSearching = false;
  
  // Statistics - Properly typed
  statistiques: { [key: string]: number } = {};
  showStats = true;
  
  // Status update modal
  showModal = false;
  selectedReclamation: Reclamation | null = null;
  newStatut = '';
  reponseAdmin = '';
  
  // Available statuses
  statuts = [
    { value: '', label: 'All statuses' },
    { value: 'EN_ATTENTE', label: 'Pending' },
    { value: 'EN_COURS', label: 'In Progress' },
    { value: 'RESOLUE', label: 'Resolved' },
    { value: 'FERMEE', label: 'Closed' }
  ];
  
  constructor(
    private reclamationService: ReclamationService,
    private router: Router
  ) { }
  
  ngOnInit(): void {
    this.loadReclamations();
    this.loadStatistiques();
  }
  
  /**
   * Load complaints
   */
  loadReclamations(): void {
    this.isLoading = true;
    this.errorMessage = '';
    
    let loadMethod;
    
    if (this.searchKeyword.trim()) {
      loadMethod = this.reclamationService.rechercherReclamations(this.searchKeyword, this.currentPage, this.pageSize);
    } else if (this.selectedStatut) {
      loadMethod = this.reclamationService.getReclamationsParStatut(this.selectedStatut, this.currentPage, this.pageSize);
    } else {
      loadMethod = this.reclamationService.getToutesReclamations(this.currentPage, this.pageSize);
    }
    
    loadMethod.subscribe({
      next: (response) => {
        this.isLoading = false;
        if (response.success) {
          this.reclamations = response.reclamations || [];
          this.totalPages = response.totalPages || 0;
          this.totalElements = response.totalElements || 0;
        } else {
          this.errorMessage = response.detail || 'Error loading complaints';
        }
      },
      error: (error) => {
        this.isLoading = false;
        console.error('Error:', error);
        this.errorMessage = 'An error occurred while loading complaints';
      }
    });
  }
  
  /**
   * Load statistics
   */
  loadStatistiques(): void {
    this.reclamationService.getStatistiques().subscribe({
      next: (response) => {
        if (response.success) {
          this.statistiques = response.statistiques;
        }
      },
      error: (error) => {
        console.error('Error loading statistics:', error);
      }
    });
  }
  
  /**
   * Search
   */
  onSearch(): void {
    this.currentPage = 0;
    this.selectedStatut = '';
    this.loadReclamations();
  }
  
  /**
   * Filter by status
   */
  onStatutFilter(): void {
    this.currentPage = 0;
    this.searchKeyword = '';
    this.loadReclamations();
  }
  
  /**
   * Clear all filters
   */
  clearFilters(): void {
    this.searchKeyword = '';
    this.selectedStatut = '';
    this.currentPage = 0;
    this.loadReclamations();
  }
  
  /**
   * Open status update modal
   */
  openStatusModal(reclamation: Reclamation): void {
    this.selectedReclamation = reclamation;
    this.newStatut = reclamation.statut;
    this.reponseAdmin = reclamation.reponseAdmin || '';
    this.showModal = true;
  }
  
  /**
   * Close modal
   */
  closeModal(): void {
    this.showModal = false;
    this.selectedReclamation = null;
    this.newStatut = '';
    this.reponseAdmin = '';
    this.errorMessage = '';
    this.successMessage = '';
  }
  
  /**
   * Update status
   */
  updateStatut(): void {
    if (!this.selectedReclamation || !this.newStatut) {
      return;
    }
    
    this.isLoading = true;
    
    this.reclamationService.mettreAJourStatut(
      this.selectedReclamation.id!,
      this.newStatut,
      this.reponseAdmin
    ).subscribe({
      next: (response) => {
        this.isLoading = false;
        if (response.success) {
          this.successMessage = 'Status updated successfully';
          this.closeModal();
          this.loadReclamations();
          this.loadStatistiques();
        } else {
          this.errorMessage = response.detail || 'Error updating status';
        }
      },
      error: (error) => {
        this.isLoading = false;
        console.error('Error:', error);
        this.errorMessage = 'An error occurred during the update';
      }
    });
  }
  
  /**
   * Delete a complaint
   */
  supprimerReclamation(reclamation: Reclamation): void {
    if (!confirm(`Are you sure you want to delete the complaint "${reclamation.sujet}"?`)) {
      return;
    }
    
    this.reclamationService.supprimerReclamation(reclamation.id!).subscribe({
      next: (response) => {
        if (response.success) {
          this.successMessage = 'Complaint deleted successfully';
          this.loadReclamations();
          this.loadStatistiques();
        } else {
          this.errorMessage = 'Error during deletion';
        }
      },
      error: (error) => {
        console.error('Error:', error);
        this.errorMessage = 'An error occurred during deletion';
      }
    });
  }
  
  /**
   * View complaint details
   */
  voirDetails(reclamationId: number): void {
    this.router.navigate(['/admin/reclamations', reclamationId]);
  }
  
  /**
   * Navigation
   */
  goToPage(page: number): void {
    if (page >= 0 && page < this.totalPages) {
      this.currentPage = page;
      this.loadReclamations();
    }
  }
  
  previousPage(): void {
    if (this.currentPage > 0) {
      this.currentPage--;
      this.loadReclamations();
    }
  }
  
  nextPage(): void {
    if (this.currentPage < this.totalPages - 1) {
      this.currentPage++;
      this.loadReclamations();
    }
  }
  
  /**
   * Utilities
   */
  getStatutLabel(statut: string): string {
    switch (statut) {
      case 'EN_ATTENTE':
        return 'Pending';
      case 'EN_COURS':
        return 'In Progress';
      case 'RESOLUE':
        return 'Resolved';
      case 'FERMEE':
        return 'Closed';
      default:
        return 'Unknown';
    }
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
    return date.toLocaleDateString('en-US', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }
  
  /**
   * Get status color for statistics
   */
  getStatutColor(statut: string): string {
    switch (statut) {
      case 'EN_ATTENTE':
        return '#ffc107';
      case 'EN_COURS':
        return '#17a2b8';
      case 'RESOLUE':
        return '#28a745';
      case 'FERMEE':
        return '#6c757d';
      default:
        return '#007bff';
    }
  }
  
  toggleStats(): void {
    this.showStats = !this.showStats;
  }
}