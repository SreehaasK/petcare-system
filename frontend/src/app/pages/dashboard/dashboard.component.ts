import { Component, computed, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { AuthService } from '../../services/auth.service';
import { PetService } from '../../services/pet.service';
import { AppointmentService } from '../../services/appointment.service';
import { Appointment, Pet } from '../../models';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [RouterLink, DatePipe],
  template: `
    <div class="container">
      <h1>Hi, {{ auth.user()?.fullName }} &#128075;</h1>
      <p class="text-muted">Here's an overview of your pet care activity.</p>

      <div class="grid stat-grid mt">
        <div class="card stat">
          <span class="stat-label">My Pets</span>
          <span class="stat-value">{{ pets().length }}</span>
        </div>
        <div class="card stat">
          <span class="stat-label">Total Appointments</span>
          <span class="stat-value">{{ appointments().length }}</span>
        </div>
        <div class="card stat">
          <span class="stat-label">Upcoming</span>
          <span class="stat-value">{{ upcoming().length }}</span>
        </div>
        <div class="card stat">
          <span class="stat-label">Pending</span>
          <span class="stat-value">{{ pendingCount() }}</span>
        </div>
      </div>

      <div class="flex-between mt" style="margin-top:2rem">
        <h2>Upcoming appointments</h2>
        <a routerLink="/appointments" class="btn btn-primary btn-sm">Book appointment</a>
      </div>

      @if (loading()) {
        <div class="card mt text-muted">Loading...</div>
      } @else if (upcoming().length === 0) {
        <div class="card empty-state mt">
          No upcoming appointments. <a routerLink="/appointments">Book one now</a>.
        </div>
      } @else {
        <div class="card mt" style="padding:0">
          <table class="table">
            <thead>
              <tr>
                <th>Pet</th>
                <th>Reason</th>
                <th>When</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              @for (a of upcoming(); track a.id) {
                <tr>
                  <td>{{ a.petName }}</td>
                  <td>{{ a.reason }}</td>
                  <td>{{ a.appointmentTime | date: 'MMM d, y, h:mm a' }}</td>
                  <td><span class="badge badge-{{ a.status }}">{{ a.status }}</span></td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      }
    </div>
  `,
  styles: [
    `
      .stat {
        display: flex;
        flex-direction: column;
        gap: 0.35rem;
      }
      .stat-label {
        color: var(--text-muted);
        font-size: 0.8rem;
        font-weight: 600;
        text-transform: uppercase;
        letter-spacing: 0.04em;
      }
      .stat-value {
        font-size: 2rem;
        font-weight: 700;
        color: var(--primary-dark);
      }
    `,
  ],
})
export class DashboardComponent {
  auth = inject(AuthService);
  private petService = inject(PetService);
  private appointmentService = inject(AppointmentService);

  loading = signal(true);
  pets = signal<Pet[]>([]);
  appointments = signal<Appointment[]>([]);

  upcoming = computed(() =>
    this.appointments()
      .filter(
        (a) =>
          new Date(a.appointmentTime).getTime() > Date.now() &&
          a.status !== 'CANCELLED' &&
          a.status !== 'COMPLETED'
      )
      .sort(
        (a, b) =>
          new Date(a.appointmentTime).getTime() - new Date(b.appointmentTime).getTime()
      )
  );

  pendingCount = computed(
    () => this.appointments().filter((a) => a.status === 'PENDING').length
  );

  constructor() {
    this.load();
  }

  private load(): void {
    forkJoin({
      pets: this.petService.list(),
      appointments: this.appointmentService.list(),
    }).subscribe({
      next: ({ pets, appointments }) => {
        this.pets.set(pets);
        this.appointments.set(appointments);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }
}
