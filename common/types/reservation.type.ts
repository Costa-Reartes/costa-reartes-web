import { ReservationStatus } from "../enums";
import type { PaymentMethod } from "./payment-method.type";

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
  /** Medio de pago (catálogo `PaymentMethod`); `null` si no se definió. */
  paymentMethodId: string | null;
  paymentMethod: PaymentMethod | null;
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
