import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Pet, PetRequest } from '../models';

@Injectable({ providedIn: 'root' })
export class PetService {
  private readonly api = `${environment.apiUrl}/pets`;

  constructor(private http: HttpClient) {}

  list(): Observable<Pet[]> {
    return this.http.get<Pet[]>(this.api);
  }

  create(payload: PetRequest): Observable<Pet> {
    return this.http.post<Pet>(this.api, payload);
  }

  update(id: number, payload: PetRequest): Observable<Pet> {
    return this.http.put<Pet>(`${this.api}/${id}`, payload);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.api}/${id}`);
  }
}
