import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { jwtDecode } from 'jwt-decode';

export interface JwtPayload {
  sub: string;
  exp: number;
  iat: number;
  authorities: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthenticationService {
  private loginUrl = 'http://localhost:8080/auth/sign-in';
  private signUpUrl = 'http://localhost:8080/auth/sign-up';
  //private forgotPasswordUrl = 'http://localhost:8080/auth/forgot-password';
  private verifyUrl = 'http://localhost:8080/auth/verify';

  constructor(private http: HttpClient) {}

  login(email: string, password: string): Observable<any> {
    const headers = new HttpHeaders({
      'Authorization': 'Basic ' + btoa(email + ':' + password)
    });

    return this.http.get(this.loginUrl, { headers, observe: 'response' });
  }

  signUp(signUpPayload: any): Observable<any> {
    return this.http.post(this.signUpUrl, signUpPayload, { observe: 'response' });
  }

  verifyEmail(email: string, code: string): Observable<any> {
    return this.http.post(this.verifyUrl, { email, code }, { observe: 'response' });
  }

  forgotPassword(email: string): Observable<any> {
    return of({ status: 'ok', message: 'Password reset email sent successfully.' });
    //return this.http.post(this.forgotPasswordUrl, { email });
  }

  logout(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('shoppingCart');
  }

  getToken(): string | null {
    return localStorage.getItem('token');
  }

  getDecodedToken(): JwtPayload | null {
    const token = this.getToken();
    if (token) {
      const decoded: JwtPayload = jwtDecode<JwtPayload>(token);
      return decoded;
    }
    return null;
  }

  getUserRoles(): string[] | null {
    const decodedToken = this.getDecodedToken();
    //console.log('Authorities:', decodedToken?.authorities);
    return decodedToken && decodedToken.authorities ? decodedToken.authorities.split(',') : null;
  }

  isAdmin(): boolean {
    const roles = this.getUserRoles();
    return roles ? roles.includes('ADMIN') : false;
  }

  isOperator(): boolean {
    const roles = this.getUserRoles();
    return roles ? roles.includes('OPERATOR') : false;
  }

}
