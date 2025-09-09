import { Routes } from '@angular/router';
import { HomePageComponent } from './pages/home-page/home-page.component';
import { SignInComponent } from './pages/sign-in-page/sign-in-page.component';
import { SignUpComponent } from './pages/sign-up-page/sign-up-page.component';
import { ProfileComponent } from './pages/profile-page/profile-page.component';
import { ForgotPasswordPageComponent } from './pages/forgot-password-page/forgot-password-page.component';
import { CartPageComponent } from './pages/cart-page/cart-page.component';
import { ShopPageComponent } from './pages/shop-page/shop-page.component';
import { ProductDetailsPageComponent } from './pages/product-details-page/product-details-page.component';
import { TermsAndConditionsPageComponent } from './pages/terms-and-conditions-page/terms-and-conditions-page.component';

import { AdminPageComponent } from './pages/admin-page/admin-page.component';
import { NotAuthorizedPageComponent } from './pages/not-authorized-page/not-authorized-page.component';
import { adminGuard } from './guards/admin.guard';

import { UsersManagementComponent } from './pages/user-management/user-management.component';
import { RoleManagementComponent } from './pages/role-management/role-management.component';
import { ProductManagementComponent } from './pages/product-management/product-management.component';
import { OrderManagementComponent } from './pages/order-management/order-management.component';
import { CustomerManagementComponent } from './pages/customer-management/customer-management.component';

import { TestComponent } from './pages/test/test.component';

export const routes: Routes = [
  { path: 'home', component: HomePageComponent },
  { path: 'sign-in', component: SignInComponent },
  { path: 'sign-up', component: SignUpComponent },
  { path: 'profile', component: ProfileComponent },
  { path: 'forgot-password', component: ForgotPasswordPageComponent },
  { path: 'cart', component: CartPageComponent },
  { path: 'shop', component: ShopPageComponent },
  { path: 'product/:id', component: ProductDetailsPageComponent },
  { path: 'terms-and-conditions', component: TermsAndConditionsPageComponent },

  { path: 'admin', component: AdminPageComponent, canActivate: [adminGuard] },
  { path: 'not-authorized', component: NotAuthorizedPageComponent },

  { path: 'admin/users', component: UsersManagementComponent, canActivate: [adminGuard] },
  { path: 'admin/roles', component: RoleManagementComponent, canActivate: [adminGuard] },
  { path: 'admin/customers', component: CustomerManagementComponent, canActivate: [adminGuard] },
  { path: 'admin/orders', component: OrderManagementComponent, canActivate: [adminGuard] },
  { path: 'admin/products', component: ProductManagementComponent, canActivate: [adminGuard] },

  { path: 'test', component: TestComponent },
  { path: '**', redirectTo: '/home', pathMatch: 'full' },
];
