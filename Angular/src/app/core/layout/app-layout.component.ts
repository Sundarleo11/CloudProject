import { Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { Subscription } from 'rxjs';

import { AuthService } from '../auth/auth.service';
import { AuthSessionService } from '../auth/auth-session.service';

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive, RouterOutlet],
  templateUrl: './app-layout.component.html',
  styleUrls: ['./app-layout.component.scss']
})
export class AppLayoutComponent implements OnInit, OnDestroy {
  username: string;
  menuOpen = false;
  private expirySubscription: Subscription;

  constructor(
    private auth: AuthService,
    private session: AuthSessionService,
    private router: Router
  ) { }

  ngOnInit(): void {
    this.username = this.auth.getUser() || 'User';
    this.expirySubscription = this.session.expired$.subscribe(() => {
      this.router.navigate(['/unauthorized'], { replaceUrl: true });
    });
  }

  ngOnDestroy(): void {
    if (this.expirySubscription) {
      this.expirySubscription.unsubscribe();
    }
  }

  get avatarInitial(): string {
    return this.username ? this.username.charAt(0).toUpperCase() : 'U';
  }

  toggleMenu(): void {
    this.menuOpen = !this.menuOpen;
  }

  closeMenu(): void {
    this.menuOpen = false;
  }

  logout(): void {
    this.auth.logout();
    this.router.navigate(['/login'], { replaceUrl: true });
  }
}
