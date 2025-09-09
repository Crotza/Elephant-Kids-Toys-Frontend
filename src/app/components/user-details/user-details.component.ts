import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-user-details',
  standalone: true,
  imports: [CommonModule, TranslateModule],
  templateUrl: './user-details.component.html',
  styleUrl: './user-details.component.scss'
})
export class UserDetailsComponent implements OnInit {
  selectedUser: any = null;

  constructor(
    public dialogRef: MatDialogRef<UserDetailsComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { id: number },
    private http: HttpClient
  ) { }

  ngOnInit(): void {
    this.loadUserDetails(this.data.id);
  }

  loadUserDetails(userId: number): void {
    const token = localStorage.getItem('token');
    const headers = new HttpHeaders({
      'Authorization': `${token}`
    });

    this.http.get<any>(`http://localhost:8080/users/${userId}`, { headers }).subscribe(
      response => {
        this.selectedUser = response;
      },
      error => {
        console.error('Error loading user details:', error);
      }
    );
  }

  closeDialog(): void {
    this.dialogRef.close();
  }
}