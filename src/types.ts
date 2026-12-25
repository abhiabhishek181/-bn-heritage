export type Language = 'en' | 'hi';

export type RoomCategory = 'Standard' | 'Deluxe' | 'Family' | 'Suite';

export type EventType =
  | 'Marriage Party'
  | 'Birthday Party'
  | 'Anniversary'
  | 'Conference';

export type BookingStatusType =
  | 'pending_verification'
  | 'confirmed'
  | 'checked_in'
  | 'completed'
  | 'cancelled';

export type PaymentMethod = 'upi_qr' | 'pay_at_hotel';

export interface Room {
  id: string;
  name: string;
  nameHi: string;
  category: RoomCategory;
  pricePerNight: number;
  originalPrice?: number;
  maxGuests: number;
  bedType: string;
  areaSqFt: number;
  totalRooms: number;
  amenities: string[];
  description: string;
  descriptionHi: string;
  imageUrl: string;
  available: boolean;
  featured?: boolean;
  sortOrder: number;
}

export interface EventPackage {
  id: string;
  name: string;
  nameHi: string;
  eventType: EventType;
  startingPrice: number;
  capacity: string;
  duration: string;
  highlights: string[];
  description: string;
  descriptionHi: string;
  available: boolean;
  sortOrder: number;
}

export interface BookingRecord {
  bookingId: string;
  userId: string;
  bookingType: 'room' | 'event';
  itemId: string;
  itemName: string;
  guestName: string;
  guestPhone: string;
  guestEmail: string;
  checkIn: string;
  checkOut: string;
  nights: number;
  roomsCount: number;
  guestsCount: number;
  specialRequests: string;
  totalAmount: number;
  advancePaid: number;
  paymentMethod: PaymentMethod;
  utrNumber: string;
  status: BookingStatusType;
  ownerRead: boolean;
  adminNote: string;
  createdAt?: { seconds: number; nanoseconds: number } | null;
  updatedAt?: { seconds: number; nanoseconds: number } | null;
}

export interface BookingStatusMirror {
  bookingId: string;
  bookingType: 'room' | 'event';
  itemName: string;
  checkIn: string;
  checkOut: string;
  status: BookingStatusType;
  paymentMethod: PaymentMethod;
}

export interface SavedLocalBooking {
  bookingId: string;
  bookingType: 'room' | 'event';
  itemName: string;
  guestName: string;
  guestPhone: string;
  checkIn: string;
  checkOut: string;
  nights: number;
  roomsCount: number;
  guestsCount: number;
  totalAmount: number;
  advancePaid: number;
  paymentMethod: PaymentMethod;
  utrNumber: string;
  status: BookingStatusType;
  createdAtIso: string;
}

export interface HotelSettings {
  hotelName: string;
  phone: string;
  whatsapp: string;
  email: string;
  address: string;
  upiId: string;
  payeeName: string;
  checkInTime: string;
  checkOutTime: string;
  advancePercent: number;
}
