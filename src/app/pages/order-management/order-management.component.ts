import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { OrderService } from '../../services/order.service';
import Swal from 'sweetalert2';
import { TranslateService, TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-order-management',
  standalone: true,
  imports: [CommonModule, TranslateModule],
  templateUrl: './order-management.component.html',
  styleUrls: ['./order-management.component.scss']
})
export class OrderManagementComponent implements OnInit {
  orders: any[] = [];
  currentPage: number = 0;
  totalPages: number = 0;
  pageSize: number = 20;

  constructor(private orderService: OrderService, private translate: TranslateService) {}

  ngOnInit(): void {
    this.loadOrders(this.currentPage, this.pageSize);
  }

  loadOrders(page: number, size: number): void {
    this.orderService.getAllOrders(page, size).subscribe(
      response => {
        this.orders = response.content;
        this.totalPages = response.totalPages;
      },
      error => {
        console.error(this.translate.instant('ERROR_LOAD_ORDER_DETAILS_TEXT'), error);
      }
    );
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
              <p><strong>${this.translate.instant('ORDER_TOTAL_PRICE_LABEL')}:</strong> ${response.totalPrice.toFixed(2)}</p>
              <p><strong>${this.translate.instant('ORDER_CUSTOMER_LABEL')}:</strong> ${response.customer.customerName}</p>
              <p><strong>${this.translate.instant('ORDER_ADDRESS_LABEL')}:</strong> ${response.deliveryAddress.street}, ${response.deliveryAddress.houseNumber}</p>
              <p><strong>${this.translate.instant('ORDER_ITEMS_LABEL')}:</strong></p>
              <ul>
                ${response.orderItems.map((item: any) => `
                  <li>
                    <p><strong>${this.translate.instant('PRODUCT_NAME_LABEL')}:</strong> ${item.productOffering.productName}</p>
                    <img src="${item.productOffering.imageUrl}" alt="${item.productOffering.productName}" style="width: 75px; height: 75;">
                    <p><strong>${this.translate.instant('QUANTITY_LABEL')}:</strong> ${item.quantity}</p>
                    <p><strong>${this.translate.instant('TOTAL_ITEM_PRICE_LABEL')}:</strong> ${item.totalPrice.toFixed(2)}</p>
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

  deleteOrder(orderId: number): void {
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
        this.orderService.deleteOrder(orderId).subscribe(
          () => {
            Swal.fire({
              icon: 'success',
              title: this.translate.instant('DELETE_SUCCESS_TITLE'),
              text: this.translate.instant('DELETE_SUCCESS_TEXT'),
              confirmButtonColor: '#6C6D4E'
            });
            this.loadOrders(this.currentPage, this.pageSize);
          },
          (error) => {
            Swal.fire({
              icon: 'error',
              title: this.translate.instant('ERROR_TITLE'),
              text: this.translate.instant('DELETE_ERROR_TEXT'),
              confirmButtonColor: '#6C6D4E'
            });
            console.error(this.translate.instant('DELETE_ERROR_TEXT'), error);
          }
        );
      }
    });
  }

  restoreOrder(): void {
    this.orderService.getDeletedOrders().subscribe(
      (deletedOrders: any[]) => {
        let orderHtml = '';
        deletedOrders.forEach(order => {
          orderHtml += `
            <div style="margin-bottom: 10px; padding: 10px; border: 1px solid #ccc; border-radius: 5px;">
              <p><strong>${this.translate.instant('ORDER_ID')}:</strong> ${order.id}</p>
              <p><strong>${this.translate.instant('DELETED_AT')}:</strong> ${order.deletedAt || 'N/A'}</p>
              <p><strong>${this.translate.instant('TOTAL_PRICE')}:</strong> ${order.totalPrice.toFixed(2)}</p>
            </div>
          `;
        });

        Swal.fire({
          title: this.translate.instant('RESTORE_ORDER_TITLE'),
          html: `
            <div style="text-align: left;">
              ${orderHtml}
            </div>
            <input id="orderId" class="swal2-input" placeholder="${this.translate.instant('RESTORE_ORDER_INPUT_LABEL')}">
          `,
          showCancelButton: true,
          confirmButtonColor: '#6C6D4E',
          cancelButtonColor: '#d33',
          confirmButtonText: this.translate.instant('CONFIRM_BUTTON_TEXT'),
          cancelButtonText: this.translate.instant('CANCEL_BUTTON_TEXT'),
          preConfirm: () => {
            const orderId = (document.getElementById('orderId') as HTMLInputElement).value;
            if (!orderId) {
              Swal.showValidationMessage(this.translate.instant('VALIDATION_MESSAGE_ENTER_ORDER_ID'));
              return false;
            }
            return orderId;
          }
        }).then((result) => {
          if (result.isConfirmed && result.value) {
            this.confirmRestoreOrder(Number(result.value));
          }
        });
      },
      error => {
        Swal.fire({
          icon: 'error',
          title: this.translate.instant('ERROR_TITLE'),
          text: this.translate.instant('ERROR_LOAD_DELETED_ORDERS_TEXT'),
          confirmButtonColor: '#6C6D4E'
        });
      }
    );
  }

  confirmRestoreOrder(orderId: number): void {
    Swal.fire({
      title: this.translate.instant('ORDER_MANAGEMENT_CONFIRM_RESTORE_TITLE'),
      text: this.translate.instant('ORDER_MANAGEMENT_CONFIRM_RESTORE_TEXT'),
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#6C6D4E',
      cancelButtonColor: '#d33',
      confirmButtonText: this.translate.instant('ORDER_MANAGEMENT_CONFIRM_RESTORE_CONFIRM_BUTTON_TEXT'),
      cancelButtonText: this.translate.instant('ORDER_MANAGEMENT_CONFIRM_RESTORE_CANCEL_BUTTON_TEXT')
    }).then((result) => {
      if (result.isConfirmed) {
        this.orderService.restoreOrder(orderId).subscribe(
          () => {
            Swal.fire({
              icon: 'success',
              title: this.translate.instant('RESTORE_SUCCESS_TITLE'),
              text: this.translate.instant('RESTORE_SUCCESS_TEXT'),
              confirmButtonColor: '#6C6D4E'
            });
            this.loadOrders(this.currentPage, this.pageSize);
          },
          error => {
            if (error.status === 404) {
              Swal.fire({
                icon: 'error',
                title: this.translate.instant('ERROR_TITLE'),
                text: this.translate.instant('ORDER_NOT_FOUND_TEXT'),
                confirmButtonColor: '#6C6D4E'
              });
            } else {
              Swal.fire({
                icon: 'error',
                title: this.translate.instant('ERROR_TITLE'),
                text: this.translate.instant('RESTORE_ERROR_TEXT'),
                confirmButtonColor: '#6C6D4E'
              });
            }
          }
        );
      }
    });
  }

  nextPage(): void {
    if (this.currentPage + 1 < this.totalPages) {
      this.currentPage++;
      this.loadOrders(this.currentPage, this.pageSize);
    }
  }

  previousPage(): void {
    if (this.currentPage > 0) {
      this.currentPage--;
      this.loadOrders(this.currentPage, this.pageSize);
    }
  }
}
