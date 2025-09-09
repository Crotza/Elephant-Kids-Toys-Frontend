import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ProductService {
  private productUrl = 'http://localhost:8080/productOfferings';

  constructor(private http: HttpClient) {}

  createProduct(product: any): Observable<any> {
    const token = localStorage.getItem('token');
    const headers = new HttpHeaders({
      'Authorization': `${token}`
    });

    return this.http.post<any>(this.productUrl, product, { headers });
  }

  getAllProducts(page: number, size: number): Observable<any> {
    let params = new HttpParams();
    params = params.append('page', page.toString());
    params = params.append('size', size.toString());

    return this.http.get<any>(this.productUrl, { params });
  }

  getProductById(id: string): Observable<any> {
    return this.http.get<any>(`${this.productUrl}/${id}`);
  }

  updateProduct(id: string, product: any): Observable<any> {
    const token = localStorage.getItem('token');
    const headers = new HttpHeaders({
      'Authorization': `${token}`,
      'Content-Type': 'application/json'
    });

    return this.http.patch<any>(`${this.productUrl}/${id}`, product, { headers });
  }

  uploadImage(formData: FormData): Observable<any> {
    const token = localStorage.getItem('token');
    const headers = new HttpHeaders({
        'Authorization': `${token}`
    });

    return this.http.post('http://localhost:8080/files/upload', formData, { headers, responseType: 'text' });
  }

  updateProductImageUrl(id: string, updateData: { imageUrl: string }): Observable<any> {
      const token = localStorage.getItem('token');
      const headers = new HttpHeaders({
          'Authorization': `${token}`,
          'Content-Type': 'application/json'
      });

      return this.http.patch<any>(`${this.productUrl}/${id}/image`, updateData, { headers });
  }

  deleteProduct(id: string): Observable<any> {
    const token = localStorage.getItem('token');
    const headers = new HttpHeaders({
      'Authorization': `${token}`
    });

    return this.http.delete<any>(`${this.productUrl}/${id}`, { headers });
  }

  getDeletedProduct(): Observable<any> {
    const token = localStorage.getItem('token');
    const headers = new HttpHeaders({
      'Authorization': `${token}`,
      'Content-Type': 'application/json'
    });

    return this.http.get(`${this.productUrl}/deleted`, { headers });
  }

  restoreProduct(id: string): Observable<any> {
    const token = localStorage.getItem('token');
    const headers = new HttpHeaders({
      'Authorization': `${token}`,
      'Content-Type': 'application/json'
    });

    return this.http.patch(`${this.productUrl}/${id}/restore`, null, { headers });
  }

}