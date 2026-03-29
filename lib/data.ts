export type Cabin = {
  id: string;
  name: string;
  capacity: number;
  description: string;
  price: number; // per night in COP
  image: string; // main image
  images: string[]; // gallery images
  amenities: string[];
};

export type Reservation = {
  id: string;
  guestName: string;
  guestEmail: string;
  cabinId: string;
  checkin: string; // YYYY-MM-DD
  checkout: string; // YYYY-MM-DD
  guests: number;
  status: "confirmed" | "pending" | "cancelled";
  createdAt: string;
};

export type BlockedDate = {
  id: string;
  cabinId: string; // cabin id or 'all'
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
  reason: string;
};

export type User = {
  id: string;
  name: string;
  email: string;
};

export const CABINS: Cabin[] = [
  {
    id: "cabin-1",
    name: "Cabaña El Roble",
    capacity: 4,
    description:
      "Acogedora cabaña con chimenea, vista al bosque y terraza privada. Perfecta para familias pequeñas que buscan tranquilidad.",
    price: 350000,
    image: "/images/cabin-1.jpg",
    images: ["/images/cabin-1.jpg"],
    amenities: ["WiFi", "Chimenea", "Cocina", "Terraza", "TV"],
  },
  {
    id: "cabin-2",
    name: "Cabaña La Cascada",
    capacity: 6,
    description:
      "Amplia cabaña junto al arroyo con jacuzzi exterior y sala de juegos. Ideal para grupos y celebraciones especiales.",
    price: 520000,
    image: "/images/cabin-2.jpg",
    images: ["/images/cabin-2.jpg"],
    amenities: ["WiFi", "Jacuzzi", "Cocina", "BBQ", "Sala de juegos"],
  },
  {
    id: "cabin-3",
    name: "Cabaña Los Pinos",
    capacity: 2,
    description:
      "Romántica cabaña para dos con cama king, bañera de hidromasaje y desayuno incluido. La escapada perfecta en pareja.",
    price: 280000,
    image: "/images/cabin-3.jpg",
    images: ["/images/cabin-3.jpg"],
    amenities: ["WiFi", "Hidromasaje", "Desayuno", "Chimenea", "Netflix"],
  },
  {
    id: "cabin-4",
    name: "Cabaña El Mirador",
    capacity: 8,
    description:
      "Gran cabaña familiar con vista panorámica a las montañas. Cuatro habitaciones, piscina privada y jardín amplio.",
    price: 750000,
    image: "/images/cabin-4.jpg",
    images: ["/images/cabin-4.jpg"],
    amenities: ["WiFi", "Piscina", "Cocina", "BBQ", "Jardín", "Garaje"],
  },
  {
    id: "cabin-5",
    name: "Cabaña Nido del Águila",
    capacity: 3,
    description:
      "Cabaña elevada entre los árboles con plataforma de observación y hamacas colgantes. Una experiencia única en la naturaleza.",
    price: 410000,
    image: "/images/cabin-5.jpg",
    images: ["/images/cabin-5.jpg"],
    amenities: ["WiFi", "Terraza elevada", "Cocina", "Hamacas", "Senderismo"],
  },
];

export const USERS: User[] = [
  { id: "u1", name: "Ana García", email: "ana.garcia@email.com" },
  { id: "u2", name: "Carlos Rodríguez", email: "carlos.r@email.com" },
  { id: "u3", name: "María López", email: "maria.lopez@email.com" },
  { id: "u4", name: "Juan Martínez", email: "juan.m@email.com" },
  { id: "u5", name: "Laura Sánchez", email: "laura.s@email.com" },
  { id: "u6", name: "Pedro Díaz", email: "pedro.diaz@email.com" },
];

function dateStr(year: number, month: number, day: number): string {
  const date = new Date(year, month - 1, day);
  return date.toISOString().split("T")[0];
}

function addDaysStr(base: Date, days: number): string {
  const d = new Date(base);
  d.setDate(d.getDate() + days);
  return d.toISOString().split("T")[0];
}

const today = new Date();
const y = today.getFullYear();
const m = today.getMonth() + 1;

export const INITIAL_RESERVATIONS: Reservation[] = [
  {
    id: "r1",
    guestName: "Ana García",
    guestEmail: "ana.garcia@email.com",
    cabinId: "cabin-1",
    checkin: dateStr(y, m, 5),
    checkout: dateStr(y, m, 8),
    guests: 3,
    status: "confirmed",
    createdAt: addDaysStr(today, -20),
  },
  {
    id: "r2",
    guestName: "Carlos Rodríguez",
    guestEmail: "carlos.r@email.com",
    cabinId: "cabin-2",
    checkin: dateStr(y, m, 10),
    checkout: dateStr(y, m, 14),
    guests: 5,
    status: "confirmed",
    createdAt: addDaysStr(today, -15),
  },
  {
    id: "r3",
    guestName: "María López",
    guestEmail: "maria.lopez@email.com",
    cabinId: "cabin-3",
    checkin: dateStr(y, m, 15),
    checkout: dateStr(y, m, 17),
    guests: 2,
    status: "confirmed",
    createdAt: addDaysStr(today, -10),
  },
  {
    id: "r4",
    guestName: "Juan Martínez",
    guestEmail: "juan.m@email.com",
    cabinId: "cabin-4",
    checkin: dateStr(y, m, 20),
    checkout: dateStr(y, m, 25),
    guests: 7,
    status: "pending",
    createdAt: addDaysStr(today, -8),
  },
  {
    id: "r5",
    guestName: "Laura Sánchez",
    guestEmail: "laura.s@email.com",
    cabinId: "cabin-1",
    checkin: dateStr(y, m, 22),
    checkout: dateStr(y, m, 24),
    guests: 2,
    status: "confirmed",
    createdAt: addDaysStr(today, -5),
  },
  {
    id: "r6",
    guestName: "Pedro Díaz",
    guestEmail: "pedro.diaz@email.com",
    cabinId: "cabin-5",
    checkin: dateStr(y, m + 1, 3),
    checkout: dateStr(y, m + 1, 6),
    guests: 3,
    status: "confirmed",
    createdAt: addDaysStr(today, -3),
  },
  {
    id: "r7",
    guestName: "Ana García",
    guestEmail: "ana.garcia@email.com",
    cabinId: "cabin-3",
    checkin: dateStr(y, m + 1, 12),
    checkout: dateStr(y, m + 1, 15),
    guests: 2,
    status: "confirmed",
    createdAt: addDaysStr(today, -1),
  },
];

export const INITIAL_BLOCKED: BlockedDate[] = [
  {
    id: "b1",
    cabinId: "cabin-2",
    startDate: dateStr(y, m, 1),
    endDate: dateStr(y, m, 3),
    reason: "Mantenimiento programado",
  },
  {
    id: "b2",
    cabinId: "all",
    startDate: dateStr(y, m + 1, 25),
    endDate: dateStr(y, m + 1, 28),
    reason: "Limpieza y mantenimiento general",
  },
];

// Availability helpers
export function datesOverlap(
  startA: string,
  endA: string,
  startB: string,
  endB: string,
): boolean {
  return startA < endB && endA > startB;
}

export function isCabinAvailable(
  cabinId: string,
  checkin: string,
  checkout: string,
  reservations: Reservation[],
  blockedDates: BlockedDate[],
): boolean {
  if (!checkin || !checkout || checkin >= checkout) return false;

  const hasReservationConflict = reservations.some(
    (r) =>
      r.cabinId === cabinId &&
      r.status !== "cancelled" &&
      datesOverlap(r.checkin, r.checkout, checkin, checkout),
  );
  if (hasReservationConflict) return false;

  const hasBlockedConflict = blockedDates.some(
    (b) =>
      (b.cabinId === "all" || b.cabinId === cabinId) &&
      datesOverlap(b.startDate, b.endDate, checkin, checkout),
  );
  return !hasBlockedConflict;
}

export function formatCOP(amount: number): string {
  return new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDate(dateStr: string): string {
  if (!dateStr) return "";
  const [y, m, d] = dateStr.split("-").map(Number);
  const date = new Date(y, m - 1, d);
  return date.toLocaleDateString("es-CO", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export function nightsBetween(checkin: string, checkout: string): number {
  const a = new Date(checkin);
  const b = new Date(checkout);
  return Math.max(0, Math.round((b.getTime() - a.getTime()) / 86400000));
}
