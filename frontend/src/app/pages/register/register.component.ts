import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <div class="auth-wrap">
      <div class="auth-card card">
        <div class="auth-head">
          <span class="brand-icon">&#128062;</span>
          <h1>Create your account</h1>
          <p class="text-muted">Join PetCare to book appointments</p>
        </div>

        @if (error()) {
          <div class="alert alert-error">{{ error() }}</div>
        }

        <form [formGroup]="form" (ngSubmit)="submit()">
          <div class="form-group">
            <label>Full name</label>
            <input type="text" formControlName="fullName" placeholder="Jane Doe" />
            @if (form.controls.fullName.touched && form.controls.fullName.invalid) {
              <div class="field-error">Full name is required</div>
            }
          </div>
          <div class="form-group">
            <label>Email</label>
            <input type="email" formControlName="email" placeholder="you@example.com" />
            @if (form.controls.email.touched && form.controls.email.invalid) {
              <div class="field-error">Enter a valid email</div>
            }
          </div>
          <div class="form-group">
            <label>Phone (optional)</label>
            <input type="tel" formControlName="phone" placeholder="+1 555 123 4567" />
          </div>
          <div class="form-group">
            <label>Password</label>
            <input type="password" formControlName="password" placeholder="Min 6 characters" />
            @if (form.controls.password.touched && form.controls.password.invalid) {
              <div class="field-error">Password must be at least 6 characters</div>
            }
          </div>
          <button class="btn btn-primary" style="width:100%" [disabled]="loading()">
            {{ loading() ? 'Creating...' : 'Create account' }}
          </button>
        </form>

        <p class="text-muted mt" style="text-align:center;font-size:0.88rem">
          Already have an account? <a routerLink="/login">Sign in</a>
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
        max-width: 420px;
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
export class RegisterComponent {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);

  loading = signal(false);
  error = signal('');

  form = this.fb.nonNullable.group({
    fullName: ['', [Validators.required]],
    email: ['', [Validators.required, Validators.email]],
    phone: [''],
    password: ['', [Validators.required, Validators.minLength(6)]],
  });

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.loading.set(true);
    this.error.set('');
    this.auth.register(this.form.getRawValue()).subscribe({
      next: () => this.router.navigate(['/dashboard']),
      error: (err) => {
        this.error.set(err?.error?.message ?? 'Registration failed');
        this.loading.set(false);
      },
    });
  }
}
