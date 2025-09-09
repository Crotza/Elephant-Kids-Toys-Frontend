import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AuthenticationService } from '../../services/authentication.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';

import Swal from 'sweetalert2';
import { TranslateModule, TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-sign-up',
  standalone: true,
  imports: [CommonModule, FormsModule, TranslateModule],
  templateUrl: './sign-up-page.component.html',
  styleUrls: ['./sign-up-page.component.scss']
})
export class SignUpComponent {
  name: string = '';
  email: string = '';
  password: string = '';
  confirmPassword: string = '';
  verificationCode: string = '';
  isVerificationStep: boolean = false;

  constructor(private router: Router, private authService: AuthenticationService,
    private translate: TranslateService
  ) {}

  navigateToSignIn() {
    this.router.navigate(['/sign-in']);
  }

  onSubmit() {
    if (this.isVerificationStep) {
        this.verifyCode();
    } else {
        this.signUp();
    }
  }

  signUp() {
    if (this.password !== this.confirmPassword) {
      this.translate.get(['Oops...', 'Passwords do not match!', 'OK']).subscribe(translations => {
        Swal.fire({
          icon: 'error',
          title: translations['Oops...'],
          text: translations['Passwords do not match!'],
          confirmButtonColor: '#6C6D4E',
          confirmButtonText: translations['OK']
        });
      });
      return;
    }
  
    const signUpPayload = {
      email: this.email,
      password: this.password
    };
  
    this.authService.signUp(signUpPayload).subscribe(
      (response: any) => {
        this.translate.get(['Verification email sent!', 'Please check your email for the verification code.', 'OK']).subscribe(translations => {
          Swal.fire({
            icon: 'success',
            title: translations['Verification email sent!'],
            text: translations['Please check your email for the verification code.'],
            confirmButtonColor: '#6C6D4E',
            confirmButtonText: translations['OK']
          });
          this.isVerificationStep = true;
        });
      },
      (error: HttpErrorResponse) => {
        this.translate.get(['Error', 'OK', 'PASSWORD_ERROR', 'EMAIL_ERROR', 'EMAIL_IN_USE']).subscribe(translations => {
          let errorMessage = translations['Registration failed. Please try again.'];
          if (error.error && typeof error.error === 'string') {
            if (error.error.includes('Invalid password')) {
              errorMessage = translations['PASSWORD_ERROR'];
            } else if (error.error.includes('Invalid email')) {
              errorMessage = translations['EMAIL_ERROR'];
            } else if (error.error.includes('Email already in use')) {
              errorMessage = translations['EMAIL_IN_USE'];
            } else {
              errorMessage = error.error;
            }
          }
          Swal.fire({
            icon: 'error',
            title: translations['Error'],
            text: errorMessage,
            confirmButtonColor: '#6C6D4E',
            confirmButtonText: translations['OK']
          });
          console.error('Error during sign-up:', error);
        });
      }
    );
  }  

  verifyCode() {
    this.authService.verifyEmail(this.email, this.verificationCode).subscribe(
        (response: any) => {
            this.translate.get(['Success!', 'Email verified successfully! Please login.', 'OK']).subscribe(translations => {
                Swal.fire({
                    icon: 'success',
                    title: translations['Success!'],
                    text: translations['Email verified successfully! Please login.'],
                    confirmButtonColor: '#6C6D4E',
                    confirmButtonText: translations['OK']
                }).then(() => {
                    this.router.navigate(['/sign-in']);
                });
            });
            localStorage.setItem('name', this.name);
        },
        (error: HttpErrorResponse) => {
            this.translate.get(['Error', 'Verification failed. Please check your code and try again.', 'OK']).subscribe(translations => {
                Swal.fire({
                    icon: 'error',
                    title: translations['Error'],
                    text: translations['Verification failed. Please check your code and try again.'],
                    confirmButtonColor: '#6C6D4E',
                    confirmButtonText: translations['OK']
                });
                console.error('Error during verification:', error);
            });
        }
    );
  }
}
