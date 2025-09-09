import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import Swal from 'sweetalert2';

import { CustomerService } from '../../services/customer.service';
import { TranslateService, TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-cart-page',
  standalone: true,
  imports: [CommonModule, FormsModule, TranslateModule],
  templateUrl: './cart-page.component.html',
  styleUrls: ['./cart-page.component.scss']
})
export class CartPageComponent implements OnInit {
  cartItems: any[] = [];
  addresses: any[] = [];
  selectedAddress: string = '';
  termsAccepted: boolean = false;

  constructor(
    private router: Router,
    private http: HttpClient,
    private customerService: CustomerService,
    private translate: TranslateService
  ) {}

  ngOnInit(): void {
    const storedCart = localStorage.getItem('shoppingCart');
    if (storedCart) {
      this.cartItems = JSON.parse(storedCart);
    }
    this.loadCustomerAddresses();
  }

  loadCustomerAddresses(): void {
    const customerId = localStorage.getItem('customerId');
    if (customerId) {
      this.customerService.getCustomerById(customerId).subscribe(response => {
        this.addresses = response.addresses;
        if (this.addresses.length > 0) {
          this.selectedAddress = this.addresses[0].id;
        }
      });
    }
  }

  increaseQuantity(item: any): void {
    item.quantity++;
    this.updateCart();
  }

  decreaseQuantity(item: any): void {
    if (item.quantity > 1) {
      item.quantity--;
      this.updateCart();
    }
  }

  removeItem(item: any): void {
    this.cartItems = this.cartItems.filter(cartItem => cartItem !== item);
    this.updateCart();
  }

  updateCart(): void {
    localStorage.setItem('shoppingCart', JSON.stringify(this.cartItems));
  }

  getItemDiscount(item: any): number {
    return item.unitPrice * item.quantity * 0.15;
  }

  getItemTotal(item: any): number {
    const discount = this.getItemDiscount(item);
    return item.unitPrice * item.quantity - discount;
  }

  getSubtotal(): string {
    const subtotal = this.cartItems.reduce((total, item) => total + item.unitPrice * item.quantity, 0);
    return subtotal.toFixed(2);
  }

  getTotalDiscount(): string {
    const totalDiscount = this.cartItems.reduce((total, item) => total + this.getItemDiscount(item), 0);
    return totalDiscount.toFixed(2);
  }

  getTotal(): string {
    const total = this.cartItems.reduce((total, item) => total + this.getItemTotal(item), 0);
    return total.toFixed(2);
  }

  navigateToTermsAndConditions() {
    this.router.navigate(['/terms-and-conditions']);
  }

  navigateToShopPage() {
    this.router.navigate(['/shop']);
  }

  placeOrder(): void {
    const customerId = localStorage.getItem('customerId');
    const token = localStorage.getItem('token');

    if (!customerId || !token) {
      return;
    }

    const orderData = {
      customerId: parseInt(customerId, 10),
      deliveryAddressId: parseInt(this.selectedAddress, 10),
      orderItems: this.cartItems.map(item => ({
        productOfferingId: item.id,
        quantity: item.quantity,
        discount: 15
      }))
    };

    const headers = new HttpHeaders({
      'Authorization': `${token}`,
      'Content-Type': 'application/json'
    });

    this.http.post('http://localhost:8080/orders', JSON.stringify(orderData), { headers }).subscribe(response => {
      this.cartItems = [];
      localStorage.removeItem('shoppingCart');
      Swal.fire({
        icon: 'success',
        title: this.translate.instant('ORDER_PLACED_TITLE'),
        text: this.translate.instant('ORDER_PLACED_TEXT'),
        confirmButtonColor: '#6C6D4E'
      });
    }, error => {
      Swal.fire({
        icon: 'error',
        title: this.translate.instant('ORDER_FAILED_TITLE'),
        text: this.translate.instant('ORDER_FAILED_TEXT'),
        confirmButtonColor: '#6C6D4E'
      });
    });
  }
}