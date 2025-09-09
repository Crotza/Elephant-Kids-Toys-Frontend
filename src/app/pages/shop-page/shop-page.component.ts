import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ProductService } from '../../services/product.service';
import { Router } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-shop-page',
  standalone: true,
  imports: [CommonModule, TranslateModule],
  templateUrl: './shop-page.component.html',
  styleUrls: ['./shop-page.component.scss']
})
export class ShopPageComponent implements OnInit {
  products: any[] = [];
  recommendedProducts: any[] = [];
  currentPage: number = 0;
  totalPages: number = 0;
  pageSize: number = 20;

  constructor(private productService: ProductService, private router: Router) {}

  ngOnInit(): void {
    this.loadProducts(this.currentPage, this.pageSize);
    this.getRandomProducts();
  }

  loadProducts(page: number, size: number): void {
    this.productService.getAllProducts(page, size).subscribe(
      response => {
        this.products = response.content;
        this.totalPages = response.totalPages;
      },
      error => {
        console.error('Error loading products:', error);
      }
    );
  }

  nextPage(): void {
    if (this.currentPage + 1 < this.totalPages) {
      this.currentPage++;
      this.loadProducts(this.currentPage, this.pageSize);
    }
  }

  previousPage(): void {
    if (this.currentPage > 0) {
      this.currentPage--;
      this.loadProducts(this.currentPage, this.pageSize);
    }
  }

  getRandomProducts(): void {
    const pageSize = 100;
    this.productService.getAllProducts(0, pageSize).subscribe(response => {
      const allProducts = response.content;
      this.recommendedProducts = this.getRandomProductsArray(allProducts, 4);
    });
  }

  getRandomProductsArray(products: any[], count: number): any[] {
    const shuffled = products.sort(() => 0.5 - Math.random());
    return shuffled.slice(0, count);
  }

  navigateToProduct(productId: number) {
    this.router.navigate(['/product', productId]);
  }
}
