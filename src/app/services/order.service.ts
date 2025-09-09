import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class OrderService {
  private orderUrl = 'http://localhost:8080/orders';

  constructor(private http: HttpClient) {}

  getAllOrders(page: number, size: number): Observable<any> {
    const token = localStorage.getItem('token');
    const headers = new HttpHeaders({
      'Authorization': `${token}`
    });

    let params = new HttpParams();
    params = params.append('page', page.toString());
    params = params.append('size', size.toString());

    return this.http.get<any>(this.orderUrl, { headers, params });
  }

  getOrderById(orderId: number): Observable<any> {
    const token = localStorage.getItem('token');
    const headers = new HttpHeaders({
      'Authorization': `${token}`
    });

    return this.http.get<any>(`${this.orderUrl}/${orderId}`, { headers });
  }

  deleteOrder(orderId: number): Observable<any> {
    const token = localStorage.getItem('token');
    const headers = new HttpHeaders({
      'Authorization': `${token}`
    });

    return this.http.delete<any>(`${this.orderUrl}/${orderId}`, { headers });
  }

  getDeletedOrders(): Observable<any> {
    const token = localStorage.getItem('token');
    const headers = new HttpHeaders({
      'Authorization': `${token}`,
      'Content-Type': 'application/json'
    });

    return this.http.get(`${this.orderUrl}/deleted`, { headers });
  }

  restoreOrder(orderId: number): Observable<void> {
    const token = localStorage.getItem('token');
    const headers = new HttpHeaders({
      'Authorization': `${token}`
    });
  
    return this.http.patch<void>(`${this.orderUrl}/${orderId}/restore`, null, { headers });
  }
}
