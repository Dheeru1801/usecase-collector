import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { finalize } from 'rxjs';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

import { Idea } from '../../models/idea.model';
import { ApiService } from '../../services/api.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatButtonModule,
    MatCardModule,
    MatExpansionModule,
    MatProgressSpinnerModule,
  ],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss',
})
export class DashboardComponent implements OnInit {
  ideas: Idea[] = [];
  isLoading = true;

  private readonly apiService = inject(ApiService);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  get currentUid(): string {
    return this.authService.currentUser()?.uid ?? '';
  }

  ngOnInit(): void {
    this.loadIdeas();
  }

  goToNewSubmission(): void {
    this.router.navigateByUrl('/submit');
  }

  private loadIdeas(): void {
    this.isLoading = true;

    this.apiService
      .getIdeas()
      .pipe(finalize(() => (this.isLoading = false)))
      .subscribe({
        next: (ideas) => {
          this.ideas = ideas;
        },
        error: () => {
          this.ideas = [];
        },
      });
  }
}
