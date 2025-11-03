import { Component } from '@angular/core';
import { ContactService, Contact } from '../../services/contact.service';

@Component({
  selector: 'app-contact',
  templateUrl: './contact.component.html',
  styleUrls: ['./contact.component.css']
})
export class ContactComponent {
  
  contact: Contact = {
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: ''
  };
  
  isSubmitting = false;
  submitMessage = '';
  submitSuccess = false;

  constructor(private contactService: ContactService) {}

  onSubmit(): void {
    if (this.isValidForm()) {
      this.isSubmitting = true;
      this.submitMessage = '';
      
      this.contactService.createContact(this.contact).subscribe({
        next: (response) => {
          this.isSubmitting = false;
          if (response.success) {
            this.submitSuccess = true;
            this.submitMessage = response.message;
            this.resetForm();
          } else {
            this.submitSuccess = false;
            this.submitMessage = response.message;
          }
        },
        error: (error) => {
          this.isSubmitting = false;
          this.submitSuccess = false;
          this.submitMessage = 'Une erreur est survenue. Veuillez réessayer.';
          console.error('Erreur lors de l\'envoi du message:', error);
        }
      });
    }
  }

  private isValidForm(): boolean {
    return !!(this.contact.name && 
              this.contact.email && 
              this.contact.message &&
              this.isValidEmail(this.contact.email));
  }

  private isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  private resetForm(): void {
    this.contact = {
      name: '',
      email: '',
      phone: '',
      subject: '',
      message: ''
    };
  }

  // Fonction appelée par le formulaire HTML (compatible avec l'existant)
  valid_datas(form: any): boolean {
    this.onSubmit();
    return false; // Empêche la soumission normale du formulaire
  }
}