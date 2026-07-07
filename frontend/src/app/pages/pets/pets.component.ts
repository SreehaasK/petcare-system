import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { PetService } from '../../services/pet.service';
import { Pet } from '../../models';

@Component({
  selector: 'app-pets',
  standalone: true,
  imports: [ReactiveFormsModule],
  template: `
    <div class="container">
      <div class="flex-between">
        <div>
          <h1>My Pets</h1>
          <p class="text-muted">Manage your registered pets.</p>
        </div>
        <button class="btn btn-primary" (click)="openCreate()">+ Add pet</button>
      </div>

      @if (loading()) {
        <div class="card mt text-muted">Loading...</div>
      } @else if (pets().length === 0) {
        <div class="card empty-state mt">
          <p>No pets yet. Add your first furry friend!</p>
          <button class="btn btn-primary" (click)="openCreate()">+ Add pet</button>
        </div>
      } @else {
        <div class="grid grid-cards mt">
          @for (pet of pets(); track pet.id) {
            <div class="card pet-card">
              <div class="pet-avatar">{{ speciesIcon(pet.species) }}</div>
              <h3>{{ pet.name }}</h3>
              <p class="text-muted">
                {{ pet.species || 'Unknown' }}@if (pet.breed) { &middot; {{ pet.breed }} }
              </p>
              @if (pet.age != null) {
                <p class="text-muted">{{ pet.age }} yr(s) old</p>
              }
              <div class="flex gap mt">
                <button class="btn btn-ghost btn-sm" (click)="openEdit(pet)">Edit</button>
                <button class="btn btn-danger btn-sm" (click)="remove(pet)">Delete</button>
              </div>
            </div>
          }
        </div>
      }
    </div>

    @if (showModal()) {
      <div class="modal-backdrop" (click)="close()">
        <div class="modal" (click)="$event.stopPropagation()">
          <h2>{{ editingId() ? 'Edit pet' : 'Add pet' }}</h2>
          @if (error()) {
            <div class="alert alert-error">{{ error() }}</div>
          }
          <form [formGroup]="form" (ngSubmit)="save()">
            <div class="form-group">
              <label>Name</label>
              <input formControlName="name" placeholder="Buddy" />
              @if (form.controls.name.touched && form.controls.name.invalid) {
                <div class="field-error">Name is required</div>
              }
            </div>
            <div class="form-group">
              <label>Species</label>
              <select formControlName="species">
                <option value="">Select...</option>
                <option>Dog</option>
                <option>Cat</option>
                <option>Bird</option>
                <option>Rabbit</option>
                <option>Other</option>
              </select>
            </div>
            <div class="form-group">
              <label>Breed</label>
              <input formControlName="breed" placeholder="Golden Retriever" />
            </div>
            <div class="form-group">
              <label>Age (years)</label>
              <input type="number" formControlName="age" min="0" />
            </div>
            <div class="flex gap" style="justify-content:flex-end">
              <button type="button" class="btn btn-ghost" (click)="close()">Cancel</button>
              <button class="btn btn-primary" [disabled]="saving()">
                {{ saving() ? 'Saving...' : 'Save' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    }
  `,
  styles: [
    `
      .pet-card {
        text-align: center;
      }
      .pet-avatar {
        font-size: 2.5rem;
        margin-bottom: 0.5rem;
      }
      .flex.gap.mt {
        justify-content: center;
      }
    `,
  ],
})
export class PetsComponent {
  private petService = inject(PetService);
  private fb = inject(FormBuilder);

  loading = signal(true);
  saving = signal(false);
  error = signal('');
  pets = signal<Pet[]>([]);
  showModal = signal(false);
  editingId = signal<number | null>(null);

  form = this.fb.nonNullable.group({
    name: ['', [Validators.required]],
    species: [''],
    breed: [''],
    age: [null as number | null],
  });

  constructor() {
    this.load();
  }

  private load(): void {
    this.loading.set(true);
    this.petService.list().subscribe({
      next: (pets) => {
        this.pets.set(pets);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  speciesIcon(species?: string): string {
    switch ((species || '').toLowerCase()) {
      case 'dog':
        return '\u{1F436}';
      case 'cat':
        return '\u{1F431}';
      case 'bird':
        return '\u{1F426}';
      case 'rabbit':
        return '\u{1F430}';
      default:
        return '\u{1F43E}';
    }
  }

  openCreate(): void {
    this.editingId.set(null);
    this.error.set('');
    this.form.reset({ name: '', species: '', breed: '', age: null });
    this.showModal.set(true);
  }

  openEdit(pet: Pet): void {
    this.editingId.set(pet.id);
    this.error.set('');
    this.form.setValue({
      name: pet.name,
      species: pet.species ?? '',
      breed: pet.breed ?? '',
      age: pet.age ?? null,
    });
    this.showModal.set(true);
  }

  close(): void {
    this.showModal.set(false);
  }

  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.saving.set(true);
    this.error.set('');
    const payload = this.form.getRawValue();
    const id = this.editingId();
    const req = id
      ? this.petService.update(id, payload)
      : this.petService.create(payload);
    req.subscribe({
      next: () => {
        this.saving.set(false);
        this.close();
        this.load();
      },
      error: (err) => {
        this.error.set(err?.error?.message ?? 'Failed to save pet');
        this.saving.set(false);
      },
    });
  }

  remove(pet: Pet): void {
    if (!confirm(`Delete ${pet.name}? This also removes related data.`)) {
      return;
    }
    this.petService.delete(pet.id).subscribe({
      next: () => this.load(),
      error: (err) => alert(err?.error?.message ?? 'Failed to delete pet'),
    });
  }
}
