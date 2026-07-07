import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet, Router } from '@angular/router';
import { AuthService } from './services/auth.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    @if (auth.isLoggedIn()) {
      <nav class="navbar">
        <div class="nav-inner">
          <a routerLink="/dashboard" class="brand">
            <span class="brand-icon">&#128062;</span> PetCare
          </a>
          <div class="nav-links">
            <a routerLink="/dashboard" routerLinkActive="active">Dashboard</a>
            <a routerLink="/pets" routerLinkActive="active">Pets</a>
            <a routerLink="/appointments" routerLinkActive="active">Appointments</a>
            @if (auth.isAdmin()) {
              <a routerLink="/clients" routerLinkActive="active">Clients</a>
            }
          </div>
          <div class="nav-user">
            <span class="user-chip">
              {{ auth.user()?.fullName }}
              <span class="role-tag">{{ auth.user()?.role }}</span>
            </span>
            <button class="btn btn-ghost btn-sm" (click)="logout()">Logout</button>
          </div>
        </div>
      </nav>
    }
    <router-outlet />
  `,
  styles: [
    `
      .navbar {
        background: #fff;
        border-bottom: 1px solid var(--border);
        position: sticky;
        top: 0;
        z-index: 40;
      }
      .nav-inner {
        max-width: 1100px;
        margin: 0 auto;
        padding: 0.75rem 1.5rem;
        display: flex;
        align-items: center;
        gap: 1.5rem;
      }
      .brand {
        font-weight: 700;
        font-size: 1.15rem;
        color: var(--text);
        display: flex;
        align-items: center;
        gap: 0.4rem;
      }
      .brand-icon {
        font-size: 1.3rem;
      }
      .nav-links {
        display: flex;
        gap: 0.35rem;
        flex: 1;
      }
      .nav-links a {
        padding: 0.45rem 0.8rem;
        border-radius: 8px;
        color: var(--text-muted);
        font-weight: 500;
        font-size: 0.9rem;
      }
      .nav-links a.active {
        background: var(--primary-light);
        color: var(--primary-dark);
      }
      .nav-links a:hover {
        background: var(--bg);
      }
      .nav-user {
        display: flex;
        align-items: center;
        gap: 0.75rem;
      }
      .user-chip {
        font-size: 0.85rem;
        font-weight: 600;
        display: flex;
        align-items: center;
        gap: 0.4rem;
      }
      .role-tag {
        background: var(--primary-light);
        color: var(--primary-dark);
        font-size: 0.65rem;
        padding: 0.15rem 0.45rem;
        border-radius: 999px;
        font-weight: 700;
      }
    `,
  ],
})
export class AppComponent {
  auth = inject(AuthService);
  private router = inject(Router);

  logout(): void {
    this.auth.logout();
    this.router.navigate(['/login']);
  }
}
