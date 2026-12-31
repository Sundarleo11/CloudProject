import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';

import { environment } from '../../../environments/environment';
import { AuthSessionService } from './auth-session.service';

const loginUrl = '/auth/api/authenticate';
const apiPaths = ['/auth/api/', '/pensioner/api/', '/process/api/', '/disbursement/api/'];

export const authInterceptor: HttpInterceptorFn = (request, next) => {
  const session = inject(AuthSessionService);
  const router = inject(Router);
  const apiRequest = isApiRequest(request.url);
  const isLoginRequest = request.url.indexOf(loginUrl) !== -1;
  const token = apiRequest && !isLoginRequest ? session.getToken() : null;
  const authorizedRequest = token
    ? request.clone({ setHeaders: { Authorization: 'Bearer ' + token } })
    : request;

  return next(authorizedRequest).pipe(
    catchError((error: unknown) => {
      if (apiRequest && !isLoginRequest && error instanceof HttpErrorResponse && error.status === 401) {
        session.clear();
        void router.navigate(['/unauthorized'], { replaceUrl: true });
      }
      return throwError(() => error);
    })
  );
};

function isApiRequest(url: string): boolean {
  try {
    const requestUrl = new URL(url, window.location.origin);
    const apiUrl = new URL(environment.apiBaseUrl);
    return requestUrl.origin === apiUrl.origin &&
      apiPaths.some(path => requestUrl.pathname.indexOf(path) === 0);
  } catch {
    return false;
  }
}
