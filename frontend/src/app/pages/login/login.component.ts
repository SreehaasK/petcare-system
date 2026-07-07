import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <div class="auth-wrap">
      <div class="auth-card card">
        <div class="auth-head">
          <span class="brand-icon">&#128062;</span>
          <h1>Welcome back</h1>
          <p class="text-muted">Sign in to manage your pets &amp; appointments</p>
        </div>

        @if (error()) {
          <div class="alert alert-error">{{ error() }}</div>
        }

        <form [formGroup]="form" (ngSubmit)="submit()">
          <div class="form-group">
            <label>Email</label>
            <input type="email" formControlName="email" placeholder="you@example.com" />
            @if (form.controls.email.touched && form.controls.email.invalid) {
              <div class="field-error">Enter a valid email</div>
            }
          </div>
          <div class="form-group">
            <label>Password</label>
            <input type="password" formControlName="password" placeholder="********" />
            @if (form.controls.password.touched && form.controls.password.invalid) {
              <div class="field-error">Password is required</div>
            }
          </div>
          <button class="btn btn-primary" style="width:100%" [disabled]="loading()">
            {{ loading() ? 'Signing in...' : 'Sign in' }}
          </button>
        </form>

        <p class="text-muted mt" style="text-align:center;font-size:0.88rem">
          No account? <a routerLink="/register">Create one</a>
        </p>
      </div>
    </div>
  `,
  styles: [
    `
      .auth-wrap {
        min-height: 100vh;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 1.5rem;
        background: linear-gradient(135deg, #eef2ff, #f0fdfa);
      }
      .auth-card {
        width: 100%;
        max-width: 400px;
      }
      .auth-head {
        text-align: center;
        margin-bottom: 1.5rem;
      }
      .brand-icon {
        font-size: 2.5rem;
      }
      .auth-head h1 {
        margin-top: 0.5rem;
        font-size: 1.5rem;
      }
    `,
  ],
})
export class LoginComponent {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);

  loading = signal(false);
  error = signal('');

  form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required]],
  });

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.loading.set(true);
    this.error.set('');
    const { email, password } = this.form.getRawValue();
    this.auth.login(email, password).subscribe({
      next: () => this.router.navigate(['/dashboard']),
      error: (err) => {
        this.error.set(err?.error?.message ?? 'Login failed');
        this.loading.set(false);
      },
    });
  }
}
