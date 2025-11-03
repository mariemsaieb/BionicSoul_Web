import { Component, OnInit } from '@angular/core';
import { CartService } from '../../services/cart.service';
import { AuthService } from '../../services/auth.service';
import { Router } from '@angular/router';
import { OrderService } from '../../services/order.service';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

@Component({
  selector: 'app-cart',
  templateUrl: './cart.component.html',
  styleUrls: ['./cart.component.css']
})
export class CartComponent implements OnInit {
  cart: any = { items: [] };
  userId: number | null = null;
  isOrderPlaced: boolean = false;
  orderSuccess: boolean = false;

  constructor(
    private cartService: CartService,
    private authService: AuthService,
    private orderService: OrderService,
    private router: Router
  ) {}

  ngOnInit() {
    this.loadUser();
  }

  loadUser(): void {
    const token = this.authService.getToken();
    if (token) {
      const storedUserId = localStorage.getItem('userId');
      this.userId = storedUserId ? Number(storedUserId) : null;
      console.log("User ID retrieved:", this.userId);

      if (this.userId !== null) {
        this.loadCart();
      } else {
        alert('Please log in to access your cart.');
        this.router.navigate(['/login']);
      }
    }
  }

  loadCart() {
    if (!this.userId) return;

    this.cartService.getCart(this.userId).subscribe(
      data => {
        console.log('Cart data:', data);
        this.cart = data;
      },
      error => console.error("Error while loading cart", error)
    );
  }

  updateQuantity(productId: number, quantity: number) {
    if (!this.userId) return;

    this.cartService.updateCartItem(this.userId, productId, quantity).subscribe(() => {
      this.loadCart();
    });
  }

  removeItem(productId: number) {
    if (!this.userId) return;

    this.cartService.removeCartItem(this.userId, productId).subscribe(() => {
      this.loadCart();
    });
  }

  placeOrder() {
    if (!this.userId) return;

    if (!this.cart.items || this.cart.items.length === 0) {
      alert('Your cart is empty. Please add items to your cart before placing an order.');
      return;
    }
  
    this.orderService.placeOrder(this.userId).subscribe(
      response => {
        console.log('Order successfully placed:', response);
        
        this.isOrderPlaced = true;
        this.orderSuccess = true;
        this.cart.items = [];

        this.showSuccessMessage();
      },
      error => {
        console.error("Error while placing the order", error);
        alert("An error occurred while placing your order. Please try again.");
      }
    );
  }

  private showSuccessMessage() {
    const userName = this.authService.getUserName() || 'Customer';
    const message = `
🎉 Order Successfully Placed! 🎉

Dear ${userName},
Thank you for your order! We have received your request and will process it shortly.

We will contact you soon 

A confirmation email has been sent to our team.

Thank you for choosing BionicSoul!
    `;
    
    alert(message);
  }

  continueShopping() {
    this.router.navigate(['/shop']);
  }

  viewOrders() {
    this.router.navigate(['/profile']);
  }

  get cartTotal(): number {
    return this.cart.items?.reduce((total: number, item: any) => total + (item.product.price * item.quantity), 0) || 0;
  }

  generatePDF() {
    const doc = new jsPDF();

    doc.text("Invoice", 14, 10);

    autoTable(doc, {
      head: [['Product', 'Price (DT)', 'Quantity', 'Total (DT)']],
      body: this.cart.items.map((item: any) => [
        item.product.name,
        item.product.price.toFixed(2),
        item.quantity,
        (item.product.price * item.quantity).toFixed(2)
      ]),
      startY: 20,
    });

    const finalY = (doc as any).lastAutoTable.finalY || 30;
    doc.text(`Total: ${this.cartTotal.toFixed(2)} DT`, 14, finalY + 10);

    doc.save("invoice.pdf");
  }
}
