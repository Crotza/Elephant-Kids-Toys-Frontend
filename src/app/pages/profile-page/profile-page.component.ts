import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { UserService } from '../../services/user.service';
import { CustomerService } from '../../services/customer.service';
import { OrderService } from '../../services/order.service';
import Swal from 'sweetalert2';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TranslateModule, TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, FormsModule, TranslateModule],
  templateUrl: './profile-page.component.html',
  styleUrls: ['./profile-page.component.scss']
})
export class ProfileComponent implements OnInit {
  user: any = {
    name: '',
    email: '',
    address: 'Brazil'
  };
  customer: any = null;
  addresses: any[] = [];
  orders: any[] = [];
  
  constructor(
    private router: Router,
    private userService: UserService,
    private customerService: CustomerService,
    private orderService: OrderService,
    private translate: TranslateService
  ) {}

  ngOnInit() {
    this.loadUserProfile();
  }

  loadUserProfile() {
    const userId = localStorage.getItem('userId');
    const name = localStorage.getItem('name');
    const customerId = localStorage.getItem('customerId');

    if (userId) {
      this.userService.getUserById(userId).subscribe(
        (response) => {
          this.user.name = name ? name : 'Unknown User';
          this.user.email = response.email ? response.email : 'unknown@example.com';

          if (customerId && customerId !== 'null') {
            this.loadCustomerInfo(customerId);
          } else {
            this.customer = null;
          }
        },
        (error) => {
          Swal.fire({
            icon: 'error',
            title: this.translate.instant('Error'),
            text: this.translate.instant('Failed to load user information. Please try again later.'),
            confirmButtonColor: '#6C6D4E'
          });
          console.error('Error loading user information:', error);
        }
      );
    } else {
      Swal.fire({
        icon: 'error',
        title: this.translate.instant('Error'),
        text: this.translate.instant('User not authenticated. Please log in.'),
        confirmButtonColor: '#6C6D4E'
      }).then(() => {
        this.router.navigate(['/sign-in']);
      });
    }
  }

  loadCustomerInfo(customerId: string) {
    this.customerService.getCustomerById(customerId).subscribe(
      (response) => {
        this.customer = {
          customerName: response.customerName,
          documentNumber: response.documentNumber,
          addresses: response.addresses
        };
        this.addresses = response.addresses;
        this.orders = response.orders;
      },
      (error) => {
        Swal.fire({
          icon: 'error',
          title: this.translate.instant('Error'),
          text: this.translate.instant('Failed to load customer information. Please try again later.'),
          confirmButtonColor: '#6C6D4E'
        });
        console.error('Error loading customer information:', error);
      }
    );
  }

  registerCustomer() {
    const namePlaceholder = localStorage.getItem('name') || '';

    Swal.fire({
      title: this.translate.instant('Register Personal Information'),
      html:
        `<input id="customerName" class="swal2-input" placeholder="${this.translate.instant('Name')}" value="${namePlaceholder}">` +
        `<input id="documentNumber" class="swal2-input" placeholder="${this.translate.instant('Document')}">`,
      focusConfirm: false,
      preConfirm: () => {
        const customerName = (document.getElementById('customerName') as HTMLInputElement).value;
        const documentNumber = (document.getElementById('documentNumber') as HTMLInputElement).value;
        if (customerName && documentNumber) {
          return { customerName, documentNumber };
        } else {
          Swal.showValidationMessage(this.translate.instant('Please enter name and document'));
          return false;
        }
      },
      confirmButtonColor: '#6C6D4E'
    }).then((result) => {
      if (result.isConfirmed && result.value) {
        const { customerName, documentNumber } = result.value!;
        const customerPayload = {
          customerName,
          documentNumber,
          customerStatus: 'Active'
        };
        this.customerService.createCustomer(customerPayload).subscribe(
          (response) => {
            this.customer = response;
            localStorage.setItem('customerId', response.id.toString());
            Swal.fire({
              icon: 'success',
              title: this.translate.instant('Success'),
              text: this.translate.instant('Personal information registered successfully.'),
              confirmButtonColor: '#6C6D4E'
            });
          },
          (error) => {
            let errorMessage = this.translate.instant('Failed to register personal information. Please try again later.');
            if (error.status === 400 && error.error.message === 'Document Number is invalid. It must be a valid CPF or CNPJ.') {
              errorMessage = this.translate.instant('Invalid document number. Please enter a valid document number.');
            }
            Swal.fire({
              icon: 'error',
              title: this.translate.instant('Error'),
              text: errorMessage,
              confirmButtonColor: '#6C6D4E'
            });
            console.error('Error registering personal information:', error);
          }
        );
      }
    });
  }

  editCustomer() {
    const namePlaceholder = this.customer ? this.customer.customerName : '';
    const documentPlaceholder = this.customer ? this.customer.documentNumber : '';

    Swal.fire({
      title: this.translate.instant('Edit Personal Information'),
      html:
        `<input id="customerName" class="swal2-input" placeholder="${this.translate.instant('Name')}" value="${namePlaceholder}">` +
        `<input id="documentNumber" class="swal2-input" placeholder="${this.translate.instant('Document')}" value="${documentPlaceholder}">`,
      focusConfirm: false,
      preConfirm: () => {
        const customerName = (document.getElementById('customerName') as HTMLInputElement).value;
        const documentNumber = (document.getElementById('documentNumber') as HTMLInputElement).value;
        if (customerName && documentNumber) {
          return { customerName, documentNumber };
        } else {
          Swal.showValidationMessage(this.translate.instant('Please enter name and document'));
          return false;
        }
      },
      confirmButtonColor: '#6C6D4E'
    }).then((result) => {
      if (result.isConfirmed && result.value) {
        const customerId = localStorage.getItem('customerId');
        const { customerName, documentNumber } = result.value!;
        const customerPayload = {
          customerName,
          documentNumber
        };
        this.customerService.updateCustomer(customerId!, customerPayload).subscribe(
          (response) => {
            this.customer = response;
            Swal.fire({
              icon: 'success',
              title: this.translate.instant('Success'),
              text: this.translate.instant('Personal information updated successfully.'),
              confirmButtonColor: '#6C6D4E'
            });
          },
          (error) => {
            let errorMessage = this.translate.instant('Failed to register personal information. Please try again later.');
            if (error.status === 400 && error.error.message === 'Document Number is invalid. It must be a valid CPF or CNPJ.') {
              errorMessage = this.translate.instant('Invalid document number. Please enter a valid document number.');
            }
            Swal.fire({
              icon: 'error',
              title: this.translate.instant('Error'),
              text: errorMessage,
              confirmButtonColor: '#6C6D4E'
            });
            console.error('Error registering personal information:', error);
          }
        );
      }
    });
  }

  addAddress() {
    Swal.fire({
      title: this.translate.instant('Add New Address'),
      html:
        `<input id="street" class="swal2-input custom-input" placeholder="${this.translate.instant('Street')}">` +
        `<input id="houseNumber" class="swal2-input custom-input" placeholder="${this.translate.instant('House Number')}">` +
        `<input id="neighborhood" class="swal2-input custom-input" placeholder="${this.translate.instant('Neighborhood')}">` +
        `<input id="zipCode" class="swal2-input custom-input" placeholder="${this.translate.instant('Zip Code')}">` +
        `<input id="country" class="swal2-input custom-input" placeholder="${this.translate.instant('Country')}">` +
        `<select id="addressType" class="swal2-input custom-select">` +
        `<option value="SHIPPING_ADDRESS">${this.translate.instant('Shipping Address')}</option>` +
        `<option value="HOME_ADDRESS">${this.translate.instant('Home Address')}</option>` +
        `<option value="BUSINESS_ADDRESS">${this.translate.instant('Business Address')}</option>` +
        `</select>`,
      focusConfirm: false,
      preConfirm: () => {
        const street = (document.getElementById('street') as HTMLInputElement).value;
        const houseNumber = (document.getElementById('houseNumber') as HTMLInputElement).value;
        const neighborhood = (document.getElementById('neighborhood') as HTMLInputElement).value;
        const zipCode = (document.getElementById('zipCode') as HTMLInputElement).value;
        const country = (document.getElementById('country') as HTMLInputElement).value;
        const addressType = (document.getElementById('addressType') as HTMLInputElement).value;

        if (street && houseNumber && neighborhood && zipCode && country && addressType) {
          return { street, houseNumber, neighborhood, zipCode, country, addressType };
        } else {
          Swal.showValidationMessage(this.translate.instant('Please fill out all fields'));
          return false;
        }
      },
      confirmButtonColor: '#6C6D4E'
    }).then((result) => {
      if (result.isConfirmed) {
        const newAddress = result.value!;
        const customerId = localStorage.getItem('customerId');
        this.customerService.updateCustomerAddresses(customerId!, [...this.addresses, newAddress]).subscribe(
          (response) => {
            this.addresses = response.addresses;
            Swal.fire({
              icon: 'success',
              title: this.translate.instant('Success'),
              text: this.translate.instant('Address added successfully.'),
              confirmButtonColor: '#6C6D4E'
            });
          },
          (error) => {
            Swal.fire({
              icon: 'error',
              title: this.translate.instant('Error'),
              text: this.translate.instant('Failed to add address. Please try again later.'),
              confirmButtonColor: '#6C6D4E'
            });
            console.error('Error adding address:', error);
          }
        );
      }
    });
  }

  editAddress(index: number) {
    const address = this.addresses[index];
    Swal.fire({
      title: this.translate.instant('Edit Address'),
      html:
        `<input id="street" class="swal2-input custom-input" placeholder="${this.translate.instant('Street')}" value="${address.street}">` +
        `<input id="houseNumber" class="swal2-input custom-input" placeholder="${this.translate.instant('House Number')}" value="${address.houseNumber}">` +
        `<input id="neighborhood" class="swal2-input custom-input" placeholder="${this.translate.instant('Neighborhood')}" value="${address.neighborhood}">` +
        `<input id="zipCode" class="swal2-input custom-input" placeholder="${this.translate.instant('Zip Code')}" value="${address.zipCode}">` +
        `<input id="country" class="swal2-input custom-input" placeholder="${this.translate.instant('Country')}" value="${address.country}">` +
        `<select id="addressType" class="swal2-input custom-select">` +
        `<option value="SHIPPING_ADDRESS" ${address.addressType === 'SHIPPING_ADDRESS' ? 'selected' : ''}>${this.translate.instant('Shipping Address')}</option>` +
        `<option value="HOME_ADDRESS" ${address.addressType === 'HOME_ADDRESS' ? 'selected' : ''}>${this.translate.instant('Home Address')}</option>` +
        `<option value="BUSINESS_ADDRESS" ${address.addressType === 'BUSINESS_ADDRESS' ? 'selected' : ''}>${this.translate.instant('Business Address')}</option>` +
        `</select>`,
      focusConfirm: false,
      preConfirm: () => {
        const street = (document.getElementById('street') as HTMLInputElement).value;
        const houseNumber = (document.getElementById('houseNumber') as HTMLInputElement).value;
        const neighborhood = (document.getElementById('neighborhood') as HTMLInputElement).value;
        const zipCode = (document.getElementById('zipCode') as HTMLInputElement).value;
        const country = (document.getElementById('country') as HTMLInputElement).value;
        const addressType = (document.getElementById('addressType') as HTMLInputElement).value;

        if (street && houseNumber && neighborhood && zipCode && country && addressType) {
          return { street, houseNumber, neighborhood, zipCode, country, addressType };
        } else {
          Swal.showValidationMessage(this.translate.instant('Please fill out all fields'));
          return false;
        }
      },
      confirmButtonColor: '#6C6D4E'
    }).then((result) => {
      if (result.isConfirmed) {
        const updatedAddress = result.value!;
        this.addresses[index] = updatedAddress;
        const customerId = localStorage.getItem('customerId');
        this.customerService.updateCustomerAddresses(customerId!, this.addresses).subscribe(
          (response) => {
            this.addresses = response.addresses;
            Swal.fire({
              icon: 'success',
              title: this.translate.instant('Success'),
              text: this.translate.instant('Address updated successfully.'),
              confirmButtonColor: '#6C6D4E'
            });
          },
          (error) => {
            Swal.fire({
              icon: 'error',
              title: this.translate.instant('Error'),
              text: this.translate.instant('Failed to update address. Please try again later.'),
              confirmButtonColor: '#6C6D4E'
            });
            console.error('Error updating address:', error);
          }
        );
      }
    });
  }

  removeAddress(index: number) {
    Swal.fire({
      title: this.translate.instant('Are you sure?'),
      text: this.translate.instant("You won't be able to revert this!"),
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#6C6D4E',
      cancelButtonColor: '#d33',
      confirmButtonText: this.translate.instant('Yes, delete it!')
    }).then((result) => {
      if (result.isConfirmed) {
        this.addresses.splice(index, 1);
        const customerId = localStorage.getItem('customerId');
        this.customerService.updateCustomerAddresses(customerId!, this.addresses).subscribe(
          (response) => {
            this.addresses = response.addresses;
            Swal.fire({
              icon: 'success',
              title: this.translate.instant('Deleted!'),
              text: this.translate.instant('Your address has been deleted.'),
              confirmButtonColor: '#6C6D4E'
            });
          },
          (error) => {
            Swal.fire({
              icon: 'error',
              title: this.translate.instant('Error'),
              text: this.translate.instant('Failed to delete address. Please try again later.'),
              confirmButtonColor: '#6C6D4E'
            });
            console.error('Error deleting address:', error);
          }
        );
      }
    });
  }

  viewOrderDetails(orderId: number): void {
    this.orderService.getOrderById(orderId).subscribe(
      response => {
        Swal.fire({
          title: this.translate.instant('ORDER_DETAILS_TITLE'),
          html: `
            <div style="text-align: left;">
              <p><strong>${this.translate.instant('ORDER_ID_LABEL')}:</strong> ${response.id}</p>
              <p><strong>${this.translate.instant('ORDER_INSTANT_LABEL')}:</strong> ${response.instant}</p>
              <p><strong>${this.translate.instant('ORDER_STATUS_LABEL')}:</strong> ${response.orderStatus}</p>
              <p><strong>${this.translate.instant('ORDER_TOTAL_PRICE_LABEL')}:</strong> ${response.totalPrice}</p>
              <p><strong>${this.translate.instant('ORDER_CUSTOMER_LABEL')}:</strong> ${response.customer.customerName}</p>
              <p><strong>${this.translate.instant('ORDER_ADDRESS_LABEL')}:</strong> ${response.deliveryAddress.street}, ${response.deliveryAddress.houseNumber}</p>
              <p><strong>${this.translate.instant('ORDER_ITEMS_LABEL')}:</strong></p>
              <ul>
                ${response.orderItems.map((item: any) => `
                  <li>
                    <p><strong>${this.translate.instant('PRODUCT_NAME_LABEL')}:</strong> ${item.productOffering.productName}</p>
                    <img src="${item.productOffering.imageUrl}" alt="${item.productOffering.productName}" style="width: 75px; height: 75;">
                    <p><strong>${this.translate.instant('QUANTITY_LABEL')}:</strong> ${item.quantity}</p>
                    <p><strong>${this.translate.instant('TOTAL_ITEM_PRICE_LABEL')}:</strong> ${item.totalPrice}</p>
                  </li>
                `).join('')}
              </ul>
            </div>
          `,
          confirmButtonColor: '#6C6D4E',
          confirmButtonText: this.translate.instant('CONFIRM_BUTTON_TEXT')
        });
      },
      error => {
        console.error(this.translate.instant('ERROR_LOAD_ORDER_DETAILS_TEXT'), error);
        Swal.fire({
          icon: 'error',
          title: this.translate.instant('ERROR_TITLE'),
          text: this.translate.instant('ERROR_LOAD_ORDER_DETAILS_TEXT'),
          confirmButtonColor: '#6C6D4E'
        });
      }
    );
  }
  
  logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('userId');
    localStorage.removeItem('customerId');
    localStorage.removeItem('name');
    this.router.navigate(['/sign-in']);
  }

  navigateToHome() {
    this.router.navigate(['/home']);
  }
}