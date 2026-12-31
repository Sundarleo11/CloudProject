import { Injectable } from '@angular/core';
import {
  HttpErrorResponse,
  HttpEvent,
  HttpHandler,
  HttpInterceptor,
  HttpRequest
} from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';

import { environment } from '../../../environments/environment';
import { AuthSessionService } from './auth-session.service';

@Injectable()
export class AuthInterceptor implements HttpInterceptor {
  private readonly loginUrl = '/auth/api/authenticate';
  private readonly apiPaths = ['/auth/api/', '/pensioner/api/', '/process/api/', '/disbursement/api/'];

  constructor(
    private session: AuthSessionService,
    private router: Router
  ) { }

  intercept(request: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    const apiRequest = this.isApiRequest(request.url);
    const isLoginRequest = request.url.indexOf(this.loginUrl) !== -1;
    const token = apiRequest && !isLoginRequest ? this.session.getToken() : null;
    const authorizedRequest = token
      ? request.clone({ setHeaders: { Authorization: 'Bearer ' + token } })
      : request;

    return next.handle(authorizedRequest).pipe(
      catchError((error: any) => {
        if (apiRequest && !isLoginRequest && error instanceof HttpErrorResponse && error.status === 401) {
          this.session.clear();
          this.router.navigate(['/unauthorized'], { replaceUrl: true });
        }
        return throwError(error);
      })
    );
  }

  private isApiRequest(url: string): boolean {
    try {
      const requestUrl = new URL(url, window.location.origin);
      const apiUrl = new URL(environment.apiBaseUrl);
      return requestUrl.origin === apiUrl.origin &&
        this.apiPaths.some(path => requestUrl.pathname.indexOf(path) === 0);
    } catch (error) {
      return false;
    }
  }
}
