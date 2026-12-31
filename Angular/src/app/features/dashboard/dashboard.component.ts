import { Component } from '@angular/core';

@Component({
  selector: 'app-dashboard',
  template: `
    <section class="page-heading">
      <div>
        <p class="eyebrow">OVERVIEW</p>
        <h1>Dashboard</h1>
      </div>
    </section>
    <div class="welcome-card">
      <h2>Welcome to Pension Management</h2>
      <p>Choose a service from the navigation menu to view pensioner information or process a pension request.</p>
    </div>
  `,
  styles: [`
    .page-heading { margin-bottom: 1.5rem; }
    .eyebrow { margin-bottom: .35rem; color: #778398; font-size: .75rem; font-weight: 700; letter-spacing: .08em; }
    h1 { margin: 0; color: #1d2b45; font-size: 1.7rem; font-weight: 700; }
    .welcome-card { padding: 2rem; border: 1px solid #e6eaf0; border-radius: .75rem; background: #fff; }
    h2 { color: #1d2b45; font-size: 1.25rem; font-weight: 700; }
    p { max-width: 42rem; margin-bottom: 0; color: #738096; }
  `]
})
export class DashboardComponent { }
