import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class CustomerService {
  private customerUrl = 'http://localhost:8080/customers';

  constructor(private http: HttpClient) {}

  createCustomer(customerPayload: any): Observable<any> {
    const token = localStorage.getItem('token');
    const headers = new HttpHeaders({
      'Authorization': `${token}`,
      'Content-Type': 'application/json'
    });

    return this.http.post<any>(this.customerUrl, customerPayload, { headers });
  }

  getAllCustomers(page: number, size: number): Observable<any> {
    const token = localStorage.getItem('token');
    const headers = new HttpHeaders({
      'Authorization': `${token}`
    });

    let params = new HttpParams();
    params = params.append('page', page.toString());
    params = params.append('size', size.toString());

    return this.http.get<any>(this.customerUrl, { headers, params });
  }

  getCustomerById(customerId: string): Observable<any> {
    const token = localStorage.getItem('token');
    const headers = new HttpHeaders({
      'Authorization': `${token}`
    });

    return this.http.get<any>(`${this.customerUrl}/${customerId}`, { headers });
  }

  updateCustomer(customerId: string, updatedCustomer: any): Observable<any> {
    const token = localStorage.getItem('token');
    const headers = new HttpHeaders({
      'Authorization': `${token}`,
      'Content-Type': 'application/json'
    });

    return this.http.patch<any>(`${this.customerUrl}/${customerId}`, JSON.stringify(updatedCustomer), { headers });
  }

  updateCustomerAddresses(customerId: string, addresses: any[]): Observable<any> {
    const token = localStorage.getItem('token');
    const headers = new HttpHeaders({
      'Authorization': `${token}`,
      'Content-Type': 'application/json'
    });

    return this.http.patch<any>(`${this.customerUrl}/${customerId}/addresses`, addresses, { headers });
  }

  updateCreditScore(customerId: string, creditScore: number): Observable<any> {
    const token = localStorage.getItem('token');
    const headers = new HttpHeaders({
        'Authorization': `${token}`,
        'Content-Type': 'application/json'
    });

    return this.http.put(`${this.customerUrl}/${customerId}/creditScore`, creditScore, { headers });
}

updateCustomerStatus(customerId: string, status: string): Observable<any> {
    const token = localStorage.getItem('token');
    const headers = new HttpHeaders({
        'Authorization': `${token}`,
        'Content-Type': 'application/json'
    });

    return this.http.put(`${this.customerUrl}/${customerId}/status`, status, { headers });
}

  deleteCustomer(customerId: string): Observable<any> {
    const token = localStorage.getItem('token');
    const headers = new HttpHeaders({
      'Authorization': `${token}`
    });

    return this.http.delete<any>(`${this.customerUrl}/${customerId}`, { headers });
  }

  getDeletedCustomers(): Observable<any> {
    const token = localStorage.getItem('token');
    const headers = new HttpHeaders({
      'Authorization': `${token}`,
      'Content-Type': 'application/json'
    });

    return this.http.get(`${this.customerUrl}/deleted`, { headers });
  }

  restoreCustomer(customerId: string): Observable<any> {
    const token = localStorage.getItem('token');
    const headers = new HttpHeaders({
      'Authorization': `${token}`
    });

    return this.http.patch<any>(`${this.customerUrl}/${customerId}/restore`, null, { headers });
  }


}
