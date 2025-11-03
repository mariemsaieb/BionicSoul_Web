import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Contact {
  id?: number;
  name: string;
  email: string;
  phone?: string;
  subject?: string;
  message: string;
  createdAt?: Date;
  status?: 'NEW' | 'READ' | 'REPLIED' | 'CLOSED';
}

export interface ContactResponse {
  success: boolean;
  message: string;
  data?: Contact;
}

@Injectable({
  providedIn: 'root'
})
export class ContactService {
  private apiUrl = 'http://localhost:8089/bionicSoul/api/contacts';

  constructor(private http: HttpClient) { }

  // Créer un nouveau contact (formulaire public)
  createContact(contact: Contact): Observable<ContactResponse> {
    return this.http.post<ContactResponse>(this.apiUrl, contact);
  }

  // Obtenir tous les contacts (admin)
  getAllContacts(): Observable<Contact[]> {
    return this.http.get<Contact[]>(this.apiUrl);
  }

  // Obtenir un contact par ID
  getContactById(id: number): Observable<Contact> {
    return this.http.get<Contact>(`${this.apiUrl}/${id}`);
  }

  // Mettre à jour le statut d'un contact
  updateContactStatus(id: number, status: string): Observable<Contact> {
    return this.http.put<Contact>(`${this.apiUrl}/${id}/status`, { status });
  }

  // Supprimer un contact
  deleteContact(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }

  // Obtenir le nombre de nouveaux contacts
  getNewContactsCount(): Observable<{count: number}> {
    return this.http.get<{count: number}>(`${this.apiUrl}/count/new`);
  }

  // Rechercher des contacts
  searchContacts(keyword: string): Observable<Contact[]> {
    return this.http.get<Contact[]>(`${this.apiUrl}/search?keyword=${keyword}`);
  }
}