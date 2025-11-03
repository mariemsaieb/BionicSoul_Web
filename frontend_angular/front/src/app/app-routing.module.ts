import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { HomeComponent } from './pages/home/home.component';
import { Home2Component } from './pages/home2/home2.component';
import { AboutComponent } from './pages/about/about.component';
import { LoginComponent } from './pages/login/login.component';
import { SignupComponent } from './pages/signup/signup.component';
import { ShopComponent } from './pages/shop/shop.component';
import { ContactComponent } from './pages/contact/contact.component';
import { ProductDetailComponent} from './pages/product-detail/product-detail.component';
import { CartComponent } from './pages/cart/cart.component';
import { DashboardComponent } from './pages/dashboard/dashboard.component';
import { ProfileComponent } from './pages/profile/profile.component';
import { PaypalButtonComponent } from './pages/paypal-button/paypal-button.component';
import { AuthGuardService } from './services/auth-guard-service.service';
import {  SliderComponent } from './pages/slider/slider.component';
import { AdminGuard } from './guards/Admin.guard';
import { EmailVerificationComponent } from './pages/email-verification/email-verification.component';
//réclamations
import { ListReclamationsComponent } from './pages/list-reclamations/list-reclamations.component';
import { CreateReclamationComponent } from './pages/create-reclamation/create-reclamation.component';
import { ReclamationDetailComponent } from './pages/reclamation-detail/reclamation-detail.component';
import { AdminReclamationsComponent } from './pages/admin-reclamations/admin-reclamations.component';
import { ProductManagementComponent } from './pages/product-management/product-management.component';
import { OrderManagementComponent } from './pages/order-management/order-management.component';
import { ContactManagementComponent } from './pages/contact-management/contact-management.component';


const routes: Routes = [


  {
    path: 'admin',
    children: [
      {
        path: 'dashboard',
        component: DashboardComponent,
        // canActivate: [AuthGuard, AdminGuard] // Décommentez si vous avez des guards
      },
      {
        path: 'products',
        component: ProductManagementComponent,
        // canActivate: [AuthGuard, AdminGuard]
      },
      {
        path: 'orders',
        component: OrderManagementComponent,
        // canActivate: [AuthGuard, AdminGuard]
      },
      {
        path: 'contacts',
        component: ContactManagementComponent,
        // canActivate: [AuthGuard, AdminGuard]
      }
    ]
  },

  // Redirection de l'ancienne route dashboard vers le nouveau dashboard
  {
    path: 'dashboard',
    redirectTo: '/admin/dashboard',
    pathMatch: 'full'
  },

   { 
    path: 'reclamations', 
    component: ListReclamationsComponent, 
    
  },
   { 
    path: 'reclamations/nouvelle', 
    component: CreateReclamationComponent, 
    
  },
  { 
    path: 'reclamations/:id', 
    component: ReclamationDetailComponent, 
    
  },
       { 
    path: 'admin/reclamations/:id', 
    component: ReclamationDetailComponent, 
    canActivate: [AdminGuard] 
  },
       { 
    path: 'admin/reclamations', 
    component: AdminReclamationsComponent, 
    canActivate: [AdminGuard] 
  },

    { path: 'login', component: LoginComponent },
  { path: '', component: HomeComponent },
  { path: 'home', component: HomeComponent },
  { path: 'home2', component: Home2Component },
  { path: 'about', component: AboutComponent },
  { path: 'login', component: LoginComponent },
  { path: 'profile', component: ProfileComponent },
  { path: 'shop', component: ShopComponent },
  { path: 'dashboard', component: DashboardComponent },
  { path: 'contact', component: ContactComponent },
  { path: 'signup', component: SignupComponent },
  { path: 'contact', component: ContactComponent },
  { path: 'cart', component: CartComponent },
  { path: 'product-detail/:id', component: ProductDetailComponent },
  { path: 'paypal-button', component: PaypalButtonComponent },
  { path: 'slider', component: SliderComponent },
  { path: 'verify-email', component: EmailVerificationComponent },

   // Routes protégées
  { 
    path: 'home', 
    component: HomeComponent,
    canActivate: [AuthGuardService],
    data: { role: 'ROLE_CLIENT' }
  },
  { 
    path: 'dashboard', 
    component: DashboardComponent,
    canActivate: [AuthGuardService],
    data: { role: 'ROLE_ADMIN' }
  },
  
  // Route wildcard - doit être la dernière
  { path: '**', redirectTo: '/home' }
   
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
