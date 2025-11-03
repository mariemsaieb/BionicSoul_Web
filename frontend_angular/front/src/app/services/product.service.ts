import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError, throwError } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ProductService {
  private apiUrl = 'http://localhost:8089/bionicSoul/api/products';

  constructor(private http: HttpClient) {}

  getProducts(): Observable<any[]> {
    return this.http.get<any[]>(this.apiUrl).pipe(
      catchError((error) => {
        console.error('Erreur lors de la récupération des produits', error);
        return throwError(error);
      })
    );
  }


  addProductWithImage(product: any, imageFile: File): Observable<any> {
    const formData = new FormData();
    formData.append('name', product.name);
    formData.append('description', product.description);
    formData.append('price', product.price.toString());
    if (imageFile) {
      formData.append('image', imageFile);
    }

    return this.http.post<any>(this.apiUrl, formData).pipe(
      catchError((error) => {
        console.error("Erreur lors de l'ajout du produit", error);
        return throwError(error);
      })
    );
  }
  getProductById(id: number): Observable<any> {
    return this.http.get<any>(`http://localhost:8089/bionicSoul/api/products/${id}`);
  }
  

  updateProduct(id: number, product: any): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/${id}`, product).pipe(
      catchError((error) => {
        console.error("Erreur lors de la mise à jour du produit", error);
        return throwError(error);
      })
    );
  }

  deleteProduct(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`).pipe(
      catchError((error) => {
        console.error("Erreur lors de la suppression du produit", error);
        return throwError(error);
      })
    );
  }
}
