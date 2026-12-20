import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthenticationService } from '../services/authentication.service';

@Component({
  selector: 'app-login', standalone: true, imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './login.component.html'
})
export class LoginComponent {
  private readonly auth = inject(AuthenticationService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly builder = inject(FormBuilder);
  busy = false;
  error = this.route.snapshot.queryParamMap.has('expired') ? 'Your session ended. Please log in again.' : '';
  readonly form = this.builder.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required]
  });

  login() {
    this.form.markAllAsTouched();
    if (this.form.invalid || this.busy) return;
    this.busy = true;
    this.error = '';
    const { email, password } = this.form.getRawValue();
    this.auth.login(email.trim(), password).subscribe({
      next: () => {
        const requested = this.route.snapshot.queryParamMap.get('returnUrl') || '/';
        const destination = requested === '/' || requested === '/customers' || /^\/add-trip(?:\?|$)/.test(requested) ||
          /^\/edit-trip\/[A-Za-z0-9_-]{1,64}(?:\?|$)/.test(requested) ? requested : '/';
        this.router.navigateByUrl(destination);
      },
      error: error => {
        this.error = error.status === 0 ? 'Unable to connect. Please try again.' :
          error.error?.message || 'Unable to log in. Please try again.';
        this.form.controls.password.reset();
        this.busy = false;
      }
    });
  }
}
