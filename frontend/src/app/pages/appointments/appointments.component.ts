import { Component, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { forkJoin } from 'rxjs';
import { AuthService } from '../../services/auth.service';
import { PetService } from '../../services/pet.service';
import { AppointmentService } from '../../services/appointment.service';
import { Appointment, AppointmentStatus, Pet } from '../../models';

@Component({
  selector: 'app-appointments',
  standalone: true,
  imports: [ReactiveFormsModule, DatePipe],
  template: `
    <div class="container">
      <div class="flex-between">
        <div>
          <h1>Appointments</h1>
          <p class="text-muted">
            {{ auth.isAdmin() ? 'Manage all client appointments.' : 'Book and track your visits.' }}
          </p>
        </div>
        @if (!auth.isAdmin()) {
          <button class="btn btn-primary" (click)="openBook()" [disabled]="pets().length === 0">
            + Book appointment
          </button>
        }
      </div>

      @if (!auth.isAdmin() && pets().length === 0 && !loading()) {
        <div class="alert alert-error mt">
          You need to add a pet before booking. Go to the Pets page first.
        </div>
      }

      @if (loading()) {
        <div class="card mt text-muted">Loading...</div>
      } @else if (appointments().length === 0) {
        <div class="card empty-state mt">No appointments yet.</div>
      } @else {
        <div class="card mt" style="padding:0">
          <table class="table">
            <thead>
              <tr>
                <th>Pet</th>
                @if (auth.isAdmin()) { <th>Client</th> }
                <th>Reason</th>
                <th>When</th>
                <th>Status</th>
                <th style="text-align:right">Actions</th>
              </tr>
            </thead>
            <tbody>
              @for (a of appointments(); track a.id) {
                <tr>
                  <td>{{ a.petName }}</td>
                  @if (auth.isAdmin()) { <td>{{ a.clientName }}</td> }
                  <td>
                    {{ a.reason }}
                    @if (a.notes) { <div class="text-muted" style="font-size:0.78rem">{{ a.notes }}</div> }
                  </td>
                  <td>{{ a.appointmentTime | date: 'MMM d, y, h:mm a' }}</td>
                  <td><span class="badge badge-{{ a.status }}">{{ a.status }}</span></td>
                  <td style="text-align:right">
                    @if (auth.isAdmin()) {
                      <select
                        class="status-select"
                        [value]="a.status"
                        (change)="changeStatus(a, $any($event.target).value)"
                      >
                        <option value="PENDING">Pending</option>
                        <option value="CONFIRMED">Confirmed</option>
                        <option value="COMPLETED">Completed</option>
                        <option value="CANCELLED">Cancelled</option>
                      </select>
                    } @else if (a.status === 'PENDING' || a.status === 'CONFIRMED') {
                      <button class="btn btn-ghost btn-sm" (click)="cancel(a)">Cancel</button>
                    }
                    <button class="btn btn-danger btn-sm" (click)="remove(a)">Delete</button>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      }
    </div>

    @if (showModal()) {
      <div class="modal-backdrop" (click)="close()">
        <div class="modal" (click)="$event.stopPropagation()">
          <h2>Book appointment</h2>
          @if (error()) {
            <div class="alert alert-error">{{ error() }}</div>
          }
          <form [formGroup]="form" (ngSubmit)="book()">
            <div class="form-group">
              <label>Pet</label>
              <select formControlName="petId">
                <option [ngValue]="null">Select a pet...</option>
                @for (pet of pets(); track pet.id) {
                  <option [ngValue]="pet.id">{{ pet.name }} ({{ pet.species || 'pet' }})</option>
                }
              </select>
              @if (form.controls.petId.touched && form.controls.petId.invalid) {
                <div class="field-error">Please select a pet</div>
              }
            </div>
            <div class="form-group">
              <label>Date &amp; time</label>
              <input type="datetime-local" formControlName="appointmentTime" [min]="minDateTime" />
              @if (form.controls.appointmentTime.touched && form.controls.appointmentTime.invalid) {
                <div class="field-error">Choose a future date and time</div>
              }
            </div>
            <div class="form-group">
              <label>Reason</label>
              <input formControlName="reason" placeholder="Vaccination, checkup..." />
              @if (form.controls.reason.touched && form.controls.reason.invalid) {
                <div class="field-error">Reason is required</div>
              }
            </div>
            <div class="form-group">
              <label>Notes (optional)</label>
              <textarea formControlName="notes" rows="3" placeholder="Anything the vet should know?"></textarea>
            </div>
            <div class="flex gap" style="justify-content:flex-end">
              <button type="button" class="btn btn-ghost" (click)="close()">Cancel</button>
              <button class="btn btn-primary" [disabled]="saving()">
                {{ saving() ? 'Booking...' : 'Book' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    }
  `,
  styles: [
    `
      .status-select {
        width: auto;
        display: inline-block;
        padding: 0.35rem 0.5rem;
        font-size: 0.8rem;
        margin-right: 0.4rem;
      }
    `,
  ],
})
export class AppointmentsComponent {
  auth = inject(AuthService);
  private petService = inject(PetService);
  private appointmentService = inject(AppointmentService);
  private fb = inject(FormBuilder);

  loading = signal(true);
  saving = signal(false);
  error = signal('');
  pets = signal<Pet[]>([]);
  appointments = signal<Appointment[]>([]);
  showModal = signal(false);

  minDateTime = new Date(Date.now() + 60 * 60 * 1000).toISOString().slice(0, 16);

  form = this.fb.nonNullable.group({
    petId: [null as number | null, [Validators.required]],
    appointmentTime: ['', [Validators.required]],
    reason: ['', [Validators.required]],
    notes: [''],
  });

  constructor() {
    this.load();
  }

  private load(): void {
    this.loading.set(true);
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

  openBook(): void {
    this.error.set('');
    this.form.reset({ petId: null, appointmentTime: '', reason: '', notes: '' });
    this.showModal.set(true);
  }

  close(): void {
    this.showModal.set(false);
  }

  book(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.saving.set(true);
    this.error.set('');
    const v = this.form.getRawValue();
    this.appointmentService
      .book({
        petId: v.petId as number,
        appointmentTime: new Date(v.appointmentTime).toISOString(),
        reason: v.reason,
        notes: v.notes,
      })
      .subscribe({
        next: () => {
          this.saving.set(false);
          this.close();
          this.load();
        },
        error: (err) => {
          this.error.set(err?.error?.message ?? 'Failed to book appointment');
          this.saving.set(false);
        },
      });
  }

  changeStatus(a: Appointment, status: AppointmentStatus): void {
    this.appointmentService.updateStatus(a.id, status).subscribe({
      next: () => this.load(),
      error: (err) => alert(err?.error?.message ?? 'Failed to update status'),
    });
  }

  cancel(a: Appointment): void {
    if (!confirm('Cancel this appointment?')) {
      return;
    }
    this.changeStatus(a, 'CANCELLED');
  }

  remove(a: Appointment): void {
    if (!confirm('Delete this appointment permanently?')) {
      return;
    }
    this.appointmentService.delete(a.id).subscribe({
      next: () => this.load(),
      error: (err) => alert(err?.error?.message ?? 'Failed to delete'),
    });
  }
}
