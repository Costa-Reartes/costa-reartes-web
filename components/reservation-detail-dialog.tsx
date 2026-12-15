"use client";

import { useState, type ReactNode } from "react";
import {
  BedDouble,
  CalendarDays,
  CircleCheck,
  CircleDollarSign,
  Copy,
  CreditCard,
  Loader2,
  Mail,
  Pencil,
  Phone,
  Send,
  StickyNote,
  UserRound,
  Users,
  Wallet,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { api } from "@/lib/api";
import { formatARS, nightsBetween } from "@/common/helpers";
import { ReservationStatus } from "@/common/enums";
import type { Reservation } from "@/common/types";
import { Button } from "@/components/ui/button";
import { formatTrackingDate } from "@/components/admin/voucher-tracking";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

/** "2026-09-23T00:00:00.000Z" → "mié, 23 de septiembre de 2026" (fecha calendario, sin TZ). */
function formatLongDate(value: string): string {
  if (!value) return "—";
  const [y, m, d] = value.split("T")[0].split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("es-AR", {
    weekday: "short",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function StatusBadge({ status }: { status: ReservationStatus }) {
  const cancelled = status === ReservationStatus.CANCELLED;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold",
        cancelled
          ? "border-rose-200 bg-rose-50 text-rose-700"
          : "border-emerald-200 bg-emerald-50 text-emerald-700",
      )}
    >
      <span
        className={cn(
          "h-1.5 w-1.5 rounded-full",
          cancelled ? "bg-rose-500" : "bg-emerald-500",
        )}
      />
      {cancelled ? "Cancelada" : "Confirmada"}
    </span>
  );
}

function Section({
  title,
  icon,
  children,
}: {
  title: string;
  icon: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="space-y-2.5">
      <h4 className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
        {icon}
        {title}
      </h4>
      {children}
    </section>
  );
}

/** Dato opcional: muestra un guion sutil si no está cargado. */
function Field({
  icon,
  label,
  value,
}: {
  icon: ReactNode;
  label: string;
  value: string | null | undefined;
}) {
  const empty = !value?.trim();
  return (
    <div className="flex items-start gap-2.5 min-w-0">
      <span className="mt-0.5 text-muted-foreground shrink-0">{icon}</span>
      <div className="min-w-0">
        <p className="text-[11px] text-muted-foreground leading-none">{label}</p>
        <p
          className={cn(
            "text-sm mt-1 break-words",
            empty && "text-muted-foreground/60 italic",
          )}
        >
          {empty ? "No cargado" : value}
        </p>
      </div>
    </div>
  );
}

interface ReservationDetailDialogProps {
  reservation: Reservation | null;
  onOpenChange: (open: boolean) => void;
  /** "Editar reserva": cierra la vista y abre el formulario de esa reserva. */
  onEdit: (reservation: Reservation) => void;
  onVoucherSent: (reservation: Reservation) => void;
}

/** Vista de solo lectura de una reserva (se abre al hacer clic en una fila). */
export function ReservationDetailDialog({
  reservation: r,
  onOpenChange,
  onEdit,
  onVoucherSent,
}: ReservationDetailDialogProps) {
  return (
    <Dialog open={!!r} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl max-h-[90vh] overflow-y-auto p-0 gap-0">
        {r && (
          <DetailBody
            r={r}
            onClose={() => onOpenChange(false)}
            onEdit={onEdit}
            onVoucherSent={onVoucherSent}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}

function DetailBody({
  r,
  onClose,
  onEdit,
  onVoucherSent,
}: {
  r: Reservation;
  onClose: () => void;
  onEdit: (reservation: Reservation) => void;
  onVoucherSent: (reservation: Reservation) => void;
}) {
  const [copyingVoucherLink, setCopyingVoucherLink] = useState(false);
  const [sendingVoucher, setSendingVoucher] = useState(false);
  const nights = nightsBetween(r.checkIn, r.checkOut);
  const total = r.totalAmount ?? 0;
  const deposit = r.deposit ?? 0;
  const remaining = total - deposit;
  const isCancelled = r.status === ReservationStatus.CANCELLED;
  const guests = r.guestsCount ?? 1;
  const overCapacity = guests > r.cabin.capacity;
  const notes = r.notes?.trim();
  const email = r.guest.email.trim().toLowerCase();
  const voucherEmailError = !email
    ? "El huésped no tiene un email cargado."
    : email.endsWith("@sin-email.local")
      ? "El email cargado es un dato de reemplazo, no una dirección real."
      : !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
        ? "El email del huésped no es válido."
        : null;
  const sendVoucherDisabledReason = isCancelled
    ? "No se puede enviar el voucher de una reserva cancelada."
    : voucherEmailError;

  async function copyVoucherLink() {
    if (!r.voucherToken || isCancelled) return;
    if (!navigator.clipboard?.writeText) {
      toast.error("Este navegador no permite copiar el enlace.");
      return;
    }

    setCopyingVoucherLink(true);
    try {
      const url = new URL(
        `/voucher/${encodeURIComponent(r.voucherToken)}`,
        window.location.origin,
      );
      await navigator.clipboard.writeText(url.toString());
      toast.success("Enlace público del voucher copiado.");
    } catch {
      toast.error("No se pudo copiar el enlace del voucher.");
    } finally {
      setCopyingVoucherLink(false);
    }
  }

  async function sendVoucher() {
    if (sendVoucherDisabledReason || sendingVoucher) return;
    setSendingVoucher(true);
    try {
      const updated = await api.post<Reservation>(
        `/communications/reservations/${r.id}/send-voucher`,
      );
      onVoucherSent(updated);
      toast.success(`Voucher enviado a ${updated.guest.email}.`);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "No se pudo enviar el voucher.",
      );
    } finally {
      setSendingVoucher(false);
    }
  }

  return (
    <>
      {/* Encabezado */}
      <DialogHeader className="px-6 pt-6 pb-4 border-b border-border text-left space-y-2">
        <div className="flex items-center gap-2 pr-6">
          <StatusBadge status={r.status} />
        </div>
        <DialogTitle className="text-lg leading-tight">
          {r.guest.firstName} {r.guest.lastName}
        </DialogTitle>
        <DialogDescription asChild>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <BedDouble className="w-3.5 h-3.5" />
              {r.cabin.name}
            </span>
            <span className="text-muted-foreground/40">·</span>
            <span
              className={cn(
                "inline-flex items-center gap-1.5",
                overCapacity && !isCancelled && "text-amber-600",
              )}
              title={`Capacidad habitual: ${r.cabin.capacity}`}
            >
              <Users className="w-3.5 h-3.5" />
              {guests} {guests === 1 ? "huésped" : "huéspedes"}
              {overCapacity && (
                <span className="text-xs">(capacidad habitual {r.cabin.capacity})</span>
              )}
            </span>
          </div>
        </DialogDescription>
      </DialogHeader>

      <div className="px-6 py-5 space-y-6">
        {/* Estadía */}
        <Section title="Estadía" icon={<CalendarDays className="w-3.5 h-3.5" />}>
          <div className="grid grid-cols-[1fr_1fr_auto] gap-2">
            <div className="rounded-lg border border-border bg-muted/30 px-3 py-2.5 min-w-0">
              <p className="text-[11px] text-muted-foreground">Ingreso</p>
              <p className="text-sm font-medium mt-0.5">{formatLongDate(r.checkIn)}</p>
            </div>
            <div className="rounded-lg border border-border bg-muted/30 px-3 py-2.5 min-w-0">
              <p className="text-[11px] text-muted-foreground">Egreso</p>
              <p className="text-sm font-medium mt-0.5">{formatLongDate(r.checkOut)}</p>
            </div>
            <div className="rounded-lg border border-border bg-muted/30 px-3 py-2.5 text-center">
              <p className="text-[11px] text-muted-foreground">Noches</p>
              <p className="text-sm font-semibold mt-0.5 tabular-nums">{nights}</p>
            </div>
          </div>
        </Section>

        {/* Huésped */}
        <Section title="Huésped" icon={<UserRound className="w-3.5 h-3.5" />}>
          <div className="grid sm:grid-cols-2 gap-x-6 gap-y-3.5">
            <Field
              icon={<UserRound className="w-3.5 h-3.5" />}
              label="Nombre completo"
              value={`${r.guest.firstName} ${r.guest.lastName}`}
            />
            <Field icon={<Mail className="w-3.5 h-3.5" />} label="Email" value={r.guest.email} />
            <Field icon={<Phone className="w-3.5 h-3.5" />} label="Teléfono" value={r.guest.phone} />
            <Field icon={<CreditCard className="w-3.5 h-3.5" />} label="DNI" value={r.guest.dni} />
          </div>
        </Section>

        <Section title="Seguimiento de voucher y email" icon={<Mail className="w-3.5 h-3.5" />}>
          <div className="space-y-2 rounded-lg border border-border bg-muted/20 p-3 text-sm">
            <div className="flex flex-wrap justify-between gap-x-4 gap-y-1">
              <span className="text-muted-foreground">Envío</span>
              <span>{r.emailSentAt ? formatTrackingDate(r.emailSentAt) : "Pendiente de envío"}</span>
            </div>
            <div className="flex flex-wrap justify-between gap-x-4 gap-y-1">
              <span className="text-muted-foreground">Entrega del email</span>
              <span>{r.emailDeliveredAt ? formatTrackingDate(r.emailDeliveredAt) : "Sin confirmar"}</span>
            </div>
            {r.emailDeliveryDelayedAt && (
              <p className="rounded-md bg-amber-50 px-2.5 py-2 text-xs text-amber-800">
                Entrega demorada ({formatTrackingDate(r.emailDeliveryDelayedAt)})
                {r.emailDeliveryDelayedReason && `: ${r.emailDeliveryDelayedReason}`}
              </p>
            )}
            {r.emailBouncedAt && (
              <p className="rounded-md bg-rose-50 px-2.5 py-2 text-xs text-rose-800">
                Rebote ({formatTrackingDate(r.emailBouncedAt)})
                {r.emailBounceReason && `: ${r.emailBounceReason}`}
              </p>
            )}
            <div className="flex flex-wrap justify-between gap-x-4 gap-y-1">
              <span className="text-muted-foreground">Email abierto</span>
              <span>{formatTrackingDate(r.emailOpenedAt)}</span>
            </div>
            <div className="flex flex-wrap justify-between gap-x-4 gap-y-1">
              <span className="text-muted-foreground">Voucher PDF visto</span>
              <span className={cn(r.voucherOpenCount > 0 && "font-medium text-emerald-700")}>
                {r.voucherOpenCount > 0
                  ? `${r.voucherOpenCount} ${r.voucherOpenCount === 1 ? "apertura" : "aperturas"} · primera ${formatTrackingDate(r.voucherOpenedAt)}`
                  : "Aún no visto"}
              </span>
            </div>
            <div className="flex flex-wrap gap-2 pt-1">
              <span
                className="inline-flex"
                title={sendVoucherDisabledReason ?? undefined}
              >
                <Button
                  type="button"
                  size="sm"
                  className="gap-1.5"
                  onClick={sendVoucher}
                  disabled={Boolean(sendVoucherDisabledReason) || sendingVoucher}
                >
                  {sendingVoucher ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Send className="h-3.5 w-3.5" />
                  )}
                  {sendingVoucher
                    ? "Enviando…"
                    : r.emailSentAt
                      ? "Reenviar voucher"
                      : "Enviar voucher"}
                </Button>
              </span>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="gap-1.5"
                onClick={copyVoucherLink}
                disabled={isCancelled || copyingVoucherLink}
              >
                <Copy className="h-3.5 w-3.5" />
                {copyingVoucherLink ? "Copiando…" : "Copiar enlace público del voucher"}
              </Button>
            </div>
          </div>
        </Section>

        {/* Detalle económico */}
        <Section title="Detalle económico" icon={<CircleDollarSign className="w-3.5 h-3.5" />}>
          <div className="rounded-lg border border-border divide-y divide-border text-sm">
            <div className="flex items-center justify-between px-3.5 py-2.5">
              <span className="text-muted-foreground">Importe total</span>
              <span className="font-medium tabular-nums">{formatARS(total)}</span>
            </div>
            <div className="flex items-center justify-between px-3.5 py-2.5">
              <span className="text-muted-foreground">Seña depositada</span>
              <span className="tabular-nums">{formatARS(deposit)}</span>
            </div>
            <div className="flex items-center justify-between px-3.5 py-2.5">
              <span className="text-muted-foreground">Medio de pago</span>
              {r.paymentMethod ? (
                <span className="inline-flex items-center gap-1.5">
                  <Wallet className="w-3.5 h-3.5 text-muted-foreground" />
                  {r.paymentMethod.name}
                </span>
              ) : (
                <span className="text-muted-foreground/60 italic">Sin definir</span>
              )}
            </div>
            <div
              className={cn(
                "flex items-center justify-between px-3.5 py-3 rounded-b-lg",
                isCancelled
                  ? "bg-muted/30"
                  : remaining > 0
                    ? "bg-amber-50"
                    : "bg-emerald-50",
              )}
            >
              <span
                className={cn(
                  "font-medium",
                  isCancelled
                    ? "text-muted-foreground"
                    : remaining > 0
                      ? "text-amber-700"
                      : "text-emerald-700",
                )}
              >
                {remaining > 0 ? "Saldo pendiente" : "Saldo"}
              </span>
              <span
                className={cn(
                  "inline-flex items-center gap-1.5 font-semibold tabular-nums",
                  isCancelled
                    ? "text-muted-foreground"
                    : remaining > 0
                      ? "text-amber-700"
                      : "text-emerald-700",
                )}
              >
                {!isCancelled && remaining <= 0 && <CircleCheck className="w-4 h-4" />}
                {remaining > 0 || isCancelled ? formatARS(remaining) : "Saldado"}
              </span>
            </div>
          </div>
        </Section>

        {/* Notas internas */}
        {notes && (
          <Section title="Notas internas" icon={<StickyNote className="w-3.5 h-3.5" />}>
            <p className="rounded-lg border border-amber-200/70 bg-amber-50/60 px-3.5 py-3 text-sm leading-relaxed whitespace-pre-wrap break-words">
              {notes}
            </p>
          </Section>
        )}
      </div>

      <DialogFooter className="px-6 py-4 border-t border-border gap-2 sm:gap-2">
        <Button variant="outline" onClick={onClose}>
          Cerrar
        </Button>
        <Button className="gap-1.5" onClick={() => onEdit(r)}>
          <Pencil className="w-3.5 h-3.5" />
          Editar reserva
        </Button>
      </DialogFooter>
    </>
  );
}
