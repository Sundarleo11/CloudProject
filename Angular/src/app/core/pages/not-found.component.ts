import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ButtonModule } from 'primeng/button';

@Component({
  selector: 'app-not-found',
  standalone: true,
  imports: [ButtonModule, RouterLink],
  template: `
    <section class="message-page">
      <p class="status-code">404</p>
      <h1>Page not found</h1>
      <p>The page you requested does not exist.</p>
      <a pButton routerLink="/dashboard" label="Back to dashboard"></a>
    </section>
  `,
  styles: [`
    .message-page { padding: 4rem 1rem; text-align: center; }
    .status-code { margin: 0; color: #4967cf; font-size: 4rem; font-weight: 800; }
    h1 { color: #1d2b45; font-size: 1.8rem; }
    p:not(.status-code) { color: #6f7a8d; }
  `]
})
export class NotFoundComponent { }
