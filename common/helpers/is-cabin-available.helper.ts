import { ReservationStatus } from "../enums";
import { BlockedDate, Reservation } from "../types";
import { datesOverlap } from "./";

export function isCabinAvailable(
  cabinId: string,
  checkIn: Date | string,
  checkOut: Date | string,
  reservations: Reservation[],
  blockedDates: BlockedDate[],
): boolean {
  const start = new Date(checkIn);
  const end = new Date(checkOut);

  if (start >= end) return false;

  const hasReservationConflict = reservations.some(
    (r) =>
      r.cabinId === cabinId &&
      r.status !== ReservationStatus.CANCELLED &&
      datesOverlap(new Date(r.checkIn), new Date(r.checkOut), start, end),
  );

  if (hasReservationConflict) return false;

  const hasBlockedConflict = blockedDates.some(
    (b) =>
      (!b.cabinId || b.cabinId === cabinId) &&
      datesOverlap(new Date(b.startDate), new Date(b.endDate), start, end),
  );

  return !hasBlockedConflict;
}
