import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { ProductService } from '../../services/product.service';
import Swal from 'sweetalert2';
import { TranslateService, TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-product-management',
  templateUrl: './product-management.component.html',
  styleUrls: ['./product-management.component.scss'],
  standalone: true,
  imports: [CommonModule, TranslateModule]
})
export class ProductManagementComponent implements OnInit {
  products: any[] = [];
  currentPage: number = 0;
  totalPages: number = 0;
  pageSize: number = 20;

  constructor(private productService: ProductService, private translate: TranslateService) {}

  ngOnInit(): void {
    this.loadProducts(this.currentPage, this.pageSize);
  }

  loadProducts(page: number, size: number): void {
    this.productService.getAllProducts(page, size).subscribe(
      response => {
        this.products = response.content;
        this.totalPages = response.totalPages;
      },
      error => {
        console.error(this.translate.instant('ERROR_LOADING_PRODUCTS'), error);
      }
    );
  }

  createProduct(): void {
    Swal.fire({
      title: this.translate.instant('CREATE_PRODUCT_TITLE'),
      html: `
        <input id="productName" class="swal2-input" placeholder="${this.translate.instant('PRODUCT_NAME_LABEL')}">
        <input id="unitPrice" class="swal2-input" placeholder="${this.translate.instant('UNIT_PRICE_LABEL')}">
        <select id="sellIndicator" class="swal2-input">
          <option value="true">${this.translate.instant('YES_OPTION')}</option>
          <option value="false">${this.translate.instant('NO_OPTION')}</option>
        </select>
        <input type="file" id="productImage" class="swal2-file" accept="image/*">
      `,
      focusConfirm: false,
      preConfirm: () => {
        const productName = (document.getElementById('productName') as HTMLInputElement).value;
        const unitPrice = parseFloat((document.getElementById('unitPrice') as HTMLInputElement).value);
        const sellIndicator = (document.getElementById('sellIndicator') as HTMLSelectElement).value === 'true';
        const productImage = (document.getElementById('productImage') as HTMLInputElement).files![0];
  
        if (!productName || isNaN(unitPrice) || !productImage) {
          Swal.showValidationMessage(this.translate.instant('VALIDATION_MESSAGE_FILL_FIELDS'));
          return false;
        }
  
        return { productName, unitPrice, sellIndicator, productImage };
      },
      confirmButtonColor: '#6C6D4E',
      cancelButtonColor: '#d33',
      showCancelButton: true,
      confirmButtonText: this.translate.instant('CREATE_PRODUCT_CONFIRM_BUTTON')
    }).then((result) => {
      if (result.isConfirmed && result.value) {
        const { productName, unitPrice, sellIndicator, productImage } = result.value;
  
        const formData = new FormData();
        formData.append('file', productImage);
  
        Swal.fire({
          title: this.translate.instant('UPLOAD_PROGRESS_TITLE'),
          text: this.translate.instant('UPLOAD_PROGRESS_TEXT'),
          allowOutsideClick: false,
          didOpen: () => {
            Swal.showLoading(null);
          }
        });
  
        this.productService.uploadImage(formData).subscribe(
          (response: any) => {
            const imageUrl = `https://rampupawsbucket.s3.us-east-2.amazonaws.com/${response}`;
  
            const newProduct = { productName, unitPrice, sellIndicator, imageUrl };
  
            this.productService.createProduct(newProduct).subscribe(
              (response) => {
                Swal.fire({
                  icon: 'success',
                  title: this.translate.instant('CREATE_PRODUCT_SUCCESS_TITLE'),
                  text: this.translate.instant('CREATE_PRODUCT_SUCCESS_TEXT'),
                  confirmButtonColor: '#6C6D4E'
                });
                this.loadProducts(this.currentPage, this.pageSize);
              },
              (error) => {
                Swal.fire({
                  icon: 'error',
                  title: this.translate.instant('CREATE_PRODUCT_ERROR_TITLE'),
                  text: this.translate.instant('CREATE_PRODUCT_ERROR_TEXT'),
                  confirmButtonColor: '#6C6D4E'
                });
                console.error(this.translate.instant('CREATE_PRODUCT_ERROR_TEXT'), error);
              }
            );
          },
          (error) => {
            Swal.fire({
              icon: 'error',
              title: this.translate.instant('UPLOAD_ERROR_TITLE'),
              text: this.translate.instant('UPLOAD_ERROR_TEXT'),
              confirmButtonColor: '#6C6D4E'
            });
            console.error(this.translate.instant('UPLOAD_ERROR_TEXT'), error);
          }
        );
      }
    });
  }

  viewProductDetails(productId: string): void {
    this.productService.getProductById(productId).subscribe(
      response => {
        Swal.fire({
          title: this.translate.instant('VIEW_PRODUCT_DETAILS_TITLE'),
          html: `
          <img src="${response.imageUrl}" alt="${response.productName}" style="max-width: 80%; border-radius: 8px;"/>
            <div style="text-align: left;">
              <p><strong>${this.translate.instant('PRODUCT_DETAILS_ID_LABEL')}:</strong> ${response.id}</p>
              <p><strong>${this.translate.instant('PRODUCT_DETAILS_NAME_LABEL')}:</strong> ${response.productName}</p>
              <p><strong>${this.translate.instant('PRODUCT_DETAILS_PRICE_LABEL')}:</strong> $${response.unitPrice.toFixed(2)}</p>
              <p><strong>${this.translate.instant('PRODUCT_DETAILS_SELL_INDICATOR_LABEL')}:</strong> ${response.sellIndicator ? this.translate.instant('PRODUCT_DETAILS_YES') : this.translate.instant('PRODUCT_DETAILS_NO')}</p>
              <p><strong>${this.translate.instant('PRODUCT_DETAILS_IS_DELETED_LABEL')}:</strong> ${response.isDeleted}</p>
              <p><strong>${this.translate.instant('PRODUCT_DETAILS_DELETED_AT_LABEL')}:</strong> ${response.deletedAt || 'N/A'}</p>
            </div>
          `,
          confirmButtonColor: '#6C6D4E',
          confirmButtonText: this.translate.instant('PRODUCT_DETAILS_OK_BUTTON')
        });
      },
      error => {
        console.error(this.translate.instant('VIEW_PRODUCT_DETAILS_TITLE'), error);
        Swal.fire({
          icon: 'error',
          title: this.translate.instant('UPLOAD_ERROR_TITLE'),
          text: this.translate.instant('UPLOAD_ERROR_TEXT'),
          confirmButtonColor: '#6C6D4E'
        });
      }
    );
  }

  editProduct(productId: string): void {
    this.productService.getProductById(productId).subscribe(
      response => {
        Swal.fire({
          title: this.translate.instant('EDIT_PRODUCT_TITLE'),
          html: `
            <div style="text-align: left;">
              <label for="productName">${this.translate.instant('PRODUCT_NAME_LABEL')}</label>
              <input id="productName" class="swal2-input" value="${response.productName}">
              <label for="unitPrice">${this.translate.instant('UNIT_PRICE_LABEL')}</label>
              <input id="unitPrice" type="number" class="swal2-input" value="${response.unitPrice}">
              <br><hr>
              <label for="sellIndicator">${this.translate.instant('SELL_INDICATOR_LABEL')}</label>
              <select id="sellIndicator" class="swal2-input">
                <option value="true" ${response.sellIndicator ? 'selected' : ''}>${this.translate.instant('PRODUCT_DETAILS_YES')}</option>
                <option value="false" ${!response.sellIndicator ? 'selected' : ''}>${this.translate.instant('PRODUCT_DETAILS_NO')}</option>
              </select>
            </div>`,
          showCancelButton: true,
          confirmButtonColor: '#6C6D4E',
          cancelButtonColor: '#d33',
          confirmButtonText: this.translate.instant('EDIT_PRODUCT_CONFIRM_BUTTON'),
          cancelButtonText: this.translate.instant('EDIT_PRODUCT_CANCEL_BUTTON'),
          preConfirm: () => {
            const productName = (document.getElementById('productName') as HTMLInputElement).value;
            const unitPrice = parseFloat((document.getElementById('unitPrice') as HTMLInputElement).value);
            const sellIndicator = (document.getElementById('sellIndicator') as HTMLSelectElement).value === 'true';
            if (!productName || isNaN(unitPrice)) {
              Swal.showValidationMessage(this.translate.instant('VALIDATION_MESSAGE_FILL_FIELDS'));
              return false;
            }
            return { productName, unitPrice, sellIndicator };
          }
        }).then((result) => {
          if (result.isConfirmed) {
            const updatedProduct = result.value!;
            this.productService.updateProduct(productId, updatedProduct).subscribe(
              () => {
                Swal.fire({
                  icon: 'success',
                  title: this.translate.instant('EDIT_PRODUCT_SUCCESS_TITLE'),
                  text: this.translate.instant('EDIT_PRODUCT_SUCCESS_TEXT'),
                  confirmButtonColor: '#6C6D4E'
                });
                this.loadProducts(this.currentPage, this.pageSize);
              },
              error => {
                Swal.fire({
                  icon: 'error',
                  title: this.translate.instant('EDIT_PRODUCT_ERROR_TITLE'),
                  text: this.translate.instant('EDIT_PRODUCT_ERROR_TEXT'),
                  confirmButtonColor: '#6C6D4E'
                });
                console.error(this.translate.instant('EDIT_PRODUCT_ERROR_TEXT'), error);
              }
            );
          }
        });
      },
      error => {
        console.error(this.translate.instant('VIEW_PRODUCT_DETAILS_TITLE'), error);
        Swal.fire({
          icon: 'error',
          title: this.translate.instant('UPLOAD_ERROR_TITLE'),
          text: this.translate.instant('UPLOAD_ERROR_TEXT'),
          confirmButtonColor: '#6C6D4E'
        });
      }
    );
  }

  editImageUrl(productId: string): void {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = (event: any) => {
      const file = event.target.files[0];
      if (file) {
        const formData = new FormData();
        formData.append('file', file);

        Swal.fire({
          title: this.translate.instant('UPLOAD_PROGRESS_TITLE'),
          text: this.translate.instant('UPLOAD_PROGRESS_TEXT'),
          allowOutsideClick: false,
          didOpen: () => {
            Swal.showLoading(null);
          }
        });

        this.productService.uploadImage(formData).subscribe(
          (response: any) => {
            const imageUrl = `https://rampupawsbucket.s3.us-east-2.amazonaws.com/${response}`;

            this.productService.updateProductImageUrl(productId, { imageUrl }).subscribe(
              () => {
                Swal.fire({
                  icon: 'success',
                  title: this.translate.instant('EDIT_IMAGE_URL_SUCCESS_TITLE'),
                  text: this.translate.instant('EDIT_IMAGE_URL_SUCCESS_TEXT'),
                  confirmButtonColor: '#6C6D4E'
                });
                this.loadProducts(this.currentPage, this.pageSize);
              },
              (error) => {
                  Swal.fire({
                      icon: 'error',
                      title: this.translate.instant('EDIT_IMAGE_URL_ERROR_TITLE'),
                      text: this.translate.instant('EDIT_IMAGE_URL_ERROR_TEXT'),
                      confirmButtonColor: '#6C6D4E'
                  });
                  console.error(this.translate.instant('EDIT_IMAGE_URL_ERROR_TEXT'), error);
              }
            );
          },
          (error) => {
            Swal.fire({
                icon: 'error',
                title: this.translate.instant('UPLOAD_ERROR_TITLE'),
                text: this.translate.instant('UPLOAD_ERROR_TEXT'),
                confirmButtonColor: '#6C6D4E'
            });
            console.error(this.translate.instant('UPLOAD_ERROR_TEXT'), error);
          }
        );
      }
    };
    input.click();
  }

  deleteProduct(productId: string): void {
    Swal.fire({
      title: this.translate.instant('DELETE_PRODUCT_CONFIRM_TITLE'),
      text: this.translate.instant('DELETE_PRODUCT_CONFIRM_TEXT'),
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#6C6D4E',
      cancelButtonColor: '#d33',
      confirmButtonText: this.translate.instant('DELETE_PRODUCT_CONFIRM_BUTTON'),
      cancelButtonText: this.translate.instant('DELETE_PRODUCT_CANCEL_BUTTON')
    }).then((result) => {
      if (result.isConfirmed) {
        this.productService.deleteProduct(productId).subscribe(
          response => {
            Swal.fire({
              icon: 'success',
              title: this.translate.instant('DELETE_PRODUCT_SUCCESS_TITLE'),
              text: this.translate.instant('DELETE_PRODUCT_SUCCESS_TEXT'),
              confirmButtonColor: '#6C6D4E'
            });
            this.loadProducts(this.currentPage, this.pageSize);
          },
          error => {
            Swal.fire({
              icon: 'error',
              title: this.translate.instant('DELETE_PRODUCT_ERROR_TITLE'),
              text: this.translate.instant('DELETE_PRODUCT_ERROR_TEXT'),
              confirmButtonColor: '#6C6D4E'
            });
          }
        );
      }
    });
  }

  restoreProduct(): void {
    this.productService.getDeletedProduct().subscribe(
      (deletedProducts: any[]) => {
        let productHtml = '';
        deletedProducts.forEach(product => {
          productHtml += `
            <div style="margin-bottom: 10px; padding: 10px; border: 1px solid #ccc; border-radius: 5px;">
              <p><strong>${this.translate.instant('PRODUCT_ID')}:</strong> ${product.id}</p>
              <p><strong>${this.translate.instant('PRODUCT_NAME')}:</strong> ${product.productName}</p>
              <p><strong>${this.translate.instant('DELETED_AT')}:</strong> ${product.deletedAt || 'N/A'}</p>
              <img src="${product.imageUrl}" alt="${product.productName}" style="width: 50px; height: 50px; border-radius: 5px;">
            </div>
          `;
        });

        Swal.fire({
          title: this.translate.instant('RESTORE_PRODUCT_TITLE'),
          html: `
            <div style="text-align: left;">
              ${productHtml}
            </div>
            <input id="productId" class="swal2-input" placeholder="${this.translate.instant('RESTORE_PRODUCT_INPUT_LABEL')}">
          `,
          showCancelButton: true,
          confirmButtonColor: '#6C6D4E',
          cancelButtonColor: '#d33',
          confirmButtonText: this.translate.instant('CONFIRM_BUTTON_TEXT'),
          cancelButtonText: this.translate.instant('CANCEL_BUTTON_TEXT'),
          preConfirm: () => {
            const productId = (document.getElementById('productId') as HTMLInputElement).value;
            if (!productId) {
              Swal.showValidationMessage(this.translate.instant('VALIDATION_MESSAGE_ENTER_PRODUCT_ID'));
              return false;
            }
            return productId;
          }
        }).then((result) => {
          if (result.isConfirmed && result.value) {
            this.confirmRestoreProduct(result.value);
          }
        });
      },
      error => {
        Swal.fire({
          icon: 'error',
          title: this.translate.instant('ERROR_TITLE'),
          text: this.translate.instant('ERROR_LOAD_DELETED_PRODUCTS_TEXT'),
          confirmButtonColor: '#6C6D4E'
        });
      }
    );
  }

  confirmRestoreProduct(productId: string): void {
    Swal.fire({
      title: this.translate.instant('PRODUCT_MANAGEMENT_CONFIRM_RESTORE_TITLE'),
      text: this.translate.instant('PRODUCT_MANAGEMENT_CONFIRM_RESTORE_TEXT'),
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#6C6D4E',
      cancelButtonColor: '#d33',
      confirmButtonText: this.translate.instant('PRODUCT_MANAGEMENT_CONFIRM_RESTORE_CONFIRM_BUTTON_TEXT'),
      cancelButtonText: this.translate.instant('PRODUCT_MANAGEMENT_CONFIRM_RESTORE_CANCEL_BUTTON_TEXT')
    }).then((result) => {
      if (result.isConfirmed) {
        this.productService.restoreProduct(productId).subscribe(
          () => {
            Swal.fire({
              icon: 'success',
              title: this.translate.instant('RESTORE_SUCCESS_TITLE'),
              text: this.translate.instant('RESTORE_SUCCESS_TEXT'),
              confirmButtonColor: '#6C6D4E'
            });
            this.loadProducts(this.currentPage, this.pageSize);
          },
          error => {
            if (error.status === 404) {
              Swal.fire({
                icon: 'error',
                title: this.translate.instant('ERROR_TITLE'),
                text: this.translate.instant('PRODUCT_NOT_FOUND_TEXT'),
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
      this.loadProducts(this.currentPage, this.pageSize);
    }
  }

  previousPage(): void {
    if (this.currentPage > 0) {
      this.currentPage--;
      this.loadProducts(this.currentPage, this.pageSize);
    }
  }
}
