import { ReservationStatus } from "../enums";

export type Reservation = {
  id: string;
  guestId: string;
  cabinId: string;
  checkIn: string;
  checkOut: string;
  totalAmount: number;
  deposit: number;
  status: ReservationStatus;
  createdAt: Date;
  guest: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    phone: string;
  };
  cabin: {
    id: string;
    createdAt: Date;
    name: string;
    description: string;
    capacity: number;
    basePrice: number;
    isActive: boolean;
  };
};
