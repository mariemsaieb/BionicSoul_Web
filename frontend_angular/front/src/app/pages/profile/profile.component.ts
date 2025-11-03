// profile.component.ts - Version complète
import { Component, OnInit, OnDestroy } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { OrderService } from '../../services/order.service';
import { AuthService } from '../../services/auth.service';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-profile',
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.css']
})
export class ProfileComponent implements OnInit, OnDestroy {
  orders: any[] = [];
  paginatedOrders: any[] = [];
  filteredOrders: any[] = [];
  userId: number | null = null;
  user: any = null;
  selectedOrder: any = null;

  // États pour la modification du profil
  isEditingProfile = false;
  profileForm: FormGroup;
  isUpdating = false;
  isLoading = true;
  error: string | null = null;

  // Pagination
  currentPage = 1;
  itemsPerPage = 5;
  totalPages = 0;
  pages: number[] = [];

  // Filtres
  selectedStatus = '';
  sortBy = 'date_desc';

  // Subscriptions pour éviter les memory leaks
  private subscriptions = new Subscription();

  constructor(
    private orderService: OrderService,
    private authService: AuthService,
    private router: Router,
    private formBuilder: FormBuilder
  ) {
    // Initialisation du formulaire de profil
    this.profileForm = this.formBuilder.group({
      nom: ['', [Validators.required, Validators.minLength(2)]],
      prenom: ['', [Validators.required, Validators.minLength(2)]],
      numero: ['', [Validators.pattern('^[+]?[0-9\\s\\-\\(\\)]{8,}$')]],
      pays: [''],
      adresse: [''],
      codePostal: ['', [Validators.pattern('^[0-9]{4,10}$')]],
      ville: ['']
    });
  }

  ngOnInit() {
    // Debug temporaire
    console.log('=== DEBUG PROFILE COMPONENT ===');
    console.log('Token disponible:', !!this.authService.getToken());
    console.log('User ID:', this.authService.getUserId());
    console.log('Is Authenticated:', this.authService.isAuthenticated());
    
    this.checkAuthenticationAndLoadUser();
  }

  ngOnDestroy() {
    this.subscriptions.unsubscribe();
  }

  private checkAuthenticationAndLoadUser(): void {
    // Vérifier d'abord si l'utilisateur est authentifié
    if (!this.authService.isAuthenticated()) {
      this.showErrorMessage('Veuillez vous connecter pour accéder à votre profil.');
      this.router.navigate(['/login']);
      return;
    }

    const userId = this.authService.getUserId();
    
    if (!userId) {
      this.showErrorMessage('ID utilisateur non trouvé. Veuillez vous reconnecter.');
      this.authService.logout();
      this.router.navigate(['/login']);
      return;
    }

    this.userId = userId;
    this.loadUser();
  }

  loadUser(): void {
    if (!this.userId) {
      this.error = 'ID utilisateur non disponible';
      this.isLoading = false;
      return;
    }

    this.isLoading = true;
    this.error = null;

    console.log('Chargement des informations utilisateur pour l\'ID:', this.userId);

    const userSubscription = this.authService.getUserById(this.userId).subscribe({
      next: (data) => {
        console.log("Données utilisateur reçues :", data);
        this.user = data;
        this.initializeProfileForm();
        this.loadOrders();
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Erreur lors de la récupération des informations utilisateur:', error);
        this.error = typeof error === 'string' ? error : 'Erreur lors du chargement des informations utilisateur';
        this.isLoading = false;
        
        // Si c'est une erreur d'authentification, rediriger vers la page de connexion
        if (error.includes('401') || error.includes('403') || error.includes('Token')) {
          this.showErrorMessage('Session expirée. Veuillez vous reconnecter.');
          this.authService.logout();
          this.router.navigate(['/login']);
        }
      }
    });

    this.subscriptions.add(userSubscription);
  }

  private initializeProfileForm(): void {
    if (this.user) {
      this.profileForm.patchValue({
        nom: this.user.nom || '',
        prenom: this.user.prenom || '',
        numero: this.user.numero || '',
        pays: this.user.pays || '',
        adresse: this.user.adresse || '',
        codePostal: this.user.codePostal || '',
        ville: this.user.ville || ''
      });
    }
  }

  enableEditMode(): void {
    this.isEditingProfile = true;
    this.initializeProfileForm();
  }

  cancelEdit(): void {
    this.isEditingProfile = false;
    this.initializeProfileForm(); // Réinitialiser le formulaire
  }

  updateProfile(): void {
    if (!this.profileForm.valid || this.isUpdating || !this.userId) {
      if (!this.profileForm.valid) {
        this.markFormGroupTouched(this.profileForm);
        this.showErrorMessage('Veuillez corriger les erreurs dans le formulaire');
      }
      return;
    }

    this.isUpdating = true;
    const profileData = {
      ...this.sanitizeProfileData(this.profileForm.value),
      id: this.userId
    };

    console.log('Données du profil à mettre à jour:', profileData);

    const updateSubscription = this.authService.updateProfile(profileData).subscribe({
      next: (response) => {
        console.log('Réponse de la mise à jour:', response);
        // Mise à jour locale des données utilisateur
        this.user = { ...this.user, ...profileData };
        this.isEditingProfile = false;
        this.isUpdating = false;
        this.showSuccessMessage('Profil mis à jour avec succès !');
      },
      error: (error) => {
        this.isUpdating = false;
        console.error('Erreur lors de la mise à jour du profil:', error);
        const errorMessage = typeof error === 'string' ? error : 'Erreur lors de la mise à jour du profil';
        this.showErrorMessage(errorMessage);
      }
    });

    this.subscriptions.add(updateSubscription);
  }

  private markFormGroupTouched(formGroup: FormGroup): void {
    Object.keys(formGroup.controls).forEach(key => {
      const control = formGroup.get(key);
      control?.markAsTouched();
    });
  }

  loadOrders(): void {
    if (this.userId === null) {
      return;
    }

    const ordersSubscription = this.orderService.getOrdersByUser(this.userId).subscribe({
      next: (data) => {
        console.log("Commandes reçues :", data);
        this.orders = Array.isArray(data) ? data : [];
        this.applyFiltersAndSort();
      },
      error: (error) => {
        console.error('Erreur lors de la récupération des commandes:', error);
        this.orders = [];
        this.applyFiltersAndSort();
        // Ne pas afficher d'erreur pour les commandes car ce n'est pas critique
      }
    });

    this.subscriptions.add(ordersSubscription);
  }

  applyFiltersAndSort(): void {
    this.filteredOrders = [...this.orders];

    // Filtre par statut
    if (this.selectedStatus) {
      this.filteredOrders = this.filteredOrders.filter(order => 
        order.status === this.selectedStatus
      );
    }

    // Tri
    this.filteredOrders.sort((a, b) => {
      switch (this.sortBy) {
        case 'date_asc':
          return new Date(a.orderDate).getTime() - new Date(b.orderDate).getTime();
        case 'date_desc':
          return new Date(b.orderDate).getTime() - new Date(a.orderDate).getTime();
        case 'total_asc':
          return this.getOrderTotal(a) - this.getOrderTotal(b);
        case 'total_desc':
          return this.getOrderTotal(b) - this.getOrderTotal(a);
        default:
          return new Date(b.orderDate).getTime() - new Date(a.orderDate).getTime();
      }
    });

    this.setupPagination();
  }

  setupPagination(): void {
    this.totalPages = Math.ceil(this.filteredOrders.length / this.itemsPerPage);
    this.pages = Array.from({ length: this.totalPages }, (_, i) => i + 1);
    this.currentPage = 1;
    this.updatePaginatedOrders();
  }

  updatePaginatedOrders(): void {
    const startIndex = (this.currentPage - 1) * this.itemsPerPage;
    const endIndex = startIndex + this.itemsPerPage;
    this.paginatedOrders = this.filteredOrders.slice(startIndex, endIndex);
  }

  goToPage(page: number): void {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
      this.updatePaginatedOrders();
    }
  }

  previousPage(): void {
    if (this.currentPage > 1) {
      this.currentPage--;
      this.updatePaginatedOrders();
    }
  }

  nextPage(): void {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
      this.updatePaginatedOrders();
    }
  }

  // Méthodes pour les statistiques
  getTotalOrdersCount(): number {
    return this.orders.length;
  }

  getPendingOrdersCount(): number {
    return this.orders.filter(o => o.status === 'PENDING').length;
  }

  getDeliveredOrdersCount(): number {
    return this.orders.filter(o => o.status === 'DELIVERED').length;
  }

  getTotalSpent(): number {
    return this.orders.reduce((sum, order) => sum + this.getOrderTotal(order), 0);
  }

  getAverageOrderValue(): number {
    if (this.orders.length === 0) {
      return 0;
    }
    return this.getTotalSpent() / this.orders.length;
  }

  // Calcul du total d'une commande
  getOrderTotal(order: any): number {
    if (!order || !order.orderItems || !Array.isArray(order.orderItems)) {
      return 0;
    }
    return order.orderItems.reduce((total: number, item: any) => {
      return total + (item.quantity * (item.product?.price || 0));
    }, 0);
  }

  // Calcul du total d'un item
  getItemTotal(item: any): number {
    if (!item || !item.quantity || !item.product?.price) {
      return 0;
    }
    return item.quantity * item.product.price;
  }

  // Sélectionner une commande pour afficher les détails
  selectOrder(order: any): void {
    this.selectedOrder = order;
  }

  // Fermer les détails
  closeOrderDetails(): void {
    this.selectedOrder = null;
  }

  // Obtenir la classe CSS pour le badge de statut
  getStatusBadgeClass(status: string): string {
    if (!status) return 'badge-secondary';
    
    switch (status.toUpperCase()) {
      case 'PENDING':
        return 'badge-warning';
      case 'SHIPPED':
        return 'badge-info';
      case 'DELIVERED':
        return 'badge-success';
      case 'CANCELLED':
        return 'badge-danger';
      default:
        return 'badge-secondary';
    }
  }

  // Obtenir le texte du statut en français
  getStatusText(status: string): string {
    if (!status) return 'Inconnu';
    
    switch (status.toUpperCase()) {
      case 'PENDING':
        return 'En attente';
      case 'SHIPPED':
        return 'Expédié';
      case 'DELIVERED':
        return 'Livré';
      case 'CANCELLED':
        return 'Annulé';
      default:
        return status;
    }
  }

  // Réinitialiser les filtres
  clearFilters(): void {
    this.selectedStatus = '';
    this.sortBy = 'date_desc';
    this.applyFiltersAndSort();
  }

  // Méthode pour accéder à Math dans le template
  getMathMin(a: number, b: number): number {
    return Math.min(a, b);
  }

  // Validation des champs du formulaire
  getFieldError(fieldName: string): string {
    const field = this.profileForm.get(fieldName);
    if (field && field.invalid && (field.dirty || field.touched)) {
      if (field.errors?.['required']) {
        return `${this.getFieldLabel(fieldName)} est requis`;
      }
      if (field.errors?.['minlength']) {
        return `${this.getFieldLabel(fieldName)} doit contenir au moins ${field.errors['minlength'].requiredLength} caractères`;
      }
      if (field.errors?.['pattern']) {
        if (fieldName === 'numero') {
          return 'Format de téléphone invalide';
        }
        if (fieldName === 'codePostal') {
          return 'Code postal invalide';
        }
      }
    }
    return '';
  }

  getFieldLabel(fieldName: string): string {
    const labels: { [key: string]: string } = {
      'nom': 'Le nom',
      'prenom': 'Le prénom',
      'numero': 'Le numéro de téléphone',
      'pays': 'Le pays',
      'adresse': 'L\'adresse',
      'codePostal': 'Le code postal',
      'ville': 'La ville'
    };
    return labels[fieldName] || fieldName;
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.profileForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  // Messages de notification
  showSuccessMessage(message: string): void {
    console.log('Succès:', message);
    // TODO: Implémenter un vrai système de notifications (Toast, Snackbar, etc.)
    alert(message);
  }

  showErrorMessage(message: string): void {
    console.error('Erreur:', message);
    // TODO: Implémenter un vrai système de notifications
    alert(message);
  }

  // Méthodes utilitaires
  formatPhoneNumber(phone: string): string {
    if (!phone) return '';
    // Formatage simple du numéro de téléphone français
    return phone.replace(/(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})/, '$1 $2 $3 $4 $5');
  }

  formatDate(date: string | Date): string {
    if (!date) return 'Non disponible';
    return new Date(date).toLocaleDateString('fr-FR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  }

  formatCurrency(amount: number): string {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'EUR',
      minimumFractionDigits: 2
    }).format(amount);
  }

  // Méthode pour imprimer la facture
  printInvoice(): void {
    window.print();
  }

  // Export CSV des commandes
  exportOrdersToCSV(): void {
    if (this.orders.length === 0) {
      this.showErrorMessage('Aucune commande à exporter');
      return;
    }

    const csvContent = this.generateCSVContent();
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    
    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', `mes-commandes-${new Date().toISOString().split('T')[0]}.csv`);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      this.showSuccessMessage('Export CSV terminé avec succès');
    }
  }

  private generateCSVContent(): string {
    const headers = ['ID Commande', 'Date', 'Statut', 'Nombre de produits', 'Montant Total'];
    const csvRows = [headers.join(',')];
    
    this.orders.forEach(order => {
      const row = [
        `#${order.id}`,
        new Date(order.orderDate).toLocaleDateString('fr-FR'),
        this.getStatusText(order.status),
        order.orderItems?.length || 0,
        this.getOrderTotal(order).toFixed(2) + ' €'
      ];
      csvRows.push(row.join(','));
    });
    
    return csvRows.join('\n');
  }

  // Nettoyage des données avant envoi
  private sanitizeProfileData(data: any): any {
    const sanitized = { ...data };
    
    // Nettoyage du numéro de téléphone
    if (sanitized.numero) {
      sanitized.numero = sanitized.numero.replace(/\s/g, '');
    }
    
    // Nettoyage du code postal
    if (sanitized.codePostal) {
      sanitized.codePostal = sanitized.codePostal.replace(/\D/g, '');
    }
    
    // Capitalisation des noms
    if (sanitized.nom) {
      sanitized.nom = this.capitalizeWords(sanitized.nom.trim());
    }
    if (sanitized.prenom) {
      sanitized.prenom = this.capitalizeWords(sanitized.prenom.trim());
    }
    if (sanitized.ville) {
      sanitized.ville = this.capitalizeWords(sanitized.ville.trim());
    }
    
    return sanitized;
  }

  private capitalizeWords(str: string): string {
    return str.toLowerCase().replace(/\b\w/g, l => l.toUpperCase());
  }

  // Gestion des erreurs de validation en temps réel
  onFieldChange(fieldName: string): void {
    const field = this.profileForm.get(fieldName);
    if (field && field.valid && field.dirty) {
      // Optionnel : feedback visuel pour les champs valides
      console.log(`${fieldName} est valide`);
    }
  }

  // Méthode pour comparer les mots de passe (si changement de mot de passe implémenté)
  passwordMatchValidator(form: FormGroup): { [key: string]: boolean } | null {
    const password = form.get('newPassword');
    const confirmPassword = form.get('confirmPassword');
    if (password && confirmPassword && password.value !== confirmPassword.value) {
      return { 'passwordMismatch': true };
    }
    return null;
  }

  // Méthode pour rafraîchir les données
  refreshData(): void {
    this.loadUser();
  }

  // Gestion de la déconnexion
  logout(): void {
    if (confirm('Êtes-vous sûr de vouloir vous déconnecter ?')) {
      this.authService.logout();
      this.router.navigate(['/']);
      this.showSuccessMessage('Déconnexion réussie');
    }
  }

  // Suppression du compte (si nécessaire)
  deleteAccount(): void {
    const confirmation = confirm('Êtes-vous sûr de vouloir supprimer votre compte ? Cette action est irréversible.');
    if (confirmation) {
      const doubleConfirmation = prompt('Tapez "SUPPRIMER" pour confirmer la suppression de votre compte:');
      if (doubleConfirmation === 'SUPPRIMER') {
        // Logique de suppression du compte
        console.log('Suppression du compte demandée');
        this.showSuccessMessage('Demande de suppression de compte envoyée');
      } else {
        this.showErrorMessage('Suppression annulée');
      }
    }
  }

  // Méthodes utilitaires pour les statistiques avancées
  getMostOrderedMonth(): string {
    if (this.orders.length === 0) return 'N/A';
    
    const monthCounts: { [key: string]: number } = {};
    
    this.orders.forEach(order => {
      const month = new Date(order.orderDate).toLocaleDateString('fr-FR', {
        year: 'numeric',
        month: 'long'
      });
      monthCounts[month] = (monthCounts[month] || 0) + 1;
    });
    
    const mostOrderedMonth = Object.keys(monthCounts).reduce((a, b) => 
      monthCounts[a] > monthCounts[b] ? a : b
    );
    
    return mostOrderedMonth;
  }

  getOrdersThisMonth(): number {
    const now = new Date();
    const thisMonth = now.getMonth();
    const thisYear = now.getFullYear();
    
    return this.orders.filter(order => {
      const orderDate = new Date(order.orderDate);
      return orderDate.getMonth() === thisMonth && orderDate.getFullYear() === thisYear;
    }).length;
  }

  getSpentThisMonth(): number {
    const now = new Date();
    const thisMonth = now.getMonth();
    const thisYear = now.getFullYear();
    
    return this.orders
      .filter(order => {
        const orderDate = new Date(order.orderDate);
        return orderDate.getMonth() === thisMonth && orderDate.getFullYear() === thisYear;
      })
      .reduce((sum, order) => sum + this.getOrderTotal(order), 0);
  }

  // Méthode pour obtenir les statistiques par statut
  getOrdersByStatus(): { [key: string]: number } {
    const statusCounts: { [key: string]: number } = {
      'PENDING': 0,
      'SHIPPED': 0,
      'DELIVERED': 0,
      'CANCELLED': 0
    };
    
    this.orders.forEach(order => {
      if (statusCounts.hasOwnProperty(order.status)) {
        statusCounts[order.status]++;
      }
    });
    
    return statusCounts;
  }

  // Méthode pour obtenir le prochain anniversaire (optionnel si date de naissance ajoutée)
  getNextBirthday(): string {
    // Si vous ajoutez un champ dateNaissance au profil utilisateur
    if (this.user?.dateNaissance) {
      const today = new Date();
      const birthday = new Date(this.user.dateNaissance);
      birthday.setFullYear(today.getFullYear());
      
      if (birthday < today) {
        birthday.setFullYear(today.getFullYear() + 1);
      }
      
      const diffTime = birthday.getTime() - today.getTime();
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      return `Dans ${diffDays} jour${diffDays > 1 ? 's' : ''}`;
    }
    return 'Non renseigné';
  }

  // Méthodes pour gérer les favoris/produits sauvegardés (si applicable)
  toggleFavorite(productId: number): void {
    // Logique pour ajouter/supprimer des favoris
    console.log('Toggle favori pour le produit:', productId);
  }

  // Validation du formulaire avant soumission
  private validateForm(): boolean {
    if (this.profileForm.invalid) {
      Object.keys(this.profileForm.controls).forEach(key => {
        const control = this.profileForm.get(key);
        if (control && control.invalid) {
          control.markAsTouched();
        }
      });
      return false;
    }
    return true;
  }

  // Méthode pour naviguer vers une commande spécifique
  goToOrder(orderId: number): void {
    // Navigation vers la page de détail de commande si elle existe
    // this.router.navigate(['/order', orderId]);
    console.log('Navigation vers la commande:', orderId);
  }

  // Validation du token et gestion des erreurs d'authentification
  private handleAuthError(): void {
    this.showErrorMessage('Session expirée. Veuillez vous reconnecter.');
    this.authService.logout();
    this.router.navigate(['/login']);
  }

  // Méthode pour debug - à supprimer en production
  debugUserData(): void {
    console.log('User data:', {
      user: this.user,
      userId: this.userId,
      token: this.authService.getToken()?.substring(0, 20) + '...',
      isAuthenticated: this.authService.isAuthenticated()
    });
  }
}