import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { formatARS, formatDate, nightsBetween } from "@/common/helpers";
import { ReservationStatus } from "@/common/enums";
import type { Reservation } from "@/common/types";

// ── Palette ────────────────────────────────────────────────────────────────
const HEADER_BG:   [number, number, number] = [30,  41,  59];   // slate-800
const ALT_ROW:     [number, number, number] = [248, 250, 252];  // slate-50
const MUTED:       [number, number, number] = [100, 116, 139];  // slate-500
const CANCELLED:   [number, number, number] = [160, 174, 192];  // slate-400 – cancelled row text
const AMBER:       [number, number, number] = [217, 119,   6];  // amber-600
const EMERALD:     [number, number, number] = [5,   150, 105];  // emerald-600

// Columns: Huésped (nombre, email, tel.) | Cabaña | Check-in | Check-out | Noches | Pers. | Total | Seña | Medio de pago | Saldo | Notas
// Indices:    0         1        2       3         4          5          6        7       8      9      10

function ell(text: string | null | undefined, max: number): string {
  if (!text) return "—";
  return text.length > max ? text.slice(0, max - 1) + "…" : text;
}

export type ExportFilter = {
  status: string;
  cabinId?: string;
  /** Descripción del filtro de fechas (p. ej. "1 dic 2026 → 31 dic 2026"). */
  dateLabel?: string;
  from?: string;
  to?: string;
};

export async function exportReservationsPdf(
  reservations: Reservation[],
  filter: ExportFilter,
): Promise<void> {
  const doc = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });
  const now = new Date();

  const dateStr = now.toLocaleDateString("en-GB", {
    day: "numeric", month: "short", year: "numeric",
  });
  const filterLabel =
    filter.status === "ALL"                       ? "Todas las reservas"     :
    filter.status === ReservationStatus.CONFIRMED ? "Reservas confirmadas"   :
                                                    "Reservas canceladas";

  // ── Title block ─────────────────────────────────────────────────────────
  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.setTextColor(...HEADER_BG);
  doc.text("Costa Reartes", 14, 14);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(...MUTED);
  doc.text(
    `${filterLabel}${filter.dateLabel ? `  ·  ${filter.dateLabel}` : ""}  ·  Generado ${dateStr}  ·  ${reservations.length} ${reservations.length === 1 ? "reserva" : "reservas"}`,
    14, 21,
  );

  // ── Rows ────────────────────────────────────────────────────────────────
  // Columns: Huésped | Cabaña | Check-in | Check-out | Noches | Pers. | Total | Seña | Medio de pago | Saldo | Notas
  // Indices:    0         1        2          3           4       5       6      7          8           9      10
  const rows = reservations.map((r) => {
    const nights    = nightsBetween(r.checkIn, r.checkOut);
    const remaining = (r.totalAmount ?? 0) - (r.deposit ?? 0);

    const guestLines = [
      `${r.guest.firstName} ${r.guest.lastName}`,
      ell(r.guest.email, 36),
      ...(r.guest.phone ? [r.guest.phone] : []),
    ].join("\n");

    return [
      guestLines,
      r.cabin.name,
      formatDate(r.checkIn),
      formatDate(r.checkOut),
      String(nights),
      String(r.guestsCount ?? 1),
      formatARS(r.totalAmount ?? 0),
      formatARS(r.deposit ?? 0),
      r.paymentMethod?.name ?? "—",
      formatARS(remaining),
      r.notes ?? "—",
    ];
  });

  // ── Table ────────────────────────────────────────────────────────────────
  autoTable(doc, {
    startY: 27,
    head: [["Huésped", "Cabaña", "Check-in", "Check-out", "Noches", "Pers.", "Total", "Seña", "Medio de pago", "Saldo", "Notas"]],
    body: rows,
    theme: "grid",
    styles: {
      fontSize: 8,
      cellPadding: { top: 3, bottom: 3, left: 2.5, right: 2.5 },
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
      fontSize: 8.5,
      halign: "center",
      cellPadding: { top: 3.5, bottom: 3.5, left: 2.5, right: 2.5 },
    },
    alternateRowStyles: {
      fillColor: ALT_ROW,
    },
    columnStyles: {
      0: { cellWidth: 50, overflow: "linebreak", valign: "top" }, // Huésped – multi-line
      1: { cellWidth: 20, halign: "center" },                     // Cabaña
      2: { cellWidth: 22, halign: "center" },                     // Check-in
      3: { cellWidth: 22, halign: "center" },                     // Check-out
      4: { cellWidth: 16, halign: "center" },                     // Noches
      5: { cellWidth: 13, halign: "center" },                     // Pers. (cantidad de huéspedes)
      6: { cellWidth: 24, halign: "right"  },                     // Total
      7: { cellWidth: 22, halign: "right"  },                     // Seña
      8: { cellWidth: 24, halign: "center", overflow: "linebreak" }, // Medio de pago
      9: { cellWidth: 22, halign: "right"  },                     // Saldo
      10: { cellWidth: "auto", overflow: "linebreak", valign: "top" }, // Notas – wraps (~34 mm)
    },
    margin: { top: 27, left: 14, right: 14 },
    didParseCell(data) {
      if (data.section !== "body") return;

      const r = reservations[data.row.index];
      if (!r) return;

      // Gray out every cell for cancelled rows
      if (r.status === ReservationStatus.CANCELLED) {
        data.cell.styles.textColor = CANCELLED;
        return;
      }

      // Saldo: color-coded for confirmed rows only
      if (data.column.index === 9) {
        const rem = (r.totalAmount ?? 0) - (r.deposit ?? 0);
        data.cell.styles.textColor = rem > 0 ? AMBER : EMERALD;
        data.cell.styles.fontStyle = "bold";
      }
    },
  });

  // ── Page numbers ─────────────────────────────────────────────────────────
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

  // ── Save ──────────────────────────────────────────────────────────────────
  const isoDate = now.toISOString().split("T")[0];
  const slug =
    filter.status === "ALL"                       ? "todas"       :
    filter.status === ReservationStatus.CONFIRMED ? "confirmadas" : "canceladas";
  const range =
    filter.from || filter.to
      ? `-${filter.from ?? filter.to}${filter.to && filter.to !== filter.from ? `_${filter.to}` : ""}`
      : "";
  doc.save(`reservas-${slug}${range}-${isoDate}.pdf`);
}
