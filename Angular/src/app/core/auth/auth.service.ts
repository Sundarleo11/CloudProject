import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';

import { environment } from '../../../environments/environment';
import { User } from '../../interface/User';
import { AuthSessionService } from './auth-session.service';

interface LoginResponse {
  token: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  constructor(
    private http: HttpClient,
    private session: AuthSessionService
  ) { }

  login(user: User): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(
      environment.apiBaseUrl + '/auth/api/authenticate',
      user
    ).pipe(
      tap(response => this.session.setToken(response.token))
    );
  }

  logout(): void {
    this.session.clear();
  }

  isLoggedIn(): boolean {
    return this.session.getToken() !== null;
  }

  getUser(): string | null {
    return this.session.getUser();
  }
}
