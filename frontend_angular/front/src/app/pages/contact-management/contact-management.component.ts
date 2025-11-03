// contact-management.component.ts
import { Component, OnInit } from '@angular/core';
import { ContactService, Contact } from '../../services/contact.service';

@Component({
  selector: 'app-contact-management',
  templateUrl: './contact-management.component.html',
  styleUrls: ['./contact-management.component.css']
})
export class ContactManagementComponent implements OnInit {
  contacts: Contact[] = [];
  paginatedContacts: Contact[] = [];
  
  // Pagination
  currentPage = 1;
  itemsPerPage = 8;
  totalPages = 0;
  pages: number[] = [];
  
  // Statistiques et filtres
  newContactsCount = 0;
  searchKeyword = '';
  selectedStatus = '';

  constructor(private contactService: ContactService) {}

  ngOnInit(): void {
    this.loadContacts();
    this.loadNewContactsCount();
  }

  loadContacts(): void {
    this.contactService.getAllContacts().subscribe(
      data => {
        this.contacts = data;
        this.applyFilters();
      },
      error => {
        console.error('Erreur lors de la récupération des contacts', error);
      }
    );
  }

  loadNewContactsCount(): void {
    this.contactService.getNewContactsCount().subscribe(
      data => {
        this.newContactsCount = data.count;
      },
      error => {
        console.error('Erreur lors de la récupération du nombre de nouveaux contacts', error);
      }
    );
  }

  applyFilters(): void {
    let filteredContacts = [...this.contacts];
    
    // Filtre par mot-clé (nom ou email)
    if (this.searchKeyword.trim()) {
      const keyword = this.searchKeyword.toLowerCase().trim();
      filteredContacts = filteredContacts.filter(contact =>
        contact.name.toLowerCase().includes(keyword) ||
        contact.email.toLowerCase().includes(keyword)
      );
    }
    
    // Filtre par statut
    if (this.selectedStatus) {
      filteredContacts = filteredContacts.filter(contact => 
        contact.status === this.selectedStatus
      );
    }
    
    // Trier par date (plus récent en premier)
    filteredContacts.sort((a, b) => {
      const dateA = new Date(a.createdAt!);
      const dateB = new Date(b.createdAt!);
      return dateB.getTime() - dateA.getTime();
    });
    
    this.contacts = filteredContacts;
    this.setupPagination();
  }

  setupPagination(): void {
    this.totalPages = Math.ceil(this.contacts.length / this.itemsPerPage);
    this.pages = Array.from({ length: this.totalPages }, (_, i) => i + 1);
    this.currentPage = 1; // Reset to first page when applying filters
    this.updatePaginatedContacts();
  }

  updatePaginatedContacts(): void {
    const startIndex = (this.currentPage - 1) * this.itemsPerPage;
    const endIndex = startIndex + this.itemsPerPage;
    this.paginatedContacts = this.contacts.slice(startIndex, endIndex);
  }

  goToPage(page: number): void {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
      this.updatePaginatedContacts();
    }
  }

  previousPage(): void {
    if (this.currentPage > 1) {
      this.currentPage--;
      this.updatePaginatedContacts();
    }
  }

  nextPage(): void {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
      this.updatePaginatedContacts();
    }
  }

  searchContacts(): void {
    this.applyFilters();
  }

  clearFilters(): void {
    this.searchKeyword = '';
    this.selectedStatus = '';
    this.loadContacts();
  }

  updateContactStatus(contact: Contact): void {
    if (contact.id && contact.status) {
      this.contactService.updateContactStatus(contact.id, contact.status).subscribe(
        response => {
          console.log('Statut du contact mis à jour avec succès', response);
          this.loadNewContactsCount(); // Mettre à jour le compteur
        },
        error => {
          console.error('Erreur lors de la mise à jour du statut du contact', error);
        }
      );
    }
  }

  deleteContact(id: number): void {
    if (confirm('Êtes-vous sûr de vouloir supprimer ce contact ?')) {
      this.contactService.deleteContact(id).subscribe(
        response => {
          console.log('Contact supprimé avec succès');
          this.loadContacts();
          this.loadNewContactsCount();
          // Ajuster la page courante si nécessaire
          if (this.paginatedContacts.length === 1 && this.currentPage > 1) {
            this.currentPage--;
          }
        },
        error => {
          console.error('Erreur lors de la suppression du contact', error);
        }
      );
    }
  }

  getStatusBadgeClass(status: string): string {
    switch (status) {
      case 'NEW': return 'badge-warning';
      case 'READ': return 'badge-info';
      case 'REPLIED': return 'badge-success';
      case 'CLOSED': return 'badge-secondary';
      default: return 'badge-light';
    }
  }

  getStatusText(status: string): string {
    switch (status) {
      case 'NEW': return 'Nouveau';
      case 'READ': return 'Lu';
      case 'REPLIED': return 'Répondu';
      case 'CLOSED': return 'Fermé';
      default: return status;
    }
  }

  // Méthode pour accéder à Math dans le template
  getMathMin(a: number, b: number): number {
    return Math.min(a, b);
  }
}