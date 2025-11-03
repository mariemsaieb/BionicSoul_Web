import { Component, OnInit } from '@angular/core';
import { AuthService } from '../../services/auth.service';
import { TranslateService } from '@ngx-translate/core';
import { Router } from '@angular/router';   // ✅ Import du Router

@Component({
  selector: 'app-navbar',
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.css']
})
export class NavbarComponent implements OnInit {
  isAuthenticated: boolean = false;
  userName: string | null = null;
  userRole: string | null = null;

  constructor(
    private authService: AuthService,
    private translate: TranslateService,
    private router: Router   // ✅ Injection du Router
  ) {
    translate.setDefaultLang('en');
    translate.use(localStorage.getItem('language') || 'en');
  }

  ngOnInit() {
    this.updateUserInfo();

    this.authService.getAuthStatus().subscribe(status => {
      this.isAuthenticated = status;
      this.updateUserInfo();
    });
  }

  private updateUserInfo() {
    this.isAuthenticated = this.authService.isAuthenticated();
    this.userName = this.isAuthenticated ? this.authService.getUserName() : null;
    this.userRole = this.isAuthenticated ? this.authService.getUserRole() : null;
  }

  changeLanguage(lang: string) {
    this.translate.use(lang);
    localStorage.setItem('language', lang);
  }

  logout() {
    this.authService.logout();
    this.router.navigate(['/']);   // ✅ Redirection vers Home après logout
  }

  isAdmin(): boolean {
    return this.isAuthenticated && this.userRole === 'ROLE_ADMIN';
  }

  isClient(): boolean {
    return this.isAuthenticated && this.userRole === 'ROLE_CLIENT';
  }
}
