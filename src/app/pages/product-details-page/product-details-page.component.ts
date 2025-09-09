import { Component, OnInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { CommonModule } from '@angular/common';
import { HttpClientModule } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import Swal from 'sweetalert2';
import { TranslateService, TranslateModule } from '@ngx-translate/core';

import { ProductService } from '../../services/product.service';
import { CartService } from '../../services/cart.service';

@Component({
  selector: 'app-product-details-page',
  standalone: true,
  imports: [CommonModule, HttpClientModule, FormsModule, TranslateModule],
  templateUrl: './product-details-page.component.html',
  styleUrl: './product-details-page.component.scss'
})
export class ProductDetailsPageComponent implements OnInit {
  product: any;
  products: any[] = [];
  quantity: number = 1;

  constructor(
    private route: ActivatedRoute,
    private router: Router, 
    private productService: ProductService,
    private cartService: CartService,
    private translate: TranslateService
  ) {}

  ngOnInit(): void {
    this.route.paramMap.subscribe(params => {
      const productId = params.get('id');
      if (productId) {
        this.productService.getProductById(productId).subscribe(data => {
          this.product = data;
          this.getRandomProducts();
        });
      }
    });
  }

  getRandomProducts(): void {
    const pageSize = 100;
    this.productService.getAllProducts(0, pageSize).subscribe(response => {
        const allProducts = response.content;
        this.products = this.getRandomProductsArray(allProducts, 4);
    });
  }

  getRandomProductsArray(products: any[], count: number): any[] {
    const shuffled = products.sort(() => 0.5 - Math.random());
    return shuffled.slice(0, count);
  }
  
  navigateToProduct(productId: number) {
    this.router.navigate(['/product', productId]);
  }

  addToCart(): void {
    this.cartService.addToCart({ ...this.product, quantity: this.quantity });
    this.translate.get(['ADDED_TO_CART_TITLE', 'ADDED_TO_CART_TEXT', 'CONFIRM_BUTTON_TEXT'], { productName: this.product.productName }).subscribe(translations => {
      Swal.fire({
        icon: 'success',
        title: translations['ADDED_TO_CART_TITLE'],
        text: translations['ADDED_TO_CART_TEXT'],
        confirmButtonColor: '#6C6D4E',
        confirmButtonText: translations['CONFIRM_BUTTON_TEXT']
      });
    });
  }

  share(platform: string) {
    const url = window.location.href;
    let shareUrl = '';

    switch (platform) {
      case 'twitter':
        shareUrl = `https://twitter.com/share?url=${encodeURIComponent(url)}`;
        break;
      case 'facebook':
        shareUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`;
        break;
      case 'pinterest':
        shareUrl = `https://pinterest.com/pin/create/button/?url=${encodeURIComponent(url)}`;
        break;
    }

    window.open(shareUrl, '_blank');
  }
}
