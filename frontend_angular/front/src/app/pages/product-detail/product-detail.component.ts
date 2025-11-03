import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ProductService } from '../../services/product.service';
import { CartService } from '../../services/cart.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-product-detail',
  templateUrl: './product-detail.component.html',
  styleUrls: ['./product-detail.component.css']
})
export class ProductDetailComponent implements OnInit {
  product: any;
  userId: number | null = null;

  constructor(
    private route: ActivatedRoute,
    private productService: ProductService,
    private cartService: CartService,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.productService.getProductById(+id).subscribe((data) => {
        this.product = data;
      });
    }

    this.loadUser();
  }

  loadUser(): void {
    const token = this.authService.getToken();
    if (token) {
      const storedUserId = localStorage.getItem('userId');
      this.userId = storedUserId ? Number(storedUserId) : null;
      console.log("User ID chargé :", this.userId);  // Vérifier si userId est bien récupéré
    }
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
