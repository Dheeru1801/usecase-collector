import { CommonModule } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { finalize } from 'rxjs';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';

import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatButtonModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatProgressSpinnerModule,
    MatSnackBarModule,
  ],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss',
})
export class LoginComponent {
  private readonly formBuilder = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly snackBar = inject(MatSnackBar);

  readonly loginForm = this.formBuilder.group({
    uid: ['', [Validators.required]],
    password: ['', [Validators.required]],
  });

  readonly setupForm = this.formBuilder.group({
    uid: ['', [Validators.required]],
    password: ['', [Validators.required, Validators.minLength(6)]],
    confirmPassword: ['', [Validators.required]],
  });

  mode: 'login' | 'setup' = 'login';
  isSubmitting = false;

  submitLogin(): void {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    this.isSubmitting = true;
    const payload = this.loginForm.getRawValue();

    this.authService
      .login({
        uid: payload.uid ?? '',
        password: payload.password ?? '',
      })
      .pipe(finalize(() => (this.isSubmitting = false)))
      .subscribe({
        next: () => this.router.navigateByUrl('/submit'),
        error: (error: HttpErrorResponse) => {
          if (error.error?.code === 'PASSWORD_SETUP_REQUIRED') {
            const normalizedUid = (payload.uid ?? '').trim().toUpperCase();
            this.mode = 'setup';
            this.setupForm.patchValue({
              uid: normalizedUid,
              password: '',
              confirmPassword: '',
            });
            this.snackBar.open(
              'Password was not set for this UID. Create one to continue.',
              'Dismiss',
              { duration: 5000 }
            );
            return;
          }

          this.snackBar.open(this.getErrorMessage(error), 'Dismiss', {
            duration: 5000,
          });
        },
      });
  }

  submitPasswordSetup(): void {
    if (this.setupForm.invalid) {
      this.setupForm.markAllAsTouched();
      return;
    }

    const password = this.setupForm.controls.password.value ?? '';
    const confirmPassword = this.setupForm.controls.confirmPassword.value ?? '';

    if (password !== confirmPassword) {
      this.setupForm.controls.confirmPassword.setErrors({ passwordMismatch: true });
      return;
    }

    this.isSubmitting = true;
    const payload = this.setupForm.getRawValue();

    this.authService
      .setPassword({
        uid: payload.uid ?? '',
        password: payload.password ?? '',
      })
      .pipe(finalize(() => (this.isSubmitting = false)))
      .subscribe({
        next: () => {
          this.snackBar.open('Password created successfully.', 'Dismiss', {
            duration: 4000,
          });
          this.router.navigateByUrl('/submit');
        },
        error: (error: HttpErrorResponse) => {
          this.snackBar.open(this.getErrorMessage(error), 'Dismiss', {
            duration: 5000,
          });
        },
      });
  }

  switchToLogin(): void {
    this.mode = 'login';
  }

  isControlInvalid(formName: 'login' | 'setup', controlName: string): boolean {
    const control =
      formName === 'login'
        ? this.loginForm.get(controlName)
        : this.setupForm.get(controlName);

    return Boolean(control && control.invalid && (control.dirty || control.touched));
  }

  getControlError(formName: 'login' | 'setup', controlName: string): string {
    const control =
      formName === 'login'
        ? this.loginForm.get(controlName)
        : this.setupForm.get(controlName);

    if (!control?.errors) {
      return '';
    }

    if (control.errors['required']) {
      return 'This field is required.';
    }

    if (control.errors['minlength']) {
      return 'Password must be at least 6 characters long.';
    }

    if (control.errors['passwordMismatch']) {
      return 'Passwords do not match.';
    }

    return 'Please review this field.';
  }

  private getErrorMessage(error: HttpErrorResponse): string {
    if (typeof error.error?.message === 'string' && error.error.message) {
      return error.error.message;
    }

    return 'Something went wrong. Please try again.';
  }
}
