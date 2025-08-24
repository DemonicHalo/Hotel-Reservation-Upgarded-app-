import { Component, OnInit } from '@angular/core';
import { ReservationService } from '../reservation/reservation';
import { Reservation } from '../models/reservation';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterModule } from '@angular/router';
import { HomeModule } from '../home/home-module';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-reservation-list',
  imports: [CommonModule, RouterLink, RouterModule, HomeModule, FormsModule],
  templateUrl: './reservation-list.html',
  styleUrl: './reservation-list.css',
})
export class ReservationList implements OnInit {
  reservations: Reservation[] = [];
  allReservations: Reservation[] = []; // To hold all reservations for client-side filtering/sorting if needed, or for total count

  // Pagination properties
  currentPage: number = 1;
  itemsPerPage: number = 8;
  totalItems: number = 0;

  // Search properties
  searchName: string = '';
  searchEmail: string = '';

  // Sorting properties
  sortByPayment: 'asc' | 'desc' | '' = ''; // 'asc' for online first, 'desc' for cash first, '' for no sort
  sortByPackage: 'business' | 'holiday' | 'luxury' | '' = ''; // '' for no sort
  packageOptions = ['business', 'holiday', 'luxury']; // For dropdown

  constructor(private reservationService: ReservationService) {}

  ngOnInit(): void {
    this.loadReservations();
  }

  loadReservations(): void {
    // In a real application, you'd pass pagination, search, and sort parameters to the service
    // and the backend would handle the filtering. For JSON Server, we'll simulate some of it client-side
    // or use JSON Server's query parameters if applicable.

    this.reservationService.getReservations().subscribe((data) => {
      this.allReservations = data; // Store all data
      this.applyFiltersAndSort();
    });
  }

  applyFiltersAndSort(): void {
    let filteredReservations = [...this.allReservations];

    // Apply Search Filters
    if (this.searchName) {
      filteredReservations = filteredReservations.filter((res) =>
        res.guestName.toLowerCase().includes(this.searchName.toLowerCase())
      );
    }
    if (this.searchEmail) {
      filteredReservations = filteredReservations.filter((res) =>
        res.guestEmail.toLowerCase().includes(this.searchEmail.toLowerCase())
      );
    }

    // Apply Sorting - Payment Method
    if (this.sortByPayment) {
      filteredReservations.sort((a, b) => {
        if (this.sortByPayment === 'asc') {
          // online first
          return a.paymentMethod === 'online' && b.paymentMethod === 'cash'
            ? -1
            : a.paymentMethod === 'cash' && b.paymentMethod === 'online'
            ? 1
            : 0;
        } else {
          // cash first
          return a.paymentMethod === 'cash' && b.paymentMethod === 'online'
            ? -1
            : a.paymentMethod === 'online' && b.paymentMethod === 'cash'
            ? 1
            : 0;
        }
      });
    }

    // Apply Sorting - Package Type (FIXED)
    if (this.sortByPackage) {
      filteredReservations = filteredReservations.filter(
        (res) => res.packageType === this.sortByPackage
      );
    }

    this.totalItems = filteredReservations.length;

    // Apply Pagination
    const startIndex = (this.currentPage - 1) * this.itemsPerPage;
    const endIndex = startIndex + this.itemsPerPage;
    this.reservations = filteredReservations.slice(startIndex, endIndex);
  }

  // Pagination methods
  onPageChange(page: number): void {
    this.currentPage = page;
    this.applyFiltersAndSort();
  }

  get totalPages(): number[] {
    return Array(Math.ceil(this.totalItems / this.itemsPerPage))
      .fill(0)
      .map((x, i) => i + 1);
  }

  // Search methods
  onSearch(): void {
    this.currentPage = 1; // Reset to first page on new search
    this.applyFiltersAndSort();
  }

  // Sorting methods
  togglePaymentSort(): void {
    if (this.sortByPayment === '') {
      this.sortByPayment = 'asc';
    } else if (this.sortByPayment === 'asc') {
      this.sortByPayment = 'desc';
    } else {
      this.sortByPayment = '';
    }
    this.applyFiltersAndSort();
  }

  onPackageSortChange(): void {
    this.applyFiltersAndSort();
  }

  clearFiltersAndSort(): void {
    this.searchName = '';
    this.searchEmail = '';
    this.sortByPayment = '';
    this.sortByPackage = '';
    this.currentPage = 1;
    this.loadReservations(); // Reload all data and reapply
  }

  deleteReservation(id: string) {
    this.reservationService.deleteReservation(id).subscribe(() => {
      console.log('Delete request processed');
      this.loadReservations(); // Re-load all data after deletion
    });
  }
}
