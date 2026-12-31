import { Component } from '@angular/core';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  template: `
    <section class="page-heading">
      <div>
        <p class="eyebrow">OVERVIEW</p>
        <h1>Dashboard</h1>
      </div>
    </section>
    <div class="rounded-xl border border-gray-200 bg-white p-8 shadow-sm">
      <h2 class="mb-3 text-xl font-bold text-gray-800">Welcome to Pension Management</h2>
      <p class="mb-0 max-w-2xl text-gray-600">
        Choose a service from the navigation menu to view pensioner information or process a pension request.
      </p>
    </div>
  `,
  styles: [`
    .page-heading { margin-bottom: 1.5rem; }
    .eyebrow { margin-bottom: .35rem; color: #778398; font-size: .75rem; font-weight: 700; letter-spacing: .08em; }
    h1 { margin: 0; color: #1d2b45; font-size: 1.7rem; font-weight: 700; }
  `]
})
export class DashboardComponent { }
