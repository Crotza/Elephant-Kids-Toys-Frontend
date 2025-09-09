import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AuthenticationService } from '../../services/authentication.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpResponse, HttpErrorResponse } from '@angular/common/http';
import Swal from 'sweetalert2';
import { TranslateModule, TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-sign-in',
  standalone: true,
  imports: [CommonModule, FormsModule, TranslateModule],
  templateUrl: './sign-in-page.component.html',
  styleUrls: ['./sign-in-page.component.scss']
})
export class SignInComponent {
  email: string = '';
  password: string = '';

  constructor(private router: Router, private authService: AuthenticationService, private translate: TranslateService) {}

  navigateToSignUp() {
    this.router.navigate(['/sign-up']);
  }

  navigateToForgotPassword() {
    this.router.navigate(['/forgot-password']);
  }

  onSubmit() {
    if (!this.email || !this.password) {
      this.translate.get(['Missing Information', 'Please fill in both email and password fields.', 'OK']).subscribe(translations => {
        Swal.fire({
          icon: 'warning',
          title: translations['Missing Information'],
          text: translations['Please fill in both email and password fields.'],
          confirmButtonColor: '#6C6D4E',
          confirmButtonText: translations['OK']
        });
      });
      return;
    }

    this.authService.login(this.email, this.password).subscribe(
      (response: HttpResponse<any>) => {
        const token = response.headers.get('Authorization');
        if (token && response.body) {
          localStorage.setItem('token', token);
          localStorage.setItem('userId', response.body.id.toString());
          
          if (response.body.customer) {
            localStorage.setItem('customerId', response.body.customer.id.toString());
          } else {
            localStorage.removeItem('customerId');
          }

          this.router.navigate(['/']);
        } else {
          console.error('Token ou dados do usuário não encontrados na resposta');
          this.translate.get(['Login Failed', 'Login failed. Please check your credentials.', 'OK']).subscribe(translations => {
            Swal.fire({
              icon: 'error',
              title: translations['Login Failed'],
              text: translations['Login failed. Please check your credentials.'],
              confirmButtonColor: '#6C6D4E',
              confirmButtonText: translations['OK']
            });
          });
        }
      },
      (error: HttpErrorResponse) => {
        this.translate.get(['Error', 'Login failed. Please check your credentials.', 'Invalid credentials. Please try again.', 'Your account is not activated. Please check your email for activation instructions.', 'OK']).subscribe(translations => {
          let errorMessage = translations['Login failed. Please check your credentials.'];
          if (error.status === 401) {
            errorMessage = translations['Invalid credentials. Please try again.'];
          } else if (error.status === 403) {
            errorMessage = translations['Your account is not activated. Please check your email for activation instructions.'];
          }

          Swal.fire({
            icon: 'error',
            title: translations['Error'],
            text: errorMessage,
            confirmButtonColor: '#6C6D4E',
            confirmButtonText: translations['OK']
          });
          console.error('Erro de login:', error);
        });
      }
    );
  }
}
