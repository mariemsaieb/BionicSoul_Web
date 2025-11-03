import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthService } from './auth.service';

export interface Reclamation {
  id?: number;
  sujet: string;
  description: string;
  imageUrl?: string;
  statut: 'EN_ATTENTE' | 'EN_COURS' | 'RESOLUE' | 'FERMEE';
  dateCreation: string;
  dateTraitement?: string;
  reponseAdmin?: string;
  user?: {
    id: number;
    nom: string;
    prenom: string;
    email: string;
  };
  admin?: {
    id: number;
    nom: string;
    prenom: string;
  };
}

export interface ReclamationRequest {
  sujet: string;
  description: string;
  image?: File;
}

export interface ReclamationResponse {
  success: boolean;
  message?: string;
  reclamation?: Reclamation;
  reclamations?: Reclamation[];
  totalPages?: number;
  totalElements?: number;
  currentPage?: number;
  error?: string;
  detail?: string;
}

@Injectable({
  providedIn: 'root'
})
export class ReclamationService {
  
  private apiUrl = 'http://localhost:8089/bionicSoul/api/reclamations';
  
  constructor(private http: HttpClient, private authService: AuthService) { }
  
  /**
   * Obtenir les headers avec le token d'authentification
   */
  private getAuthHeaders(): HttpHeaders {
    const token = this.authService.getToken();
    return new HttpHeaders({
      'Authorization': `Bearer ${token}`
    });
  }
  
  /**
   * Créer une nouvelle réclamation
   */
  creerReclamation(reclamationData: ReclamationRequest): Observable<ReclamationResponse> {
    const formData = new FormData();
    formData.append('sujet', reclamationData.sujet);
    formData.append('description', reclamationData.description);
    
    if (reclamationData.image) {
      formData.append('image', reclamationData.image);
    }
    
    const headers = new HttpHeaders({
      'Authorization': `Bearer ${this.authService.getToken()}`
    });
    
    return this.http.post<ReclamationResponse>(this.apiUrl, formData, { headers });
  }
  
  /**
   * Obtenir mes réclamations
   */
  getMesReclamations(page: number = 0, size: number = 10): Observable<ReclamationResponse> {
    const headers = this.getAuthHeaders();
    return this.http.get<ReclamationResponse>(`${this.apiUrl}/mes-reclamations`, {
      headers,
      params: { page: page.toString(), size: size.toString() }
    });
  }
  
  /**
   * Obtenir toutes les réclamations (admin)
   */
  getToutesReclamations(page: number = 0, size: number = 10): Observable<ReclamationResponse> {
    const headers = this.getAuthHeaders();
    return this.http.get<ReclamationResponse>(`${this.apiUrl}/admin/toutes`, {
      headers,
      params: { page: page.toString(), size: size.toString() }
    });
  }
  
  /**
   * Obtenir une réclamation par ID
   */
  getReclamationById(id: number): Observable<ReclamationResponse> {
    const headers = this.getAuthHeaders();
    return this.http.get<ReclamationResponse>(`${this.apiUrl}/${id}`, { headers });
  }
  
  /**
   * Mettre à jour le statut d'une réclamation (admin)
   */
  mettreAJourStatut(id: number, statut: string, reponseAdmin?: string): Observable<ReclamationResponse> {
    const headers = this.getAuthHeaders();
    const body = { statut, reponseAdmin };
    return this.http.put<ReclamationResponse>(`${this.apiUrl}/${id}/statut`, body, { headers });
  }
  
  /**
   * Rechercher des réclamations
   */
  rechercherReclamations(keyword: string, page: number = 0, size: number = 10): Observable<ReclamationResponse> {
    const headers = this.getAuthHeaders();
    return this.http.get<ReclamationResponse>(`${this.apiUrl}/recherche`, {
      headers,
      params: { keyword, page: page.toString(), size: size.toString() }
    });
  }
  
  /**
   * Obtenir les statistiques (admin)
   */
  getStatistiques(): Observable<any> {
    const headers = this.getAuthHeaders();
    return this.http.get<any>(`${this.apiUrl}/admin/statistiques`, { headers });
  }
  
  /**
   * Obtenir les réclamations par statut (admin)
   */
  getReclamationsParStatut(statut: string, page: number = 0, size: number = 10): Observable<ReclamationResponse> {
    const headers = this.getAuthHeaders();
    return this.http.get<ReclamationResponse>(`${this.apiUrl}/admin/statut/${statut}`, {
      headers,
      params: { page: page.toString(), size: size.toString() }
    });
  }
  
  /**
   * Supprimer une réclamation (admin)
   */
  supprimerReclamation(id: number): Observable<ReclamationResponse> {
    const headers = this.getAuthHeaders();
    return this.http.delete<ReclamationResponse>(`${this.apiUrl}/${id}`, { headers });
  }
  
  /**
   * Obtenir le libellé du statut en français
   */
  getStatutLabel(statut: string): string {
    switch (statut) {
      case 'EN_ATTENTE':
        return 'En attente';
      case 'EN_COURS':
        return 'En cours';
      case 'RESOLUE':
        return 'Résolue';
      case 'FERMEE':
        return 'Fermée';
      default:
        return statut;
    }
  }
  
  /**
   * Obtenir la classe CSS pour le statut
   */
  getStatutClass(statut: string): string {
    switch (statut) {
      case 'EN_ATTENTE':
        return 'status-pending';
      case 'EN_COURS':
        return 'status-progress';
      case 'RESOLUE':
        return 'status-resolved';
      case 'FERMEE':
        return 'status-closed';
      default:
        return '';
    }
  }
}
