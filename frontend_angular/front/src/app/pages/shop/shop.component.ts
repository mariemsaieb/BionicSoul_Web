import { Component, OnInit } from '@angular/core';
import { ProductService } from '../../services/product.service';
import { CartService } from '../../services/cart.service';
import { AuthService } from '../../services/auth.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-shop',
  templateUrl: './shop.component.html',
  styleUrls: ['./shop.component.css']
})
export class ShopComponent implements OnInit {
  products: any[] = [];
  userId: number | null = null;
  currentPage: number = 1;  // Page actuelle
  totalPages: number = 1;   // Total des pages
  productsPerPage: number = 6; // Nombre de produits par page
  displayedProducts: any[] = [];  // Produits actuellement affichés sur la page

  constructor(
    private productService: ProductService,
    private cartService: CartService,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadProducts();
    this.loadUser();
  }

  loadProducts(): void {
    this.productService.getProducts().subscribe((data) => {
      this.products = data;
      // Calcul du nombre total de pages en fonction du nombre de produits
      this.totalPages = Math.ceil(this.products.length / this.productsPerPage);
      this.updatePaginatedProducts(); // Mettre à jour les produits affichés
    });
  }

  loadUser(): void {
    const token = this.authService.getToken();
    if (token) {
      const storedUserId = localStorage.getItem('userId');
      this.userId = storedUserId ? Number(storedUserId) : null;
      console.log("User ID récupéré :", this.userId);
    }
  }

  // Gère le changement de page
  onPageChange(page: number): void {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
      this.updatePaginatedProducts();
    }
  }

  // Met à jour les produits affichés en fonction de la page
  updatePaginatedProducts(): void {
    const startIndex = (this.currentPage - 1) * this.productsPerPage;
    const endIndex = this.currentPage * this.productsPerPage;
    this.displayedProducts = this.products.slice(startIndex, endIndex);
  }

  addToCart(productId: number): void {
    if (!this.userId) {
      alert('Veuillez vous connecter pour ajouter un produit au panier.');
      this.router.navigate(['/login']);
      return;
    }

    this.cartService.addToCart(productId, this.userId).subscribe(
      () => alert('Produit ajouté au panier !'),
      error => console.error("Erreur lors de l'ajout au panier", error)
    );
  }
}
