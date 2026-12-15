import { ReservationStatus } from "@/common/enums";
import type { Reservation } from "@/common/types";
import { cn } from "@/lib/utils";

export function formatTrackingDate(value: string | null): string {
  if (!value) return "—";
  return new Date(value).toLocaleString("es-AR", {
    dateStyle: "short",
    timeStyle: "short",
    timeZone: "America/Argentina/Buenos_Aires",
  });
}

function trackingTooltip(reservation: Reservation): string {
  const lines = [
    `Envío: ${reservation.emailSentAt ? formatTrackingDate(reservation.emailSentAt) : "pendiente"}`,
    `Entrega: ${reservation.emailDeliveredAt ? formatTrackingDate(reservation.emailDeliveredAt) : "sin confirmar"}`,
    `Mail abierto: ${formatTrackingDate(reservation.emailOpenedAt)}`,
    `Voucher PDF: ${reservation.voucherOpenCount} apertura(s)${reservation.voucherOpenedAt ? ` · primera: ${formatTrackingDate(reservation.voucherOpenedAt)}` : ""}`,
  ];
  if (reservation.emailDeliveryDelayedAt) {
    lines.push(
      `Entrega demorada: ${formatTrackingDate(reservation.emailDeliveryDelayedAt)}${reservation.emailDeliveryDelayedReason ? ` · ${reservation.emailDeliveryDelayedReason}` : ""}`,
    );
  }
  if (reservation.emailBouncedAt) {
    lines.push(
      `Rebote: ${formatTrackingDate(reservation.emailBouncedAt)}${reservation.emailBounceReason ? ` · ${reservation.emailBounceReason}` : ""}`,
    );
  }
  return lines.join("\n");
}

export function VoucherTrackingBadge({
  reservation,
}: {
  reservation: Reservation;
}) {
  const bounced = Boolean(reservation.emailBouncedAt);
  const seen = reservation.voucherOpenCount > 0;
  const delayed = Boolean(reservation.emailDeliveryDelayedAt);
  const opened = Boolean(reservation.emailOpenedAt);
  const delivered = Boolean(reservation.emailDeliveredAt);
  const sent = Boolean(reservation.emailSentAt);
  const cancelled =
    reservation.status === ReservationStatus.CANCELLED && !sent;

  const label = cancelled
    ? "No aplica"
    : seen
      ? `PDF visto · ${reservation.voucherOpenCount}`
      : bounced
        ? "Rebotó"
        : opened
          ? "Mail abierto"
          : delivered
            ? "Entregado"
            : delayed
              ? "Demorado"
              : sent
                ? "Enviado"
                : "Pendiente";
  const color = cancelled
    ? "border-muted bg-muted/40 text-muted-foreground"
    : seen
      ? "border-emerald-200 bg-emerald-50 text-emerald-700"
      : bounced
        ? "border-rose-200 bg-rose-50 text-rose-700"
        : delayed
          ? "border-amber-200 bg-amber-50 text-amber-700"
          : opened || delivered
            ? "border-sky-200 bg-sky-50 text-sky-700"
            : "border-muted bg-muted/40 text-muted-foreground";

  return (
    <span
      title={trackingTooltip(reservation)}
      aria-label={label}
      className={cn(
        "inline-flex whitespace-nowrap rounded-full border px-2 py-0.5 text-[10px] font-medium",
        color,
      )}
    >
      {label}
      {seen && bounced && <span className="ml-1 text-rose-600">!</span>}
    </span>
  );
}
