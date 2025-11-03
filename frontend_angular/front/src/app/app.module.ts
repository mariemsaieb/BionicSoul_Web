import { NgModule, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { MatIconModule } from '@angular/material/icon';
import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { NavbarComponent } from './components/navbar/navbar.component';

import { HomeComponent } from './pages/home/home.component';
import { LoginComponent } from './pages/login/login.component';
import { SignupComponent } from './pages/signup/signup.component';
import { AboutComponent } from './pages/about/about.component';

import { ContactComponent } from './pages/contact/contact.component';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { CartComponent } from './pages/cart/cart.component';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { HttpClientModule, HttpClient } from '@angular/common/http';
import { ProductDetailComponent } from './pages/product-detail/product-detail.component';
import { ReactiveFormsModule } from '@angular/forms';

import { FormsModule } from '@angular/forms';
import { DashboardComponent } from './pages/dashboard/dashboard.component';
import { ShopComponent } from './pages/shop/shop.component';
import { ProfileComponent } from './pages/profile/profile.component';
import { PaypalButtonComponent } from './pages/paypal-button/paypal-button.component';

// Import ngx-translate
import { TranslateLoader, TranslateModule } from '@ngx-translate/core';
import { TranslateHttpLoader } from '@ngx-translate/http-loader';

import { SocialLoginModule, SocialAuthServiceConfig } from '@abacritt/angularx-social-login';
import { GoogleLoginProvider } from '@abacritt/angularx-social-login';

import { SliderComponent } from './pages/slider/slider.component';


import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';

//import { LoginComponent } from './auth/login/login.component';
import { EmailVerificationComponent } from './pages/email-verification/email-verification.component';
import { CreateReclamationComponent } from './pages/create-reclamation/create-reclamation.component';
import { ListReclamationsComponent } from './pages/list-reclamations/list-reclamations.component';
import { AdminReclamationsComponent } from './pages/admin-reclamations/admin-reclamations.component';
import { ReclamationDetailComponent } from './pages/reclamation-detail/reclamation-detail.component';
import { ProductManagementComponent } from './pages/product-management/product-management.component';
import { OrderManagementComponent } from './pages/order-management/order-management.component';
import { ContactManagementComponent } from './pages/contact-management/contact-management.component';
import { ChatbotComponent } from './components/chatbot/chatbot.component';
import { Home2Component } from './pages/home2/home2.component';
import { FooterComponent } from './components/footer/footer.component';

// Fonction pour charger les fichiers de traduction
export function HttpLoaderFactory(http: HttpClient) {
  return new TranslateHttpLoader(http, './assets/i18n/', '.json');
}

@NgModule({
  declarations: [
    AppComponent,
    NavbarComponent,
    HomeComponent,
    LoginComponent,
    SignupComponent,
    AboutComponent,
    ProductDetailComponent,
    ContactComponent,
    CartComponent,
    DashboardComponent,
    ShopComponent,
    ProfileComponent,
    PaypalButtonComponent,
    AdminReclamationsComponent,
    SliderComponent,
    EmailVerificationComponent,
    CreateReclamationComponent,
    ListReclamationsComponent,
    ReclamationDetailComponent,
    ProductManagementComponent,
    OrderManagementComponent,
    ContactManagementComponent,
    ChatbotComponent,
    Home2Component,
    FooterComponent,

  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    MatIconModule,
    BrowserAnimationsModule,
    FormsModule,
    HttpClientModule,
    SocialLoginModule,
      MatSnackBarModule,
        MatTableModule,
    MatPaginatorModule,
    MatFormFieldModule,
    MatInputModule,
     ReactiveFormsModule,
     
    // Configuration de ngx-translate
    TranslateModule.forRoot({
      loader: {
        provide: TranslateLoader,
        useFactory: HttpLoaderFactory,
        deps: [HttpClient]
      }
    })
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  providers: [  {
    provide: 'SocialAuthServiceConfig',
    useValue: {
      autoLogin: false,
      providers: [
        {
          id: GoogleLoginProvider.PROVIDER_ID,
          provider: new GoogleLoginProvider(
            '*' // 👉 Remplace avec ton vrai client ID Google
          )
        }
      ],
      onError: (err) => {
        console.error(err);
      }
    } as SocialAuthServiceConfig,
  },
],
  bootstrap: [AppComponent]
})
export class AppModule { }
