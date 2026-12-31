import { Component } from '@angular/core';

import { AuthService } from '../auth/auth.service';

@Component({
  selector: 'app-profile',
  standalone: true,
  template: `
    <section class="page-heading">
      <div>
        <p class="eyebrow">ACCOUNT</p>
        <h1>Profile</h1>
      </div>
    </section>
    <div class="max-w-2xl rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
      <h2 class="mb-3 text-lg font-semibold text-gray-800">Signed-in user</h2>
      <p class="m-0 text-gray-600">{{ username }}</p>
    </div>
  `,
  styles: [`
    .page-heading { margin-bottom: 1.5rem; }
    .eyebrow { margin-bottom: .35rem; color: #778398; font-size: .75rem; font-weight: 700; letter-spacing: .08em; }
    h1 { margin: 0; color: #1d2b45; font-size: 1.7rem; font-weight: 700; }
  `]
})
export class ProfileComponent {
  readonly username: string;

  constructor(auth: AuthService) {
    this.username = auth.getUser() || 'User';
  }
}
