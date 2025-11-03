// order-management.component.ts
import { Component, OnInit } from '@angular/core';
import { OrderService } from '../../services/order.service';

@Component({
  selector: 'app-order-management',
  templateUrl: './order-management.component.html',
  styleUrls: ['./order-management.component.css']
})
export class OrderManagementComponent implements OnInit {
  orders: any[] = [];
  paginatedOrders: any[] = [];
  
  // Pagination
  currentPage = 1;
  itemsPerPage = 10;
  totalPages = 0;
  pages: number[] = [];
  
  // Filtres
  selectedStatus = '';
  searchDate = '';
  
  constructor(private orderService: OrderService) {}

  ngOnInit(): void {
    this.loadOrders();
  }

  loadOrders(): void {
    this.orderService.getAllOrders().subscribe(
      data => {
        this.orders = data;
        this.applyFilters();
      },
      error => {
        console.error('Erreur lors de la récupération des commandes', error);
      }
    );
  }

  applyFilters(): void {
    let filteredOrders = this.orders;
    
    // Filtre par statut
    if (this.selectedStatus) {
      filteredOrders = filteredOrders.filter(order => order.status === this.selectedStatus);
    }
    
    // Filtre par date
    if (this.searchDate) {
      filteredOrders = filteredOrders.filter(order => {
        const orderDate = new Date(order.orderDate).toISOString().split('T')[0];
        return orderDate === this.searchDate;
      });
    }
    
    this.orders = filteredOrders;
    this.setupPagination();
  }

  setupPagination(): void {
    this.totalPages = Math.ceil(this.orders.length / this.itemsPerPage);
    this.pages = Array.from({ length: this.totalPages }, (_, i) => i + 1);
    this.currentPage = 1; // Reset to first page when applying filters
    this.updatePaginatedOrders();
  }

  updatePaginatedOrders(): void {
    const startIndex = (this.currentPage - 1) * this.itemsPerPage;
    const endIndex = startIndex + this.itemsPerPage;
    this.paginatedOrders = this.orders.slice(startIndex, endIndex);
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

  updateOrderStatus(order: any): void {
    this.orderService.updateOrderStatus(order.id, order.status).subscribe(
      response => {
        console.log('Statut mis à jour avec succès', response);
        alert('Statut de la commande mis à jour avec succès !');
      },
      error => {
        console.error('Erreur lors de la mise à jour du statut', error);
        alert('Erreur lors de la mise à jour du statut');
      }
    );
  }

  clearFilters(): void {
    this.selectedStatus = '';
    this.searchDate = '';
    this.loadOrders();
  }

  getStatusBadgeClass(status: string): string {
    switch (status) {
      case 'PENDING': return 'badge-warning';
      case 'SHIPPED': return 'badge-info';
      case 'DELIVERED': return 'badge-success';
      case 'CANCELLED': return 'badge-danger';
      default: return 'badge-secondary';
    }
  }

  getTotalAmount(order: any): number {
    return order.orderItems?.reduce((total: number, item: any) => {
      return total + (item.quantity * (item.product?.price || 0));
    }, 0) || 0;
  }

  // Méthode pour accéder à Math dans le template
  getMathMin(a: number, b: number): number {
    return Math.min(a, b);
  }
}