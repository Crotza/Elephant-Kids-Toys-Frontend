import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class RoleService {
  private roleUrl = 'http://localhost:8080/roles';

  constructor(private http: HttpClient) {}

  createRole(authority: string): Observable<any> {
    const token = localStorage.getItem('token');
    const headers = new HttpHeaders({
      'Authorization': `${token}`,
      'Content-Type': 'application/json'
    });

    const body = { authority };

    return this.http.post<any>(this.roleUrl, body, { headers });
  }

  getAllRoles(page: number, size: number): Observable<any> {
    const token = localStorage.getItem('token');
    const headers = new HttpHeaders({
      'Authorization': `${token}`
    });

    let params = new HttpParams();
    params = params.append('page', page.toString());
    params = params.append('size', size.toString());

    return this.http.get<any>(this.roleUrl, { headers, params });
  }

  getRoleById(roleId: number): Observable<any> {
    const token = localStorage.getItem('token');
    const headers = new HttpHeaders({
      'Authorization': `${token}`
    });

    return this.http.get<any>(`${this.roleUrl}/${roleId}`, { headers });
  }

  updateRole(id: number, authority: string): Observable<any> {
    const token = localStorage.getItem('token');
    const headers = new HttpHeaders({
      'Authorization': `${token}`,
      'Content-Type': 'application/json'
    });

    const body = { authority };

    return this.http.patch<any>(`${this.roleUrl}/${id}`, body, { headers });
  }

  deleteRole(roleId: number): Observable<any> {
    const token = localStorage.getItem('token');
    const headers = new HttpHeaders({
      'Authorization': `${token}`
    });

    return this.http.delete<any>(`${this.roleUrl}/${roleId}`, { headers });
  }
}