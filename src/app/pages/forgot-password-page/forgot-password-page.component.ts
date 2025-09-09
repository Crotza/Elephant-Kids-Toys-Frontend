import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AuthenticationService } from '../../services/authentication.service';
import Swal from 'sweetalert2';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TranslateModule, TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-forgot-password',
  standalone: true,
  imports: [CommonModule, FormsModule, TranslateModule],
  templateUrl: './forgot-password-page.component.html',
  styleUrls: ['./forgot-password-page.component.scss']
})
export class ForgotPasswordPageComponent {
  email: string = '';

  constructor(private router: Router, private authService: AuthenticationService, private translate: TranslateService) {}

  onSubmit() {
    if (!this.email) {
      Swal.fire({
        icon: 'warning',
        title: this.translate.instant('MISSING_INFORMATION_TITLE'),
        text: this.translate.instant('MISSING_INFORMATION_TEXT'),
        confirmButtonColor: '#6C6D4E'
      });
      return;
    }

    this.authService.forgotPassword(this.email).subscribe(
      () => {
        Swal.fire({
          icon: 'success',
          title: this.translate.instant('EMAIL_SENT_TITLE'),
          text: this.translate.instant('EMAIL_SENT_TEXT'),
          confirmButtonColor: '#6C6D4E'
        }).then(() => {
          this.router.navigate(['/sign-in']);
        });
      },
      (error) => {
        Swal.fire({
          icon: 'error',
          title: this.translate.instant('ERROR_TITLE'),
          text: this.translate.instant('ERROR_TEXT'),
          confirmButtonColor: '#6C6D4E'
        });
        console.error('Error during forgot password request:', error);
      }
    );
  }

  navigateToSignIn() {
    this.router.navigate(['/sign-in']);
  }
}
