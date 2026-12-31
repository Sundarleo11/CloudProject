import { Component } from '@angular/core';

import { AuthService } from '../auth/auth.service';

@Component({
  selector: 'app-profile',
  template: `
    <section class="page-heading">
      <div>
        <p class="eyebrow">ACCOUNT</p>
        <h1>Profile</h1>
      </div>
    </section>
    <div class="card content-card">
      <div class="card-body">
        <h2 class="h5">Signed-in user</h2>
        <p class="mb-0">{{ username }}</p>
      </div>
    </div>
  `,
  styles: [`
    .page-heading { margin-bottom: 1.5rem; }
    .eyebrow { margin-bottom: .35rem; color: #778398; font-size: .75rem; font-weight: 700; letter-spacing: .08em; }
    h1 { margin: 0; color: #1d2b45; font-size: 1.7rem; font-weight: 700; }
    .content-card { max-width: 42rem; border: 1px solid #e6eaf0; border-radius: .75rem; }
  `]
})
export class ProfileComponent {
  readonly username: string;

  constructor(auth: AuthService) {
    this.username = auth.getUser() || 'User';
  }
}
