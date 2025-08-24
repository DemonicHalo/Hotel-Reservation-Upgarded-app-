import { Injectable } from '@angular/core';
import { Reservation } from '../models/reservation';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class ReservationService {
  private apiUrl = 'http://localhost:3000';

  constructor(private http: HttpClient) {}

  // CRUD
  // Modified to accept parameters for pagination, search, and sort
  getReservations(
    page?: number,
    limit?: number,
    searchName?: string,
    searchEmail?: string,
    sortBy?: string,
    sortOrder?: 'asc' | 'desc'
  ): Observable<Reservation[]> {
    let params = new HttpParams();
    if (page && limit) {
      params = params.append('_page', page.toString());
      params = params.append('_limit', limit.toString());
    }
    if (searchName) {
      params = params.append('guestName_like', searchName); // JSON Server's full-text search
    }
    if (searchEmail) {
      params = params.append('guestEmail_like', searchEmail);
    }
    if (sortBy) {
      params = params.append('_sort', sortBy);
    }
    if (sortOrder) {
      params = params.append('_order', sortOrder);
    }

    return this.http.get<Reservation[]>(this.apiUrl + '/reservations', {
      params,
    });
  }

  getReservation(id: string): Observable<Reservation> {
    return this.http.get<Reservation>(this.apiUrl + '/reservations/' + id);
  }

  addReservation(reservation: Reservation): Observable<void> {
    return this.http.post<void>(this.apiUrl + '/reservations', reservation);
  }

  deleteReservation(id: string): Observable<void> {
    return this.http.delete<void>(this.apiUrl + '/reservations/' + id);
  }

  updateReservation(
    id: string,
    updatedReservation: Reservation
  ): Observable<void> {
    return this.http.put<void>(
      this.apiUrl + '/reservations/' + id,
      updatedReservation
    );
  }
}
