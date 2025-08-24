export interface Reservation {
  id: string;
  checkInDate: Date;
  checkOutDate: Date;
  guestName: string;
  guestEmail: string;
  packageNumber: number;
  paymentMethod: 'online' | 'cash';
  roomType: ('solo' | 'couple' | 'family')[];
  packageType: 'business' | 'holiday' | 'luxury';
  specialRequests?: string;
}
