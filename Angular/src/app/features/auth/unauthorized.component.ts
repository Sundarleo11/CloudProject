import { Component } from '@angular/core';
import { ButtonModule } from 'primeng/button';
import { Router } from '@angular/router';

import { AuthService } from '../../core/auth/auth.service';

@Component({
  selector: 'app-unauthorized',
  standalone: true,
  imports: [ButtonModule],
  template: `
    <main class="restricted-page">
      <section class="restricted-card">
        <p class="status-code">401</p>
        <h1>Access Restricted</h1>
        <p>You need to sign in to access this page.</p>
        <button pButton type="button" label="Go to Login" (click)="goToLogin()"></button>
      </section>
    </main>
  `,
  styles: [`
    :host { display: block; min-height: 100vh; }
    .restricted-page { display: flex; align-items: center; justify-content: center; min-height: 100vh; padding: 1rem; background: #f4f6fb; }
    .restricted-card {
      width: 100%;
      max-width: 440px;
      padding: 2.5rem;
      border: 1px solid #e6eaf0;
      border-radius: 1rem;
      background: #fff;
      text-align: center;
      box-shadow: 0 1rem 2.5rem rgba(32, 45, 70, .08);
    }
    .status-code { margin: 0; color: #4967cf; font-size: 3.5rem; font-weight: 800; }
    h1 { margin: .25rem 0 .75rem; color: #1d2b45; font-size: 1.6rem; }
    p:not(.status-code) { margin-bottom: 1.5rem; color: #738096; }
  `]
})
export class UnauthorizedComponent {
  constructor(private auth: AuthService, private router: Router) { }

  goToLogin(): void {
    this.auth.logout();
    this.router.navigate(['/login'], { replaceUrl: true });
  }
}
