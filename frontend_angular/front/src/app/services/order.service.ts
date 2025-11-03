// order.service.ts - Version améliorée
import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { throwError } from 'rxjs';

// Interface pour une meilleure typologie
export interface OrderItem {
  id?: number;
  quantity: number;
  product?: {
    id: number;
    name: string;
    price: number;
    imageUrl?: string;
  };
}

export interface Order {
  id: number;
  orderDate: string;
  status: 'PENDING' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED';
  userId: number;
  orderItems: OrderItem[];
}

export interface OrderStats {
  totalOrders: number;
  totalAmount: number;
  pendingOrders: number;
  deliveredOrders: number;
  averageOrderValue: number;
}

@Injectable({
  providedIn: 'root'
})
export class OrderService {
  private apiUrl = 'http://localhost:8089/bionicSoul/api/orders';

  constructor(private http: HttpClient) {}

  // Passer une commande
  placeOrder(userId: number): Observable<Order> {
    return this.http.post<Order>(`${this.apiUrl}/place/${userId}`, {}, { responseType: 'json' })
      .pipe(
        catchError(this.handleError)
      );
  }

  // Obtenir les commandes d'un utilisateur avec pagination et filtres
  getOrdersByUser(
    userId: number, 
    page?: number, 
    size?: number, 
    status?: string, 
    sortBy?: string
  ): Observable<Order[]> {
    let params = new HttpParams();
    
    if (page !== undefined) params = params.set('page', page.toString());
    if (size !== undefined) params = params.set('size', size.toString());
    if (status) params = params.set('status', status);
    if (sortBy) params = params.set('sortBy', sortBy);

    return this.http.get<Order[]>(`${this.apiUrl}/user/${userId}`, { params })
      .pipe(
        map((orders: Order[]) => {
          // Trier côté client si le backend ne le fait pas
          return this.sortOrders(orders, sortBy || 'date_desc');
        }),
        catchError(this.handleError)
      );
  }

  // Obtenir une commande spécifique
  getOrderById(orderId: number): Observable<Order> {
    return this.http.get<Order>(`${this.apiUrl}/${orderId}`)
      .pipe(
        catchError(this.handleError)
      );
  }

  // Obtenir toutes les commandes (pour admin)
  getAllOrders(): Observable<Order[]> {
    return this.http.get<Order[]>(`${this.apiUrl}/all`)
      .pipe(
        catchError(this.handleError)
      );
  }
  
  // Mettre à jour le statut d'une commande
  updateOrderStatus(orderId: number, status: string): Observable<Order> {
    return this.http.put<Order>(`${this.apiUrl}/${orderId}/status?status=${status}`, {})
      .pipe(
        catchError(this.handleError)
      );
  }

  // Obtenir les statistiques des commandes d'un utilisateur
  getUserOrderStats(userId: number): Observable<OrderStats> {
    return this.getOrdersByUser(userId).pipe(
      map((orders: Order[]) => this.calculateOrderStats(orders)),
      catchError(this.handleError)
    );
  }

  // Rechercher des commandes par critères
  searchOrders(userId: number, searchTerm: string): Observable<Order[]> {
    const params = new HttpParams().set('search', searchTerm);
    return this.http.get<Order[]>(`${this.apiUrl}/user/${userId}/search`, { params })
      .pipe(
        catchError(this.handleError)
      );
  }

  // Annuler une commande
  cancelOrder(orderId: number): Observable<Order> {
    return this.http.put<Order>(`${this.apiUrl}/${orderId}/cancel`, {})
      .pipe(
        catchError(this.handleError)
      );
  }

  // Méthodes utilitaires
  
  // Calculer le total d'une commande
  calculateOrderTotal(order: Order): number {
    return order.orderItems?.reduce((total, item) => {
      return total + (item.quantity * (item.product?.price || 0));
    }, 0) || 0;
  }

  // Calculer le sous-total d'un item
  calculateItemTotal(item: OrderItem): number {
    return item.quantity * (item.product?.price || 0);
  }

  // Formater la date de commande
  formatOrderDate(orderDate: string): string {
    return new Date(orderDate).toLocaleDateString('fr-FR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  // Obtenir le libellé du statut en français
  getStatusLabel(status: string): string {
    const statusLabels: { [key: string]: string } = {
      'PENDING': 'En attente',
      'SHIPPED': 'Expédié',
      'DELIVERED': 'Livré',
      'CANCELLED': 'Annulé'
    };
    return statusLabels[status] || status;
  }

  // Vérifier si une commande peut être annulée
  canCancelOrder(order: Order): boolean {
    return order.status === 'PENDING';
  }

  // Méthodes privées

  private sortOrders(orders: Order[], sortBy: string): Order[] {
    return orders.sort((a, b) => {
      switch (sortBy) {
        case 'date_asc':
          return new Date(a.orderDate).getTime() - new Date(b.orderDate).getTime();
        case 'date_desc':
          return new Date(b.orderDate).getTime() - new Date(a.orderDate).getTime();
        case 'total_asc':
          return this.calculateOrderTotal(a) - this.calculateOrderTotal(b);
        case 'total_desc':
          return this.calculateOrderTotal(b) - this.calculateOrderTotal(a);
        case 'status':
          return a.status.localeCompare(b.status);
        default:
          return new Date(b.orderDate).getTime() - new Date(a.orderDate).getTime();
      }
    });
  }

  private calculateOrderStats(orders: Order[]): OrderStats {
    const totalOrders = orders.length;
    const totalAmount = orders.reduce((sum, order) => sum + this.calculateOrderTotal(order), 0);
    const pendingOrders = orders.filter(order => order.status === 'PENDING').length;
    const deliveredOrders = orders.filter(order => order.status === 'DELIVERED').length;
    const averageOrderValue = totalOrders > 0 ? totalAmount / totalOrders : 0;

    return {
      totalOrders,
      totalAmount,
      pendingOrders,
      deliveredOrders,
      averageOrderValue
    };
  }

  private handleError(error: any) {
    console.error('Erreur dans OrderService:', error);
    let errorMessage = 'Une erreur est survenue lors de la requête.';
    
    if (error.error?.message) {
      errorMessage = error.error.message;
    } else if (error.status === 0) {
      errorMessage = 'Impossible de contacter le serveur. Vérifiez votre connexion.';
    } else if (error.status === 404) {
      errorMessage = 'Ressource non trouvée.';
    } else if (error.status >= 500) {
      errorMessage = 'Erreur interne du serveur.';
    }
    
    return throwError(errorMessage);
  }
}