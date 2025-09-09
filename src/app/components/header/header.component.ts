import { Component, OnInit } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { TranslateConfigService } from '../../translate/translate.service';
import { AuthenticationService } from '../../services/authentication.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, MatIconModule, MatSelectModule, TranslateModule],
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.scss']
})
export class HeaderComponent {
  selectedLang: string = 'en';
  langs: string[] = ['en', 'pt-br'];
  isAdmin: boolean = false;

  constructor(private router: Router, 
    private translateService: TranslateConfigService, 
    private authService: AuthenticationService) {
      this.isAdmin = this.authService.isAdmin();
    }
    
    ngOnInit() {
      this.checkIfAdmin();
    }
  
    checkIfAdmin() {
      this.isAdmin = this.authService.isAdmin();
    }

  redirectToProfile() {
    const token = localStorage.getItem('token');
    if (token) {
      this.router.navigate(['/profile']);
    } else {
      this.router.navigate(['/sign-in']);
    }
  }

  redirectToCart() {
    const token = localStorage.getItem('token');
    if (token) {
      this.router.navigate(['/cart']);
    } else {
      this.router.navigate(['/sign-in']);
    }
  }

  redirectToHomePage() {
    this.router.navigate(['/home']);
  }

  redirectToShopPage() {
    this.router.navigate(['/shop']);
  }

  redirectToAdminPage() {
    this.router.navigate(['/admin']);
  }

  switchLanguage(language: string) {
    this.translateService.switchLanguage(language);
  }

  openLanguageSelector() {
    Swal.fire({
      title: 'Select Language',
      input: 'select',
      inputOptions: {
        'en': 'English',
        'pt-br': 'Português (Brasil)'
      },
      inputPlaceholder: 'Select a language',
      showCancelButton: true,
      inputValidator: (value) => {
        return new Promise((resolve) => {
          if (value) {
            resolve(null);
            this.switchLanguage(value);
          } else {
            resolve('You need to select a language!');
          }
        });
      }
    });
  }

}
