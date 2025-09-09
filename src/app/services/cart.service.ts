import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class CartService {
  private cartKey = 'shoppingCart';

  constructor() { }

  getCartItems(): any[] {
    const cart = localStorage.getItem(this.cartKey);
    return cart ? JSON.parse(cart) : [];
  }

  addToCart(product: any): void {
    const cartItems = this.getCartItems();
    const existingProductIndex = cartItems.findIndex(item => item.id === product.id);

    if (existingProductIndex !== -1) {
      cartItems[existingProductIndex].quantity += product.quantity;
    } else {
      cartItems.push({ ...product, quantity: product.quantity });
    }

    localStorage.setItem(this.cartKey, JSON.stringify(cartItems));
  }

  removeFromCart(productId: number): void {
    let cartItems = this.getCartItems();
    cartItems = cartItems.filter(item => item.id !== productId);
    localStorage.setItem(this.cartKey, JSON.stringify(cartItems));
  }

  clearCart(): void {
    localStorage.removeItem(this.cartKey);
  }
}