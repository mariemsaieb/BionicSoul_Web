// dashboard.component.ts (simplifié)
import { Component, OnInit } from '@angular/core';
import { ContactService } from '../../services/contact.service';
import { ProductService } from '../../services/product.service';
import { OrderService } from '../../services/order.service';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent implements OnInit {
  // Statistiques générales
  stats = {
    totalProducts: 0,
    totalOrders: 0,
    totalContacts: 0,
    newContactsCount: 0,
    pendingOrders: 0,
    todayOrders: 0
  };

  // Données récentes pour l'affichage rapide
  recentContacts: any[] = [];
  recentOrders: any[] = [];

  constructor(
    private contactService: ContactService,
    private productService: ProductService,
    private orderService: OrderService
  ) {}

  ngOnInit(): void {
    this.loadDashboardStats();
    this.loadRecentData();
  }

  loadDashboardStats(): void {
    // Charger les statistiques générales
    this.productService.getProducts().subscribe((products: any[]) => {
      this.stats.totalProducts = products.length;
    });

    this.orderService.getAllOrders().subscribe((orders: any[]) => {
      this.stats.totalOrders = orders.length;
      this.stats.pendingOrders = orders.filter((order: any) => order.status === 'PENDING').length;
      
      // Compter les commandes d'aujourd'hui
      const today = new Date().toDateString();
      this.stats.todayOrders = orders.filter((order: any) => 
        new Date(order.orderDate).toDateString() === today
      ).length;
    });

    this.contactService.getAllContacts().subscribe((contacts: any[]) => {
      this.stats.totalContacts = contacts.length;
    });

    this.contactService.getNewContactsCount().subscribe((data: any) => {
      this.stats.newContactsCount = data.count;
    });
  }

  loadRecentData(): void {
    // Charger les 5 contacts les plus récents
    this.contactService.getAllContacts().subscribe((contacts: any[]) => {
      this.recentContacts = contacts
        .sort((a: any, b: any) => new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime())
        .slice(0, 5);
    });

    // Charger les 5 commandes les plus récentes
    this.orderService.getAllOrders().subscribe((orders: any[]) => {
      this.recentOrders = orders
        .sort((a: any, b: any) => new Date(b.orderDate).getTime() - new Date(a.orderDate).getTime())
        .slice(0, 5);
    });
  }

  getStatusBadgeClass(status: string): string {
    switch (status) {
      case 'NEW': return 'badge-warning';
      case 'READ': return 'badge-info';
      case 'REPLIED': return 'badge-success';
      case 'CLOSED': return 'badge-secondary';
      case 'PENDING': return 'badge-warning';
      case 'SHIPPED': return 'badge-info';
      case 'DELIVERED': return 'badge-success';
      case 'CANCELLED': return 'badge-danger';
      default: return 'badge-light';
    }
  }
}