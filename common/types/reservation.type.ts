import { ReservationStatus } from "../enums";

export type Reservation = {
  id: string;
  guestId: string;
  cabinId: string;
  checkIn: string;
  checkOut: string;
  totalAmount: number;
  deposit: number;
  /** Personas que se alojan (puede diferir de `cabin.capacity`). */
  guestsCount: number;
  status: ReservationStatus;
  notes: string | null;
  bank: string | null;
  createdAt: string;
  guest: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    phone: string | null;
    dni: string | null;
  };
  cabin: {
    id: string;
    createdAt: string;
    name: string;
    description: string | null;
    capacity: number;
    basePrice: number;
    isActive: boolean;
  };
};
