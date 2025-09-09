import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { RoleService } from '../../services/role.service';
import { CommonModule } from '@angular/common';
import { HttpClientModule } from '@angular/common/http';
import Swal from 'sweetalert2';
import { TranslateService, TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-role-management',
  standalone: true,
  imports: [CommonModule, HttpClientModule, TranslateModule],
  templateUrl: './role-management.component.html',
  styleUrls: ['./role-management.component.scss'],
  providers: [RoleService]
})
export class RoleManagementComponent implements OnInit {
  roles: any[] = [];
  currentPage: number = 0;
  totalPages: number = 0;
  pageSize: number = 20;

  constructor(private roleService: RoleService, private router: Router, private translate: TranslateService) {}

  ngOnInit(): void {
    this.loadRoles(this.currentPage, this.pageSize);
  }

  loadRoles(page: number, size: number): void {
    this.roleService.getAllRoles(page, size).subscribe(
      response => {
        this.roles = response.content;
        this.totalPages = response.totalPages;
      },
      error => {
        console.error(this.translate.instant('ROLE_MANAGEMENT_ERROR_LOADING_ROLES'), error);
      }
    );
  }

  nextPage(): void {
    if (this.currentPage + 1 < this.totalPages) {
      this.currentPage++;
      this.loadRoles(this.currentPage, this.pageSize);
    }
  }

  previousPage(): void {
    if (this.currentPage > 0) {
      this.currentPage--;
      this.loadRoles(this.currentPage, this.pageSize);
    }
  }

  viewRoleDetails(roleId: number): void {
    this.roleService.getRoleById(roleId).subscribe(
      response => {
        const usersHtml = response.users.map((user: any) => `
          <div style="margin-bottom: 10px;">
            <p><strong>ID:</strong> ${user.id}</p>
            <p><strong>${this.translate.instant('ROLE_MANAGEMENT_ROLE_DETAILS_USERS_LABEL')}</strong> ${user.email}</p>
            <p><strong>${this.translate.instant('ROLE_MANAGEMENT_ROLE_DETAILS_IS_DELETED_LABEL')}</strong> ${user.isDeleted}</p>
            <p><strong>${this.translate.instant('ROLE_MANAGEMENT_ROLE_DETAILS_DELETED_AT_LABEL')}</strong> ${user.deletedAt || 'N/A'}</p>
          </div>
        `).join('');
  
        Swal.fire({
          title: this.translate.instant('ROLE_MANAGEMENT_ROLE_DETAILS_TITLE'),
          html: `
            <div style="text-align: left;">
              <p><strong>${this.translate.instant('ROLE_MANAGEMENT_ROLE_DETAILS_ID_LABEL')}:</strong> ${response.id}</p>
              <p><strong>${this.translate.instant('ROLE_MANAGEMENT_ROLE_DETAILS_AUTHORITY_LABEL')}:</strong> ${response.authority}</p>
              <p><strong>${this.translate.instant('ROLE_MANAGEMENT_ROLE_DETAILS_USERS_LABEL')}:</strong></p>
              <div style="border: 1px solid #ccc; padding: 10px; border-radius: 5px;">
                ${usersHtml}
              </div>
            </div>
          `,
          confirmButtonColor: '#6C6D4E',
          confirmButtonText: this.translate.instant('ROLE_MANAGEMENT_ROLE_DETAILS_OK_BUTTON')
        });
      },
      error => {
        console.error(this.translate.instant('ROLE_MANAGEMENT_ERROR_LOADING_ROLES'), error);
        Swal.fire({
          icon: 'error',
          title: this.translate.instant('ROLE_MANAGEMENT_CONFIRM_DELETE_ERROR_TITLE'),
          text: this.translate.instant('ROLE_MANAGEMENT_CONFIRM_DELETE_ERROR_TEXT'),
          confirmButtonColor: '#6C6D4E'
        });
      }
    );
  }

  createRole(): void {
    Swal.fire({
      title: this.translate.instant('ROLE_MANAGEMENT_CREATE_ROLE'),
      input: 'select',
      inputOptions: {
        ADMIN: 'ADMIN',
        OPERATOR: 'OPERATOR'
      },
      inputPlaceholder: this.translate.instant('ROLE_MANAGEMENT_CREATE_ROLE_INPUT_PLACEHOLDER'),
      showCancelButton: true,
      confirmButtonColor: '#6C6D4E',
      cancelButtonColor: '#d33',
      confirmButtonText: this.translate.instant('ROLE_MANAGEMENT_CREATE_ROLE_CONFIRM_BUTTON'),
      preConfirm: (authority) => {
        return this.roleService.createRole(authority).toPromise().then(
          response => {
            Swal.fire({
              icon: 'success',
              title: this.translate.instant('ROLE_MANAGEMENT_CREATE_ROLE_SUCCESS_TITLE'),
              text: this.translate.instant('ROLE_MANAGEMENT_CREATE_ROLE_SUCCESS_TEXT'),
              confirmButtonColor: '#6C6D4E'
            });
            this.loadRoles(this.currentPage, this.pageSize);
          },
          error => {
            Swal.fire({
              icon: 'error',
              title: this.translate.instant('ROLE_MANAGEMENT_CREATE_ROLE_ERROR_TITLE'),
              text: this.translate.instant('ROLE_MANAGEMENT_CREATE_ROLE_ERROR_TEXT'),
              confirmButtonColor: '#6C6D4E'
            });
          }
        );
      }
    });
  }

  editRole(roleId: number): void {
    Swal.fire({
      title: this.translate.instant('ROLE_MANAGEMENT_EDIT_ROLE'),
      input: 'select',
      inputOptions: {
        ADMIN: 'ADMIN',
        OPERATOR: 'OPERATOR'
      },
      inputPlaceholder: this.translate.instant('ROLE_MANAGEMENT_EDIT_ROLE_INPUT_PLACEHOLDER'),
      showCancelButton: true,
      confirmButtonColor: '#6C6D4E',
      cancelButtonColor: '#d33',
      confirmButtonText: this.translate.instant('ROLE_MANAGEMENT_EDIT_ROLE_CONFIRM_BUTTON'),
      preConfirm: (authority) => {
        return this.roleService.updateRole(roleId, authority).toPromise().then(
          response => {
            Swal.fire({
              icon: 'success',
              title: this.translate.instant('ROLE_MANAGEMENT_EDIT_ROLE_SUCCESS_TITLE'),
              text: this.translate.instant('ROLE_MANAGEMENT_EDIT_ROLE_SUCCESS_TEXT'),
              confirmButtonColor: '#6C6D4E'
            });
            this.loadRoles(this.currentPage, this.pageSize);
          },
          error => {
            Swal.fire({
              icon: 'error',
              title: this.translate.instant('ROLE_MANAGEMENT_EDIT_ROLE_ERROR_TITLE'),
              text: this.translate.instant('ROLE_MANAGEMENT_EDIT_ROLE_ERROR_TEXT'),
              confirmButtonColor: '#6C6D4E'
            });
          }
        );
      }
    });
  }

  deleteRole(roleId: number): void {
    Swal.fire({
      title: this.translate.instant('ROLE_MANAGEMENT_CONFIRM_DELETE_TITLE'),
      text: this.translate.instant('ROLE_MANAGEMENT_CONFIRM_DELETE_TEXT'),
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#6C6D4E',
      cancelButtonColor: '#d33',
      confirmButtonText: this.translate.instant('ROLE_MANAGEMENT_CONFIRM_DELETE_CONFIRM_BUTTON_TEXT'),
      cancelButtonText: this.translate.instant('ROLE_MANAGEMENT_CONFIRM_DELETE_CANCEL_BUTTON_TEXT')
    }).then((result) => {
      if (result.isConfirmed) {
        this.roleService.deleteRole(roleId).subscribe(
          response => {
            Swal.fire({
              icon: 'success',
              title: this.translate.instant('ROLE_MANAGEMENT_CONFIRM_DELETE_SUCCESS_TITLE'),
              text: this.translate.instant('ROLE_MANAGEMENT_CONFIRM_DELETE_SUCCESS_TEXT'),
              confirmButtonColor: '#6C6D4E'
            });
            this.loadRoles(this.currentPage, this.pageSize);
          },
          error => {
            Swal.fire({
              icon: 'error',
              title: this.translate.instant('ROLE_MANAGEMENT_CONFIRM_DELETE_ERROR_TITLE'),
              text: this.translate.instant('ROLE_MANAGEMENT_CONFIRM_DELETE_ERROR_TEXT'),
              confirmButtonColor: '#6C6D4E'
            });
          }
        );
      }
    });
  }
}
