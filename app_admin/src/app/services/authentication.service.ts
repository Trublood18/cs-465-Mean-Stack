import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { tap } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class AuthenticationService {
  private readonly http = inject(HttpClient);
  private readonly key = 'travlr-admin-token';

  get token(): string | null {
    const token = sessionStorage.getItem(this.key);
    if (!token) return null;
    try {
      const claims = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
      if (typeof claims.exp === 'number' && claims.exp * 1000 > Date.now()) return token;
    } catch {}
    this.logout();
    return null;
  }

  login(email: string, password: string) {
    return this.http.post<{ token: string }>('/api/login', { email, password }).pipe(
      tap(result => sessionStorage.setItem(this.key, result.token))
    );
  }

  logout() { sessionStorage.removeItem(this.key); }
}
