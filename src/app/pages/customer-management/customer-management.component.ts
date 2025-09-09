import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import Swal from 'sweetalert2';
import { CustomerService } from '../../services/customer.service';
import { TranslateModule, TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-customer-management',
  standalone: true,
  imports: [CommonModule, TranslateModule],
  templateUrl: './customer-management.component.html',
  styleUrl: './customer-management.component.scss'
})
export class CustomerManagementComponent implements OnInit {
  customers: any[] = [];
  currentPage: number = 0;
  totalPages: number = 0;
  pageSize: number = 20;

  constructor(private customerService: CustomerService, private translate: TranslateService) {}

  ngOnInit(): void {
    this.loadCustomers(this.currentPage, this.pageSize);
  }

  loadCustomers(page: number, size: number): void {
    this.customerService.getAllCustomers(page, size).subscribe(
      response => {
        this.customers = response.content;
        this.totalPages = response.totalPages;
      },
      error => {
        console.error('Error loading customers:', error);
      }
    );
  }

  nextPage(): void {
    if (this.currentPage + 1 < this.totalPages) {
      this.currentPage++;
      this.loadCustomers(this.currentPage, this.pageSize);
    }
  }

  previousPage(): void {
    if (this.currentPage > 0) {
      this.currentPage--;
      this.loadCustomers(this.currentPage, this.pageSize);
    }
  }

  viewCustomerDetails(customerId: string): void {
    this.customerService.getCustomerById(customerId).subscribe(
      response => {
        const orderDetails = response.orders.map((order: any) => `
          <p><strong>Order ID:</strong> ${order.id}</p>
          <p><strong>Instant:</strong> ${order.instant}</p>
          <p><strong>Status:</strong> ${order.orderStatus}</p>
          <p><strong>Total Price:</strong> $${order.totalPrice}</p>
          <hr>
        `).join('');
  
        const addressDetails = response.addresses.map((address: any) => `
          <p><strong>Street:</strong> ${address.street}</p>
          <p><strong>House Number:</strong> ${address.houseNumber}</p>
          <p><strong>Neighborhood:</strong> ${address.neighborhood}</p>
          <p><strong>Zip Code:</strong> ${address.zipCode}</p>
          <p><strong>Country:</strong> ${address.country}</p>
          <p><strong>Address Type:</strong> ${address.addressType}</p>
          <hr>
        `).join('');
  
        Swal.fire({
          title: this.translate.instant('CUSTOMER_DETAILS'),
          html: `
            <div style="text-align: left;">
              <p><strong>ID:</strong> ${response.id}</p>
              <p><strong>Name:</strong> ${response.customerName}</p>
              <p><strong>Document Number:</strong> ${response.documentNumber}</p>
              <p><strong>Status:</strong> ${response.customerStatus}</p>
              <p><strong>Type:</strong> ${response.customerType}</p>
              <p><strong>Credit Score:</strong> ${response.creditScore}</p>
              <p><strong>Is Deleted:</strong> ${response.isDeleted}</p>
              <p><strong>Deleted At:</strong> ${response.deletedAt || 'N/A'}</p>
              <hr>

              <h2>${this.translate.instant('ORDERS')}</h2>
              ${orderDetails}
              <h2>${this.translate.instant('ADDRESSES')}</h2>
              ${addressDetails}
              <h2>${this.translate.instant('USER')}</h2>
              <p><strong>ID:</strong> ${response.user.id}</p>
              <p><strong>Email:</strong> ${response.user.email}</p>
              <p><strong>Is Deleted:</strong> ${response.user.isDeleted}</p>
              <p><strong>Deleted At:</strong> ${response.user.deletedAt || 'N/A'}</p>
            </div>
          `,
          confirmButtonColor: '#6C6D4E',
          confirmButtonText: this.translate.instant('CONFIRM_BUTTON_TEXT')
        });
      },
      error => {
        console.error('Error loading customer details:', error);
        Swal.fire({
          icon: 'error',
          title: this.translate.instant('ERROR'),
          text: this.translate.instant('FAILED_LOAD_CUSTOMER_DETAILS'),
          confirmButtonColor: '#6C6D4E'
        });
      }
    );
  }

  editCustomer(customerId: string): void {
    this.customerService.getCustomerById(customerId).subscribe(
      response => {
        Swal.fire({
          title: this.translate.instant('EDIT_CUSTOMER'),
          html: `
            <input id="customerName" class="swal2-input" placeholder="${this.translate.instant('CUSTOMER_NAME')}" value="${response.customerName}">
            <input id="documentNumber" class="swal2-input" placeholder="${this.translate.instant('DOCUMENT_NUMBER')}" value="${response.documentNumber}">
          `,
          focusConfirm: false,
          preConfirm: () => {
            const customerName = (document.getElementById('customerName') as HTMLInputElement).value;
            const documentNumber = (document.getElementById('documentNumber') as HTMLInputElement).value;

            if (!customerName || !documentNumber) {
              Swal.showValidationMessage(this.translate.instant('VALIDATION_MESSAGE_FILL_FIELDS'));
              return false;
            }

            return { customerName, documentNumber };
          },
          confirmButtonColor: '#6C6D4E',
          cancelButtonColor: '#d33',
          showCancelButton: true,
          confirmButtonText: this.translate.instant('UPDATE')
        }).then((result) => {
          if (result.isConfirmed) {
            const updatedCustomer = result.value!;
            this.customerService.updateCustomer(customerId, updatedCustomer).subscribe(
              (response) => {
                Swal.fire({
                  icon: 'success',
                  title: this.translate.instant('SUCCESS'),
                  text: this.translate.instant('UPDATE_CUSTOMER_SUCCESS'),
                  confirmButtonColor: '#6C6D4E'
                });
                this.loadCustomers(this.currentPage, this.pageSize);
              },
              (error) => {
                let errorMessage = this.translate.instant('UPDATE_CUSTOMER_ERROR');
                if (error.error && error.error.message) {
                  errorMessage = error.error.message;
                } else if (error.status === 400) {
                  errorMessage = this.translate.instant('INVALID_DOCUMENT_NUMBER');
                }
                Swal.fire({
                  icon: 'error',
                  title: this.translate.instant('ERROR'),
                  text: errorMessage,
                  confirmButtonColor: '#6C6D4E'
                });
                console.error('Error updating customer:', error);
              }
            );
          }
        });
      },
      error => {
        console.error('Error loading customer details:', error);
        Swal.fire({
          icon: 'error',
          title: this.translate.instant('ERROR'),
          text: this.translate.instant('FAILED_LOAD_CUSTOMER_DETAILS'),
          confirmButtonColor: '#6C6D4E'
        });
      }
    );
  }

  updateCreditScore(customerId: string): void {
    Swal.fire({
        title: this.translate.instant('UPDATE_CREDIT_SCORE'),
        input: 'number',
        inputLabel: this.translate.instant('NEW_CREDIT_SCORE'),
        inputPlaceholder: this.translate.instant('ENTER_NEW_CREDIT_SCORE'),
        showCancelButton: true,
        confirmButtonColor: '#6C6D4E',
        cancelButtonColor: '#d33',
        confirmButtonText: this.translate.instant('UPDATE'),
        preConfirm: (creditScore) => {
            if (!creditScore || isNaN(creditScore) || creditScore < 0) {
                Swal.showValidationMessage(this.translate.instant('VALIDATION_MESSAGE_FILL_FIELDS'));
                return false;
            }
            return this.customerService.updateCreditScore(customerId, creditScore).toPromise().then(
                response => {
                    Swal.fire({
                        icon: 'success',
                        title: this.translate.instant('SUCCESS'),
                        text: this.translate.instant('UPDATE_CREDIT_SCORE_SUCCESS'),
                        confirmButtonColor: '#6C6D4E'
                    });
                    this.loadCustomers(this.currentPage, this.pageSize);
                },
                error => {
                    Swal.fire({
                        icon: 'error',
                        title: this.translate.instant('ERROR'),
                        text: this.translate.instant('UPDATE_CREDIT_SCORE_ERROR'),
                        confirmButtonColor: '#6C6D4E'
                    });
                    console.error('Error updating credit score:', error);
                }
            );
        }
    });
}

updateCustomerStatus(customerId: string): void {
    Swal.fire({
        title: this.translate.instant('UPDATE_CUSTOMER_STATUS'),
        input: 'select',
        inputOptions: {
            Active: 'Active',
            Inactive: 'Inactive'
        },
        inputPlaceholder: this.translate.instant('SELECT_STATUS'),
        showCancelButton: true,
        confirmButtonColor: '#6C6D4E',
        cancelButtonColor: '#d33',
        confirmButtonText: this.translate.instant('UPDATE'),
        preConfirm: (status) => {
            if (!status) {
                Swal.showValidationMessage(this.translate.instant('VALIDATION_MESSAGE_FILL_FIELDS'));
                return false;
            }
            return this.customerService.updateCustomerStatus(customerId, status).toPromise().then(
                response => {
                    Swal.fire({
                        icon: 'success',
                        title: this.translate.instant('SUCCESS'),
                        text: this.translate.instant('UPDATE_CUSTOMER_STATUS_SUCCESS'),
                        confirmButtonColor: '#6C6D4E'
                    });
                    this.loadCustomers(this.currentPage, this.pageSize);
                },
                error => {
                    Swal.fire({
                        icon: 'error',
                        title: this.translate.instant('ERROR'),
                        text: this.translate.instant('UPDATE_CUSTOMER_STATUS_ERROR'),
                        confirmButtonColor: '#6C6D4E'
                    });
                    console.error('Error updating customer status:', error);
                }
            );
        }
    });
}

  deleteCustomer(customerId: string): void {
    Swal.fire({
        title: this.translate.instant('CONFIRM_DELETE_TITLE'),
        text: this.translate.instant('CONFIRM_DELETE_TEXT'),
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#d33',
        cancelButtonColor: '#6C6D4E',
        confirmButtonText: this.translate.instant('CONFIRM_DELETE_CONFIRM_BUTTON_TEXT'),
        cancelButtonText: this.translate.instant('CONFIRM_DELETE_CANCEL_BUTTON_TEXT')
    }).then((result) => {
        if (result.isConfirmed) {
            this.customerService.deleteCustomer(customerId).subscribe(
                (response) => {
                    Swal.fire({
                        icon: 'success',
                        title: this.translate.instant('CONFIRM_DELETE_SUCCESS_TITLE'),
                        text: this.translate.instant('CONFIRM_DELETE_SUCCESS_TEXT'),
                        confirmButtonColor: '#6C6D4E'
                    });
                    this.loadCustomers(this.currentPage, this.pageSize);
                },
                (error) => {
                    Swal.fire({
                        icon: 'error',
                        title: this.translate.instant('ERROR'),
                        text: this.translate.instant('DELETE_CUSTOMER_ERROR'),
                        confirmButtonColor: '#6C6D4E'
                    });
                    console.error('Error deleting customer:', error);
                }
            );
        }
    });
}

restoreCustomer(): void {
  this.customerService.getDeletedCustomers().subscribe(
    (deletedCustomers: any[]) => {
      let customerHtml = '';
      deletedCustomers.forEach(customer => {
        customerHtml += `
          <div style="margin-bottom: 10px; padding: 10px; border: 1px solid #ccc; border-radius: 5px;">
            <p><strong>${this.translate.instant('CUSTOMER_ID')}:</strong> ${customer.id}</p>
            <p><strong>${this.translate.instant('CUSTOMER_NAME')}:</strong> ${customer.customerName}</p>
            <p><strong>${this.translate.instant('DELETED_AT')}:</strong> ${customer.deletedAt || 'N/A'}</p>
          </div>
        `;
      });

      Swal.fire({
        title: this.translate.instant('RESTORE_CUSTOMER'),
        html: `
          <div style="text-align: left;">
            ${customerHtml}
          </div>
          <input id="customerId" class="swal2-input" placeholder="${this.translate.instant('ENTER_CUSTOMER_ID')}">
        `,
        showCancelButton: true,
        confirmButtonColor: '#6C6D4E',
        cancelButtonColor: '#d33',
        confirmButtonText: this.translate.instant('RESTORE'),
        cancelButtonText: this.translate.instant('CANCEL'),
        preConfirm: () => {
          const customerId = (document.getElementById('customerId') as HTMLInputElement).value;
          if (!customerId) {
            Swal.showValidationMessage(this.translate.instant('VALIDATION_MESSAGE_ENTER_CUSTOMER_ID'));
            return false;
          }
          return customerId;
        }
      }).then((result) => {
        if (result.isConfirmed && result.value) {
          this.confirmRestoreCustomer(result.value);
        }
      });
    },
    error => {
      Swal.fire({
        icon: 'error',
        title: this.translate.instant('ERROR'),
        text: this.translate.instant('ERROR_LOAD_DELETED_CUSTOMERS'),
        confirmButtonColor: '#6C6D4E'
      });
    }
  );
}

confirmRestoreCustomer(customerId: string): void {
  Swal.fire({
    title: this.translate.instant('CUSTOMER_MANAGEMENT_CONFIRM_RESTORE_TITLE'),
    text: this.translate.instant('CUSTOMER_MANAGEMENT_CONFIRM_RESTORE_TEXT'),
    icon: 'warning',
    showCancelButton: true,
    confirmButtonColor: '#6C6D4E',
    cancelButtonColor: '#d33',
    confirmButtonText: this.translate.instant('CUSTOMER_MANAGEMENT_CONFIRM_RESTORE_CONFIRM_BUTTON_TEXT'),
    cancelButtonText: this.translate.instant('CUSTOMER_MANAGEMENT_CONFIRM_RESTORE_CANCEL_BUTTON_TEXT')
  }).then((result) => {
    if (result.isConfirmed) {
      this.customerService.restoreCustomer(customerId).subscribe(
        () => {
          Swal.fire({
            icon: 'success',
            title: this.translate.instant('SUCCESS'),
            text: this.translate.instant('RESTORE_CUSTOMER_SUCCESS'),
            confirmButtonColor: '#6C6D4E'
          });
          this.loadCustomers(this.currentPage, this.pageSize);
        },
        error => {
          if (error.status === 404) {
            Swal.fire({
              icon: 'error',
              title: this.translate.instant('ERROR'),
              text: this.translate.instant('CUSTOMER_NOT_FOUND'),
              confirmButtonColor: '#6C6D4E'
            });
          } else {
            Swal.fire({
              icon: 'error',
              title: this.translate.instant('ERROR'),
              text: this.translate.instant('RESTORE_CUSTOMER_ERROR'),
              confirmButtonColor: '#6C6D4E'
            });
          }
        }
      );
    }
  });
}


}