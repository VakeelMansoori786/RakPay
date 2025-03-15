import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { MessageService } from 'primeng/api';
import { AuthService } from 'src/app/paypark/services/auth.service';

@Component({
  selector: 'app-change-password',
  templateUrl: './change-password.component.html',
  styleUrls: ['./change-password.component.scss']
})
export class ChangePasswordComponent {
  changePasswordForm: FormGroup;
  loading = false;

  constructor(
    private formBuilder: FormBuilder,
    private router: Router,
    private authService: AuthService,
    private messageService: MessageService
  ) {}

  ngOnInit() {
    this.changePasswordForm = this.formBuilder.group({
      CurrentPassword: ['', Validators.required],
      NewPassword: ['', [Validators.required, Validators.minLength(6)]],
      ConfirmPassword: ['', Validators.required]
    }, { validators: this.passwordMatchValidator });
  }
  
  passwordMatchValidator(formGroup: FormGroup) {
    const newPassword = formGroup.get('NewPassword');
    const confirmPassword = formGroup.get('ConfirmPassword');
  
    if (confirmPassword.errors && !confirmPassword.errors['mismatch']) {
      return; // Return if other validators have already found an error
    }
  
    if (newPassword.value !== confirmPassword.value) {
      confirmPassword.setErrors({ mismatch: true });
    } else {
      confirmPassword.setErrors(null);
    }
  }
  
  changePassword(model: any) {
    if (!this.changePasswordForm.valid) {
      this.changePasswordForm.markAllAsTouched();
  
      if (this.changePasswordForm.hasError('mismatch')) {
        this.messageService.add({ 
          severity: 'warn', 
          summary: 'Warning', 
          detail: 'New Password and Confirm Password do not match.' 
        });
      } else {
        this.messageService.add({ 
          severity: 'warn', 
          summary: 'Warning', 
          detail: 'Please enter all the required fields correctly.' 
        });
      }
      return;
    }
  
    this.loading = true;
  
    const request = {
      oldPassword: model.CurrentPassword,
      newPassword: model.NewPassword
    };
  
    this.authService.changePassword(request).subscribe(
   
      (response: any) => {
        debugger
        this.loading = false;
  
        if (!response.isError) {
          this.messageService.add({ 
            severity: 'success', 
            summary: 'Success', 
            detail: response.msg
          });
          this.router.navigate(['/']);
        } else {
          this.messageService.add({ 
            severity: 'error', 
            summary: 'Error', 
            detail: response.msg 
          });
        }
      },
      (error: any) => {
        this.loading = false;
  
        this.messageService.add({ 
          severity: 'error', 
          summary: 'Error', 
          detail: 'An error occurred while changing the password. Please try again.' 
        });
      }
    );
  }
  
}
