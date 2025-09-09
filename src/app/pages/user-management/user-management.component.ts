import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { UserService } from '../../services/user.service';
import { MatDialog } from '@angular/material/dialog';
import Swal from 'sweetalert2';
import { TranslateModule, TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-user-management',
  standalone: true,
  imports: [CommonModule, TranslateModule],
  templateUrl: './user-management.component.html',
  styleUrls: ['./user-management.component.scss']
})
export class UsersManagementComponent implements OnInit {
  users: any[] = [];
  currentPage: number = 0;
  totalPages: number = 0;
  pageSize: number = 5;
  totalElements: number = 0;

  constructor(
    private userService: UserService,
    private router: Router,
    public dialog: MatDialog,
    private translate: TranslateService
  ) {}

  ngOnInit(): void {
    this.loadUsers();
  }

  loadUsers(page: number = 0): void {
    this.userService.getAllUsers(page, this.pageSize).subscribe(
      response => {
        this.users = response.content;
        this.totalPages = response.totalPages;
      },
      error => {
        console.error(this.translate.instant('USER_MANAGEMENT_ERROR_LOADING_USERS'), error);
      }
    );
  }

  nextPage(): void {
    if (this.currentPage + 1 < this.totalPages) {
      this.currentPage++;
      this.loadUsers(this.currentPage);
    }
  }

  previousPage(): void {
    if (this.currentPage > 0) {
      this.currentPage--;
      this.loadUsers(this.currentPage);
    }
  }

  createUser(): void {
    this.router.navigate(['/sign-up']);
  }

  viewUserDetails(userId: string): void {
    this.userService.getUserById(userId).subscribe(
      response => {
        Swal.fire({
          title: this.translate.instant('USER_MANAGEMENT_ROLE_DETAILS_TITLE'),
          html: `
            <div style="text-align: left;">
              <p><strong>${this.translate.instant('USER_MANAGEMENT_ROLE_DETAILS_ID_LABEL')}:</strong> ${response.id}</p>
              <p><strong>${this.translate.instant('USER_MANAGEMENT_ROLE_DETAILS_EMAIL_LABEL')}:</strong> ${response.email}</p>
              <p><strong>${this.translate.instant('USER_MANAGEMENT_ROLE_DETAILS_IS_DELETED_LABEL')}:</strong> ${response.isDeleted}</p>
              <p><strong>${this.translate.instant('USER_MANAGEMENT_ROLE_DETAILS_DELETED_AT_LABEL')}:</strong> ${response.deletedAt || 'N/A'}</p>
            </div>`,
          confirmButtonColor: '#6C6D4E',
          confirmButtonText: this.translate.instant('USER_MANAGEMENT_ROLE_DETAILS_OK_BUTTON')
        });
      },
      error => {
        console.error('Error loading user details:', error);
        Swal.fire({
          icon: 'error',
          title: this.translate.instant('USER_MANAGEMENT_CREATE_USER_ERROR_TITLE'),
          text: this.translate.instant('USER_MANAGEMENT_CREATE_USER_ERROR_TEXT'),
          confirmButtonColor: '#6C6D4E'
        });
      }
    );
  }

  editUser(userId: string): void {
    this.userService.getUserById(userId).subscribe(
      response => {
        Swal.fire({
          title: this.translate.instant('USER_MANAGEMENT_EDIT_USER'),
          html:
            `<input id="email" class="swal2-input" placeholder="${this.translate.instant('USER_MANAGEMENT_ROLE_DETAILS_EMAIL_LABEL')}" value="${response.email}">` +
            `<input id="password" class="swal2-input" placeholder="${this.translate.instant('PASSWORD')}" type="password">`,
          focusConfirm: false,
          preConfirm: () => {
            const email = (document.getElementById('email') as HTMLInputElement).value;
            const password = (document.getElementById('password') as HTMLInputElement).value;

            if (email && password) {
              return { email, password };
            } else {
              Swal.showValidationMessage(this.translate.instant('USER_MANAGEMENT_VALIDATION_FILL_FIELDS'));
              return false;
            }
          },
          confirmButtonColor: '#6C6D4E'
        }).then((result) => {
          if (result.isConfirmed && result.value) {
            const updatedUser = result.value!;
            this.userService.updateUser(userId, updatedUser).subscribe(
              response => {
                Swal.fire({
                  icon: 'success',
                  title: this.translate.instant('USER_MANAGEMENT_EDIT_USER_SUCCESS_TITLE'),
                  text: this.translate.instant('USER_MANAGEMENT_EDIT_USER_SUCCESS_TEXT'),
                  confirmButtonColor: '#6C6D4E'
                });
                this.loadUsers(this.currentPage);
              },
              error => {
                Swal.fire({
                  icon: 'error',
                  title: this.translate.instant('USER_MANAGEMENT_EDIT_USER_ERROR_TITLE'),
                  text: this.translate.instant('USER_MANAGEMENT_EDIT_USER_ERROR_TEXT'),
                  confirmButtonColor: '#6C6D4E'
                });
                console.error('Error updating user:', error);
              }
            );
          }
        });
      },
      error => {
        console.error('Error loading user details:', error);
      }
    );
  }

  deleteUser(userId: number): void {
    Swal.fire({
      title: this.translate.instant('USER_MANAGEMENT_CONFIRM_DELETE_TITLE'),
      text: this.translate.instant('USER_MANAGEMENT_CONFIRM_DELETE_TEXT'),
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#6C6D4E',
      cancelButtonColor: '#d33',
      confirmButtonText: this.translate.instant('USER_MANAGEMENT_CONFIRM_DELETE_CONFIRM_BUTTON_TEXT')
    }).then((result) => {
      if (result.isConfirmed) {
        this.userService.deleteUser(userId).subscribe(
          () => {
            Swal.fire({
              icon: 'success',
              title: this.translate.instant('USER_MANAGEMENT_CONFIRM_DELETE_SUCCESS_TITLE'),
              text: this.translate.instant('USER_MANAGEMENT_CONFIRM_DELETE_SUCCESS_TEXT'),
              confirmButtonColor: '#6C6D4E'
            });
            this.loadUsers(this.currentPage);
          },
          error => {
            Swal.fire({
              icon: 'error',
              title: this.translate.instant('USER_MANAGEMENT_CONFIRM_DELETE_ERROR_TITLE'),
              text: this.translate.instant('USER_MANAGEMENT_CONFIRM_DELETE_ERROR_TEXT'),
              confirmButtonColor: '#6C6D4E'
            });
            console.error('Error deleting user:', error);
          }
        );
      }
    });
  }

  restoreUser(): void {
  this.userService.getDeletedUsers().subscribe(
    (deletedUsers: any[]) => {
      let userHtml = '';
      deletedUsers.forEach(user => {
        userHtml += `
          <div style="margin-bottom: 10px; padding: 10px; border: 1px solid #ccc; border-radius: 5px;">
            <p><strong>${this.translate.instant('USER_MANAGEMENT_ROLE_DETAILS_ID_LABEL')}:</strong> ${user.id}</p>
            <p><strong>${this.translate.instant('USER_MANAGEMENT_ROLE_DETAILS_EMAIL_LABEL')}:</strong> ${user.email}</p>
            <p><strong>${this.translate.instant('USER_MANAGEMENT_ROLE_DETAILS_DELETED_AT_LABEL')}:</strong> ${user.deletedAt || 'N/A'}</p>
          </div>
        `;
      });

      Swal.fire({
        title: this.translate.instant('USER_MANAGEMENT_RESTORE_TITLE'),
        html: `
          <div style="text-align: left;">
            ${userHtml}
          </div>
          <input id="userId" class="swal2-input" placeholder="${this.translate.instant('USER_MANAGEMENT_RESTORE_INPUT_LABEL')}">
        `,
        showCancelButton: true,
        confirmButtonColor: '#6C6D4E',
        cancelButtonColor: '#d33',
        confirmButtonText: this.translate.instant('USER_MANAGEMENT_RESTORE_CONFIRM_BUTTON'),
        cancelButtonText: this.translate.instant('USER_MANAGEMENT_RESTORE_CANCEL_BUTTON'),
        preConfirm: () => {
          const userId = (document.getElementById('userId') as HTMLInputElement).value;
          if (!userId) {
            Swal.showValidationMessage(this.translate.instant('USER_MANAGEMENT_VALIDATION_FILL_FIELDS'));
            return false;
          }
          return userId;
        }
      }).then((result) => {
        if (result.isConfirmed && result.value) {
          this.confirmRestoreUser(result.value);
        }
      });
    },
    error => {
      Swal.fire({
        icon: 'error',
        title: this.translate.instant('ERROR_TITLE'),
        text: this.translate.instant('ERROR_LOAD_DELETED_USERS_TEXT'),
        confirmButtonColor: '#6C6D4E'
      });
    }
  );
}

confirmRestoreUser(userId: string): void {
  Swal.fire({
    title: this.translate.instant('USER_MANAGEMENT_CONFIRM_RESTORE_TITLE'),
    text: this.translate.instant('USER_MANAGEMENT_CONFIRM_RESTORE_TEXT'),
    icon: 'warning',
    showCancelButton: true,
    confirmButtonColor: '#6C6D4E',
    cancelButtonColor: '#d33',
    confirmButtonText: this.translate.instant('USER_MANAGEMENT_CONFIRM_RESTORE_CONFIRM_BUTTON_TEXT'),
    cancelButtonText: this.translate.instant('USER_MANAGEMENT_CONFIRM_RESTORE_CANCEL_BUTTON_TEXT')
  }).then((result) => {
    if (result.isConfirmed) {
      this.userService.restoreUser(userId).subscribe(
        () => {
          Swal.fire({
            icon: 'success',
            title: this.translate.instant('USER_MANAGEMENT_RESTORE_SUCCESS_TITLE'),
            text: this.translate.instant('USER_MANAGEMENT_RESTORE_SUCCESS_TEXT'),
            confirmButtonColor: '#6C6D4E'
          });
          this.loadUsers(this.currentPage);
        },
        error => {
          if (error.status === 404) {
            Swal.fire({
              icon: 'error',
              title: this.translate.instant('USER_MANAGEMENT_RESTORE_ERROR_TITLE'),
              text: this.translate.instant('USER_MANAGEMENT_RESTORE_NOT_FOUND_TEXT'),
              confirmButtonColor: '#6C6D4E'
            });
          } else {
            Swal.fire({
              icon: 'error',
              title: this.translate.instant('USER_MANAGEMENT_RESTORE_ERROR_TITLE'),
              text: this.translate.instant('USER_MANAGEMENT_RESTORE_ERROR_TEXT'),
              confirmButtonColor: '#6C6D4E'
            });
          }
        }
      );
    }
  });
  }

  updateUserRoles(userId: number): void {
    const availableRoles = ['ADMIN', 'OPERATOR'];

    Swal.fire({
      title: this.translate.instant('USER_MANAGEMENT_UPDATE_ROLES_TITLE'),
      html: availableRoles.map(role =>
        `<input type="checkbox" id="${role}" value="${role}"> <label for="${role}">${role}</label><br>`
      ).join(''),
      preConfirm: () => {
        const selectedRoles = availableRoles.filter(role => (document.getElementById(role) as HTMLInputElement).checked);
        return selectedRoles;
      },
      confirmButtonColor: '#6C6D4E'
    }).then((result) => {
      if (result.isConfirmed) {
        const roles = result.value!;
        this.userService.updateUserRoles(userId, roles).subscribe(
          () => {
            Swal.fire({
              icon: 'success',
              title: this.translate.instant('USER_MANAGEMENT_UPDATE_ROLES_SUCCESS_TITLE'),
              text: this.translate.instant('USER_MANAGEMENT_UPDATE_ROLES_SUCCESS_TEXT'),
              confirmButtonColor: '#6C6D4E'
            });
            this.loadUsers(this.currentPage);
          },
          error => {
            Swal.fire({
              icon: 'error',
              title: this.translate.instant('USER_MANAGEMENT_UPDATE_ROLES_ERROR_TITLE'),
              text: this.translate.instant('USER_MANAGEMENT_UPDATE_ROLES_ERROR_TEXT'),
              confirmButtonColor: '#6C6D4E'
            });
            console.error('Error updating user roles:', error);
          }
        );
      }
    });
  }
}
