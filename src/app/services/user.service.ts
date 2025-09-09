import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import Swal from 'sweetalert2';

@Injectable({
  providedIn: 'root'
})
export class UserService {
  private userUrl = 'http://localhost:8080/users';

  constructor(private http: HttpClient) {}

  getUserById(userId: string): Observable<any> {
    const token = localStorage.getItem('token');
    const headers = new HttpHeaders({
      'Authorization': `${token}`
    });
    return this.http.get<any>(`${this.userUrl}/${userId}`, { headers });
  }

  getAllUsers(page: number = 0, size: number = 5): Observable<any> {
    const token = localStorage.getItem('token');
    const headers = new HttpHeaders({
      'Authorization': `${token}`
    });

    let params = new HttpParams();
    params = params.append('page', page.toString());
    params = params.append('size', size.toString());

    return this.http.get<any>(this.userUrl, { headers, params });
  }

  updateUser(userId: string, updatedUser: { email: string, password: string }): Observable<any> {
    const token = localStorage.getItem('token');
    const headers = new HttpHeaders({
      'Authorization': `${token}`,
      'Content-Type': 'application/json'
    });

    return this.http.patch(`${this.userUrl}/${userId}`, updatedUser, { headers });
  }

  deleteUser(userId: number): Observable<any> {
    const token = localStorage.getItem('token');
    const headers = new HttpHeaders({
      'Authorization': `${token}`,
      'Content-Type': 'application/json'
    });

    return this.http.delete(`${this.userUrl}/${userId}`, { headers });
  }

  getDeletedUsers(): Observable<any> {
    const token = localStorage.getItem('token');
    const headers = new HttpHeaders({
      'Authorization': `${token}`,
      'Content-Type': 'application/json'
    });

    return this.http.get(`${this.userUrl}/deleted`, { headers });
  }

  restoreUser(userId: string): Observable<any> {
    const token = localStorage.getItem('token');
    const headers = new HttpHeaders({
      'Authorization': `${token}`,
      'Content-Type': 'application/json'
    });

    return this.http.patch(`${this.userUrl}/${userId}/restore`, null, { headers });
  }

  updateUserRoles(userId: number, roles: string[]): Observable<any> {
    const token = localStorage.getItem('token');
    const headers = new HttpHeaders({
      'Authorization': `${token}`,
      'Content-Type': 'application/json'
    });

    return this.http.patch(`${this.userUrl}/${userId}/roles`, roles, { headers });
  }

}
