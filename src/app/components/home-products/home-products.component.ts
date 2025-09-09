import { Component, OnInit } from '@angular/core';
import { ProductService } from '../../services/product.service';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-home-products',
  templateUrl: './home-products.component.html',
  styleUrls: ['./home-products.component.scss'],
  standalone: true,
  imports: [CommonModule, TranslateModule]
})
export class HomeProductsComponent implements OnInit {
  products: any[] = [];

  constructor(private productService: ProductService, private router: Router) {}

  ngOnInit(): void {
    this.getAllProducts();
  }

  getAllProducts(): void {
    const pageSize = 100;
    this.productService.getAllProducts(0, pageSize).subscribe(response => {
        const allProducts = response.content;
        this.products = this.getRandomProducts(allProducts, 8);
    });
  }

  getRandomProducts(products: any[], count: number): any[] {
    const shuffled = products.sort(() => 0.5 - Math.random());
    return shuffled.slice(0, count);
  }

  navigateToShopPage() {
    this.router.navigate(['/shop']);
  }

  navigateToProduct(productId: number) {
    this.router.navigate(['/product', productId]);
  }

}