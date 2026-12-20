import { inject } from '@angular/core';
import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { AuthenticationService } from './authentication.service';

export const authInterceptor: HttpInterceptorFn = (request, next) => {
  const auth = inject(AuthenticationService);
  const router = inject(Router);
  const token = auth.token;
  const apiRequest = request.url.startsWith('/api/');
  if (apiRequest && token) {
    request = request.clone({ setHeaders: { Authorization: 'Bearer ' + token } });
  }
  return next(request).pipe(catchError((error: HttpErrorResponse) => {
    if (apiRequest && error.status === 401 && request.url !== '/api/login') {
      auth.logout();
      router.navigate(['/login'], { queryParams: { returnUrl: router.url, expired: '1' } });
    }
    return throwError(() => error);
  }));
};
