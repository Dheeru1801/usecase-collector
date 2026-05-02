import { CommonModule } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, DestroyRef, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  FormBuilder,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDividerModule } from '@angular/material/divider';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatRadioModule } from '@angular/material/radio';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { Router, RouterModule } from '@angular/router';
import { finalize } from 'rxjs';

import {
  FrequencyOption,
  IdeaSubmissionPayload,
  RoleOption,
  TribeOption,
  WorkaroundOption,
} from '../../models/idea.model';
import { ApiService } from '../../services/api.service';
import { AuthService } from '../../services/auth.service';
import { countWords, maxWordsValidator } from '../../shared/validators/max-words.validator';
import {
  FREQUENCY_OPTIONS,
  ROLE_OPTIONS,
  TRIBE_OPTIONS,
  WORKAROUND_OPTIONS,
} from './idea-form.config';

@Component({
  selector: 'app-idea-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatButtonModule,
    MatCardModule,
    MatDividerModule,
    MatFormFieldModule,
    MatInputModule,
    MatProgressSpinnerModule,
    MatRadioModule,
    MatSelectModule,
    MatSnackBarModule,
    RouterModule,
  ],
  templateUrl: './idea-form.component.html',
  styleUrl: './idea-form.component.scss'
})
export class IdeaFormComponent {
  readonly maxDescriptionWords = 1000;
  readonly tribeOptions = TRIBE_OPTIONS;
  readonly roleOptions = ROLE_OPTIONS;
  readonly frequencyOptions = FREQUENCY_OPTIONS;
  readonly workaroundOptions = WORKAROUND_OPTIONS;

  private readonly formBuilder = inject(FormBuilder);
  private readonly apiService = inject(ApiService);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly snackBar = inject(MatSnackBar);
  private readonly destroyRef = inject(DestroyRef);

  readonly ideaForm = this.formBuilder.group({
    uid: [{ value: '', disabled: true }],
    name: ['', [Validators.required, Validators.maxLength(100)]],
    tribe: ['' as TribeOption | '', [Validators.required]],
    role: ['' as RoleOption | '', [Validators.required]],
    description: ['', [Validators.required, maxWordsValidator(this.maxDescriptionWords)]],
    frequency: ['' as FrequencyOption | '', [Validators.required]],
    workaround: ['' as WorkaroundOption | '', [Validators.required]],
    timeSpent: [{ value: null as number | null, disabled: true }, [Validators.min(0)]],
    suggestion: ['', [Validators.maxLength(2000)]],
  });

  isSubmitting = false;

  constructor() {
    this.initializeAuthenticatedUid();

    this.ideaForm.controls.workaround.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((workaround) => this.updateTimeSpentState(workaround));
  }

  get descriptionWordCount(): number {
    return countWords(this.ideaForm.controls.description.value);
  }

  get showTimeSpentField(): boolean {
    return this.ideaForm.controls.workaround.value === 'Yes';
  }

  onSubmit(): void {
    if (this.ideaForm.invalid) {
      this.ideaForm.markAllAsTouched();
      return;
    }

    this.isSubmitting = true;

    this.apiService
      .submitIdea(this.buildPayload())
      .pipe(finalize(() => (this.isSubmitting = false)))
      .subscribe({
        next: (response) => {
          this.snackBar.open(
            `Idea saved successfully. Reference ID: ${response.ideaId}`,
            'Dismiss',
            { duration: 5000 }
          );
          this.resetForm();
          this.router.navigateByUrl('/dashboard');
        },
        error: (error: HttpErrorResponse) => {
          this.snackBar.open(this.getErrorMessage(error), 'Dismiss', {
            duration: 6000,
          });
        },
      });
  }

  isControlInvalid(controlName: string): boolean {
    const control = this.ideaForm.get(controlName);
    return Boolean(control && control.invalid && (control.dirty || control.touched));
  }

  getControlError(controlName: string): string {
    const control = this.ideaForm.get(controlName);

    if (!control?.errors) {
      return '';
    }

    if (control.errors['required']) {
      return 'This field is required.';
    }

    if (control.errors['maxWords']) {
      return `Please keep the description within ${this.maxDescriptionWords} words.`;
    }

    if (control.errors['min']) {
      return 'Please enter a non-negative value.';
    }

    if (control.errors['maxlength']) {
      return 'The value entered is too long.';
    }

    return 'Please review this field.';
  }

  private buildPayload(): IdeaSubmissionPayload {
    const formValue = this.ideaForm.getRawValue();

    return {
      uid: this.authService.currentUser()?.uid ?? '',
      name: (formValue.name ?? '').trim(),
      tribe: formValue.tribe as TribeOption,
      role: formValue.role as RoleOption,
      description: (formValue.description ?? '').trim(),
      frequency: formValue.frequency as FrequencyOption,
      workaround: formValue.workaround as WorkaroundOption,
      timeSpent: formValue.workaround === 'Yes' ? formValue.timeSpent : null,
      suggestion: (formValue.suggestion ?? '').trim(),
    };
  }

  private updateTimeSpentState(workaround: WorkaroundOption | '' | null): void {
    const timeSpentControl = this.ideaForm.controls.timeSpent;

    if (workaround === 'Yes') {
      timeSpentControl.enable({ emitEvent: false });
      return;
    }

    timeSpentControl.reset(null, { emitEvent: false });
    timeSpentControl.disable({ emitEvent: false });
  }

  private resetForm(): void {
    this.ideaForm.reset({
      uid: this.authService.currentUser()?.uid ?? '',
      name: '',
      tribe: '',
      role: '',
      description: '',
      frequency: '',
      workaround: '',
      timeSpent: null,
      suggestion: '',
    });

    this.ideaForm.markAsPristine();
    this.ideaForm.markAsUntouched();
    this.updateTimeSpentState(this.ideaForm.controls.workaround.value);
    this.initializeAuthenticatedUid();
  }

  private getErrorMessage(error: HttpErrorResponse): string {
    const apiErrors = error.error?.errors;

    if (Array.isArray(apiErrors) && apiErrors.length > 0) {
      return apiErrors[0];
    }

    if (typeof error.error?.message === 'string' && error.error.message) {
      return error.error.message;
    }

    return 'Something went wrong while saving your idea. Please try again.';
  }

  private initializeAuthenticatedUid(): void {
    const uid = this.authService.currentUser()?.uid ?? '';
    this.ideaForm.controls.uid.setValue(uid, { emitEvent: false });
    this.ideaForm.controls.uid.disable({ emitEvent: false });
  }
}
