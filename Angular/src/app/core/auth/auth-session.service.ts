import { Injectable } from '@angular/core';
import { Observable, Subject } from 'rxjs';

interface TokenClaims {
  sub?: string;
  username?: string;
  exp?: number;
}

@Injectable({
  providedIn: 'root'
})
export class AuthSessionService {
  private readonly tokenKey = 'pension.accessToken';
  private readonly expiredSubject = new Subject<void>();
  private expiryTimer: number | undefined;
  readonly expired$: Observable<void> = this.expiredSubject.asObservable();

  constructor() {
    const token = sessionStorage.getItem(this.tokenKey);
    if (token) {
      const claims = this.readClaims(token);
      if (claims && this.isCurrent(claims)) {
        this.scheduleExpiry(claims.exp);
      } else {
        this.clearSession(false);
      }
    }
  }

  setToken(token: string): void {
    const claims = this.readClaims(token);
    if (!claims || !this.isCurrent(claims)) {
      throw new Error('The authorization service returned an invalid or expired token.');
    }

    sessionStorage.setItem(this.tokenKey, token);
    this.scheduleExpiry(claims.exp);
  }

  getToken(): string | null {
    const token = sessionStorage.getItem(this.tokenKey);
    if (!token) {
      return null;
    }

    const claims = this.readClaims(token);
    if (!claims || !this.isCurrent(claims)) {
      this.clearSession(true);
      return null;
    }
    return token;
  }

  getUser(): string | null {
    const token = this.getToken();
    if (!token) {
      return null;
    }
    const claims = this.readClaims(token);
    return claims ? claims.sub || claims.username || null : null;
  }

  clear(): void {
    this.clearSession(false);
  }

  private readClaims(token: string): TokenClaims | null {
    const parts = token.split('.');
    if (parts.length !== 3) {
      return null;
    }

    try {
      let payload = parts[1].replace(/-/g, '+').replace(/_/g, '/');
      while (payload.length % 4 !== 0) {
        payload += '=';
      }
      const decoded = window.atob(payload);
      return JSON.parse(decoded) as TokenClaims;
    } catch (error) {
      return null;
    }
  }

  private isCurrent(claims: TokenClaims): boolean {
    return typeof claims.exp === 'number' && claims.exp * 1000 > Date.now();
  }

  private scheduleExpiry(expiration: number): void {
    window.clearTimeout(this.expiryTimer);
    const delay = expiration * 1000 - Date.now();
    if (delay <= 0) {
      this.clearSession(true);
      return;
    }
    this.expiryTimer = window.setTimeout(() => this.clearSession(true), delay);
  }

  private clearSession(notify: boolean): void {
    window.clearTimeout(this.expiryTimer);
    sessionStorage.removeItem(this.tokenKey);
    if (notify) {
      this.expiredSubject.next();
    }
  }
}
