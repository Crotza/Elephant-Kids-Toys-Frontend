import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-admin-page',
  standalone: true,
  imports: [CommonModule, TranslateModule, MatIconModule],
  templateUrl: './admin-page.component.html',
  styleUrl: './admin-page.component.scss'
})
export class AdminPageComponent {
  constructor(private router: Router) {}

  navigateToUsersManagement() {
    this.router.navigate(['/admin/users']);
  }

  navigateToRolesManagement() {
    this.router.navigate(['/admin/roles']);
  }

  navigateToCustomersManagement() {
    this.router.navigate(['/admin/customers']);
  }

  navigateToOrdersManagement() {
    this.router.navigate(['/admin/orders']);
  }

  navigateToProductsManagement() {
    this.router.navigate(['/admin/products']);
  }
}