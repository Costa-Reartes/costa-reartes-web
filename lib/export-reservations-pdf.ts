import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { ReservationStatus } from "@/common/enums";
import type { Reservation } from "@/common/types";

const HEADER_BG: [number, number, number] = [30, 41, 59];
const ALT_ROW: [number, number, number] = [248, 250, 252];
const MUTED: [number, number, number] = [100, 116, 139];

type ExportCabin = {
  id: string;
  name: string;
};

export type ExportFilter = {
  status: string;
  cabinId?: string;
  cabins?: ExportCabin[];
  /** Descripción del filtro de fechas (p. ej. "1 dic 2026 → 31 dic 2026"). */
  dateLabel?: string;
  from?: string;
  to?: string;
};

function dateKey(value: string): string {
  return value.slice(0, 10);
}

function addDays(key: string, days: number): string {
  const date = new Date(`${key}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

function getDateKeys(
  reservations: Reservation[],
  from?: string,
  to?: string,
): string[] {
  const occupiedRanges = reservations
    .map((reservation) => ({
      from: dateKey(reservation.checkIn),
      to: addDays(dateKey(reservation.checkOut), -1),
    }))
    .filter((range) => range.from <= range.to);

  const firstDay = from ?? occupiedRanges.map((range) => range.from).sort()[0];
  const lastDay = to ?? occupiedRanges.map((range) => range.to).sort().at(-1);
  if (!firstDay || !lastDay || firstDay > lastDay) return [];

  const dates: string[] = [];
  for (let day = firstDay; day <= lastDay; day = addDays(day, 1)) {
    dates.push(day);
  }
  return dates;
}

function formatDayLabel(key: string): string {
  const date = new Date(`${key}T00:00:00Z`);
  const weekday = new Intl.DateTimeFormat("es-AR", {
    weekday: "long",
    timeZone: "UTC",
  }).format(date);
  const day = new Intl.DateTimeFormat("es-AR", {
    day: "numeric",
    timeZone: "UTC",
  }).format(date);
  const month = new Intl.DateTimeFormat("es-AR", {
    month: "short",
    timeZone: "UTC",
  }).format(date).replace(/\.$/, "");

  return `${weekday[0].toLocaleUpperCase("es-AR")}${weekday.slice(1)} ${day} ${month[0].toLocaleUpperCase("es-AR")}${month.slice(1)}`;
}

export async function exportReservationsPdf(
  reservations: Reservation[],
  filter: ExportFilter,
): Promise<void> {
  const doc = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });
  const now = new Date();
  const cabinsById = new Map<string, ExportCabin>();

  for (const cabin of filter.cabins ?? []) {
    if (!filter.cabinId || cabin.id === filter.cabinId) {
      cabinsById.set(cabin.id, cabin);
    }
  }
  for (const reservation of reservations) {
    if (!filter.cabinId || reservation.cabinId === filter.cabinId) {
      cabinsById.set(reservation.cabinId, {
        id: reservation.cabinId,
        name: reservation.cabin.name,
      });
    }
  }
  const cabins = [...cabinsById.values()].sort((a, b) =>
    a.name.localeCompare(b.name, "es", { numeric: true }),
  );
  const dates = getDateKeys(reservations, filter.from, filter.to);
  const rows = dates.map((day) => [
    formatDayLabel(day),
    ...cabins.map((cabin) =>
      reservations
        .filter(
          (reservation) =>
            reservation.status === ReservationStatus.CONFIRMED &&
            reservation.cabinId === cabin.id &&
            dateKey(reservation.checkIn) <= day &&
            day < dateKey(reservation.checkOut),
        )
        .map((reservation) =>
          reservation.guest.lastName.trim() || reservation.guest.firstName.trim(),
        )
        .join(", "),
    ),
  ]);

  const dateStr = now.toLocaleDateString("es-AR", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
  const filterLabel =
    filter.status === "ALL" ? "Todas las reservas" :
    filter.status === ReservationStatus.CONFIRMED ? "Reservas confirmadas" :
    "Reservas canceladas";

  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.setTextColor(...HEADER_BG);
  doc.text("Costa Reartes", 14, 14);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(...MUTED);
  doc.text(
    `${filterLabel}${filter.dateLabel ? `  ·  ${filter.dateLabel}` : ""}  ·  Generado ${dateStr}  ·  ${reservations.length} ${reservations.length === 1 ? "reserva" : "reservas"}`,
    14,
    21,
  );

  const firstColumnWidth = 43;
  const cabinColumnWidth = cabins.length
    ? (297 - 28 - firstColumnWidth) / cabins.length
    : undefined;

  autoTable(doc, {
    startY: 27,
    head: [["Día", ...cabins.map((cabin) => cabin.name)]],
    body: rows,
    theme: "grid",
    styles: {
      fontSize: 6.5,
      cellPadding: { top: 0.6, bottom: 0.6, left: 1, right: 1 },
      overflow: "ellipsize",
      valign: "middle",
      textColor: [30, 41, 59],
      lineColor: [226, 232, 240],
      lineWidth: 0.18,
    },
    headStyles: {
      fillColor: HEADER_BG,
      textColor: [255, 255, 255],
      fontStyle: "bold",
      fontSize: 6.5,
      halign: "center",
      cellPadding: { top: 1.5, bottom: 1.5, left: 1, right: 1 },
    },
    alternateRowStyles: {
      fillColor: ALT_ROW,
    },
    columnStyles: {
      0: { cellWidth: firstColumnWidth, fontStyle: "bold" },
      ...Object.fromEntries(
        cabins.map((_, index) => [
          index + 1,
          { cellWidth: cabinColumnWidth, halign: "center" },
        ]),
      ),
    },
    margin: { top: 27, right: 14, bottom: 14, left: 14 },
  });

  const pageCount = (doc as jsPDF & { internal: { getNumberOfPages(): number } })
    .internal.getNumberOfPages();

  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.5);
    doc.setTextColor(...MUTED);
    doc.text(
      `Página ${i} de ${pageCount}`,
      doc.internal.pageSize.getWidth() - 14,
      doc.internal.pageSize.getHeight() - 7,
      { align: "right" },
    );
  }

  const isoDate = now.toISOString().split("T")[0];
  const slug =
    filter.status === "ALL" ? "todas" :
    filter.status === ReservationStatus.CONFIRMED ? "confirmadas" : "canceladas";
  const range =
    filter.from || filter.to
      ? `-${filter.from ?? filter.to}${filter.to && filter.to !== filter.from ? `_${filter.to}` : ""}`
      : "";
  doc.save(`reservas-${slug}${range}-${isoDate}.pdf`);
}
