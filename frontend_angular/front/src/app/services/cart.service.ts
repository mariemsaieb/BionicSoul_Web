import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { HttpHeaders } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class CartService {
  private apiUrl = 'http://localhost:8089/bionicSoul/cart';

  constructor(private http: HttpClient) {}

  addToCart(productId: number, userId: number): Observable<any> {
    return this.http.post(`${this.apiUrl}/add/${productId}?userId=${userId}`, {}, { responseType: 'json' });
  }
  
  

  getCart(userId: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/user/${userId}`);
  }

  updateCartItem(userId: number, productId: number, quantity: number): Observable<any> {
    return this.http.put(`${this.apiUrl}/update/${productId}?userId=${userId}&quantity=${quantity}`, {});
  }

  removeCartItem(userId: number, productId: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/remove/${productId}?userId=${userId}`);
  }

  

}
