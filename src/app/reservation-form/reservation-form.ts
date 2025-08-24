import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
  FormArray, // Import FormArray
  FormControl, // Import FormControl
} from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';

import { Reservation } from '../models/reservation';
import { ReservationService } from '../reservation/reservation';
import { HomeModule } from '../home/home-module';

@Component({
  selector: 'app-reservation-form',
  imports: [CommonModule, ReactiveFormsModule, HomeModule],
  templateUrl: './reservation-form.html',
  styleUrl: './reservation-form.css',
})
export class ReservationForm implements OnInit {
  reservationForm: FormGroup = new FormGroup({});
  formTitle: string = 'Create a New Reservation'; // New property for the form title

  // Define options for dropdown and checkboxes
  packageOptions = ['business', 'holiday', 'luxury'];
  roomTypeOptions = ['solo', 'couple', 'family'];
  paymentMethodOptions = ['online', 'cash']; // For radio buttons

  constructor(
    private formBuilder: FormBuilder,
    private reservationService: ReservationService,
    private router: Router,
    private activatedRoute: ActivatedRoute
  ) {}

  ngOnInit(): void {
    this.reservationForm = this.formBuilder.group({
      checkInDate: ['', Validators.required],
      checkOutDate: ['', Validators.required],
      guestName: ['', Validators.required],
      guestEmail: ['', [Validators.required, Validators.email]],
      packageNumber: ['', Validators.required], // Changed from roomNumber
      paymentMethod: ['online', Validators.required],
      roomType: this.formBuilder.array([], Validators.required), // Changed to FormArray
      packageType: ['business', Validators.required],
      specialRequests: [''], // Added specialRequests to the form group
    });

    let id = this.activatedRoute.snapshot.paramMap.get('id');
    if (id) {
      this.formTitle = 'Edit Existing Reservation'; // Change title for edit mode
      this.reservationService.getReservation(id).subscribe((reservation) => {
        if (reservation) {
          // Patch values for simple controls
          this.reservationForm.patchValue({
            checkInDate: reservation.checkInDate,
            checkOutDate: reservation.checkOutDate,
            guestName: reservation.guestName,
            guestEmail: reservation.guestEmail,
            packageNumber: reservation.packageNumber, // Changed from roomNumber
            paymentMethod: reservation.paymentMethod,
            packageType: reservation.packageType,
            specialRequests: reservation.specialRequests, // Patch specialRequests
          });

          // Patch values for roomType FormArray
          const roomTypeFormArray = this.reservationForm.get(
            'roomType'
          ) as FormArray;
          reservation.roomType.forEach((type) => {
            roomTypeFormArray.push(new FormControl(type));
          });
        }
      });
    }
  }

  // Getter for roomType FormArray
  get roomTypeFormArray() {
    return this.reservationForm.get('roomType') as FormArray;
  }

  // Method to handle checkbox changes for roomType
  onRoomTypeChange(event: any) {
    const roomTypeFormArray: FormArray = this.reservationForm.get(
      'roomType'
    ) as FormArray;

    if (event.target.checked) {
      roomTypeFormArray.push(new FormControl(event.target.value));
    } else {
      const index = roomTypeFormArray.controls.findIndex(
        (x) => x.value === event.target.value
      );
      if (index >= 0) {
        roomTypeFormArray.removeAt(index);
      }
    }
    // Mark as touched to show validation errors if needed
    this.reservationForm.get('roomType')?.markAsTouched();
  }

  onSubmit() {
    if (this.reservationForm.valid) {
      let reservation: Reservation = this.reservationForm.value;
      let id = this.activatedRoute.snapshot.paramMap.get('id');

      if (id) {
        //update
        this.reservationService
          .updateReservation(id, reservation)
          .subscribe(() => {
            console.log('Update request processed');
            this.router.navigate(['/list']); // Navigate after update
          });
      } else {
        // New
        this.reservationService.addReservation(reservation).subscribe(() => {
          console.log('Create request processed');
          this.router.navigate(['/list']); // Navigate after creation
        });
      }
    }
  }
}
