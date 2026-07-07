import { Component, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { ClientService } from '../../services/client.service';
import { Client } from '../../models';

@Component({
  selector: 'app-clients',
  standalone: true,
  imports: [DatePipe],
  template: `
    <div class="container">
      <h1>Clients</h1>
      <p class="text-muted">All registered pet owners and their pets.</p>

      @if (loading()) {
        <div class="card mt text-muted">Loading...</div>
      } @else if (clients().length === 0) {
        <div class="card empty-state mt">No clients registered yet.</div>
      } @else {
        <div class="grid grid-cards mt">
          @for (c of clients(); track c.id) {
            <div class="card">
              <div class="flex-between">
                <h3>{{ c.fullName }}</h3>
                <span class="badge badge-CONFIRMED">{{ c.pets.length }} pet(s)</span>
              </div>
              <p class="text-muted" style="font-size:0.85rem">{{ c.email }}</p>
              @if (c.phone) {
                <p class="text-muted" style="font-size:0.85rem">{{ c.phone }}</p>
              }
              <p class="text-muted" style="font-size:0.78rem">
                Joined {{ c.createdAt | date: 'mediumDate' }}
              </p>

              @if (c.pets.length > 0) {
                <div class="pet-tags mt">
                  @for (p of c.pets; track p.id) {
                    <span class="pet-tag">{{ p.name }} &middot; {{ p.species || 'pet' }}</span>
                  }
                </div>
              }
            </div>
          }
        </div>
      }
    </div>
  `,
  styles: [
    `
      .pet-tags {
        display: flex;
        flex-wrap: wrap;
        gap: 0.4rem;
      }
      .pet-tag {
        background: var(--bg);
        border: 1px solid var(--border);
        border-radius: 999px;
        padding: 0.25rem 0.6rem;
        font-size: 0.75rem;
        font-weight: 500;
      }
    `,
  ],
})
export class ClientsComponent {
  private clientService = inject(ClientService);

  loading = signal(true);
  clients = signal<Client[]>([]);

  constructor() {
    this.clientService.list().subscribe({
      next: (clients) => {
        this.clients.set(clients);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }
}
