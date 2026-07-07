import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Appointment, AppointmentRequest, AppointmentStatus } from '../models';

@Injectable({ providedIn: 'root' })
export class AppointmentService {
  private readonly api = `${environment.apiUrl}/appointments`;

  constructor(private http: HttpClient) {}

  list(): Observable<Appointment[]> {
    return this.http.get<Appointment[]>(this.api);
  }

  book(payload: AppointmentRequest): Observable<Appointment> {
    return this.http.post<Appointment>(this.api, payload);
  }

  updateStatus(id: number, status: AppointmentStatus): Observable<Appointment> {
    return this.http.patch<Appointment>(`${this.api}/${id}/status`, { status });
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.api}/${id}`);
  }
}
