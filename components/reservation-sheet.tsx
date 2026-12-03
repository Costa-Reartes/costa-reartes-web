"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { format } from "date-fns";
import { Loader2, Moon, AlertCircle, Users, Info } from "lucide-react";
import { api } from "@/lib/api";
import { formatARS } from "@/common/helpers";
import { ReservationStatus } from "@/common/enums";
import type { Reservation } from "@/common/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetFooter,
} from "@/components/ui/sheet";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { GuestCombobox, type GuestFormData } from "@/components/guest-combobox";
import { CabinSelect, type CabinOption } from "@/components/cabin-select";
import { PaymentMethodCombobox } from "@/components/payment-method-combobox";
import { AdminDatePicker, type DateRange } from "@/components/admin-date-picker";

function parseLocalDate(iso: string): Date {
  const [y, m, d] = iso.split("T")[0].split("-").map(Number);
  return new Date(y, m - 1, d);
}

type ReservationForm = {
  guest: GuestFormData;
  cabinId: string;
  dates: DateRange;
  guestsCount: string;
  totalAmount: string;
  deposit: string;
  paymentMethodId: string | null;
  notes: string;
  status: ReservationStatus;
};

const EMPTY_GUEST: GuestFormData = {
  id: undefined,
  email: "",
  firstName: "",
  lastName: "",
  phone: "",
  dni: "",
};

const DEFAULT_FORM: ReservationForm = {
  guest: EMPTY_GUEST,
  cabinId: "",
  dates: { start: null, end: null },
  guestsCount: "2",
  totalAmount: "",
  deposit: "",
  paymentMethodId: null,
  notes: "",
  status: ReservationStatus.CONFIRMED,
};

interface ReservationSheetProps {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  cabins: CabinOption[];
  editing?: Reservation | null;
  onSaved: () => void;
}

export function ReservationSheet({
  open,
  onOpenChange,
  cabins,
  editing,
  onSaved,
}: ReservationSheetProps) {
  const [form, setForm] = useState<ReservationForm>(DEFAULT_FORM);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [occupiedDates, setOccupiedDates] = useState<Date[]>([]);
  // Al crear, la cantidad de huéspedes sigue la capacidad habitual de la cabaña
  // elegida hasta que el admin la edita a mano.
  const guestsTouched = useRef(false);

  // Populate form when editing
  useEffect(() => {
    if (!open) return;
    guestsTouched.current = false;
    if (editing) {
      setForm({
        guest: {
          id: editing.guest.id,
          email: editing.guest.email,
          firstName: editing.guest.firstName,
          lastName: editing.guest.lastName,
          phone: editing.guest.phone ?? "",
          dni: editing.guest.dni ?? "",
        },
        cabinId: editing.cabinId,
        dates: {
          start: parseLocalDate(editing.checkIn),
          end: parseLocalDate(editing.checkOut),
        },
        guestsCount: String(editing.guestsCount ?? 1),
        totalAmount: String(editing.totalAmount ?? ""),
        deposit: String(editing.deposit ?? ""),
        paymentMethodId: editing.paymentMethodId ?? null,
        notes: editing.notes ?? "",
        status: editing.status as ReservationStatus,
      });
    } else {
      setForm(DEFAULT_FORM);
    }
    setError(null);
  }, [open, editing]);

  // Fetch occupied dates whenever the selected cabin changes
  useEffect(() => {
    if (!open || !form.cabinId) {
      setOccupiedDates([]);
      return;
    }
    let cancelled = false;
    api
      .get<{ data: Reservation[] }>(`/reservations/cabin/${form.cabinId}?limit=200`)
      .then((result) => {
        if (cancelled) return;
        const dates: Date[] = [];
        for (const r of result?.data ?? []) {
          if (r.status === ReservationStatus.CANCELLED) continue;
          if (editing && r.id === editing.id) continue; // exclude self
          const parts = (iso: string) => iso.split("T")[0].split("-").map(Number);
          const [sy, sm, sd] = parts(r.checkIn);
          const [ey, em, ed] = parts(r.checkOut);
          const cur = new Date(sy, sm - 1, sd);
          const end = new Date(ey, em - 1, ed);
          while (cur < end) {
            dates.push(new Date(cur));
            cur.setDate(cur.getDate() + 1);
          }
        }
        setOccupiedDates(dates);
      })
      .catch(() => { if (!cancelled) setOccupiedDates([]); });
    return () => { cancelled = true; };
  }, [open, form.cabinId, editing?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  // min selectable date: today for new reservations, existing checkIn for edits
  const minDate = editing ? parseLocalDate(editing.checkIn) : (() => {
    const d = new Date(); d.setHours(0, 0, 0, 0); return d;
  })();

  const nights = useMemo(() => {
    if (!form.dates.start || !form.dates.end) return 0;
    return Math.max(0, Math.round(
      (form.dates.end.getTime() - form.dates.start.getTime()) / 86_400_000
    ));
  }, [form.dates]);

  const [suggestedTotal, setSuggestedTotal] = useState(0);

  useEffect(() => {
    if (!form.cabinId || !form.dates.start || !form.dates.end || nights <= 0) {
      setSuggestedTotal(0);
      return;
    }
    let cancelled = false;
    const checkIn = format(form.dates.start, "yyyy-MM-dd");
    const checkOut = format(form.dates.end, "yyyy-MM-dd");
    api
      .get<{ total: number }>(
        `/pricing/calculate?cabinId=${form.cabinId}&checkIn=${checkIn}&checkOut=${checkOut}`,
      )
      .then((result) => {
        if (cancelled) return;
        setSuggestedTotal(result?.total ?? 0);
      })
      .catch(() => {
        if (!cancelled) setSuggestedTotal(0);
      });
    return () => {
      cancelled = true;
    };
  }, [form.cabinId, form.dates, nights]);

  const totalNum = Number(form.totalAmount) || 0;
  const depositNum = Number(form.deposit) || 0;
  const remaining = totalNum - depositNum;

  const guestsNum = Number(form.guestsCount);
  const guestsValid = Number.isInteger(guestsNum) && guestsNum >= 1;
  const selectedCabin = cabins.find((c) => c.id === form.cabinId);
  const overCapacity =
    guestsValid && !!selectedCabin && guestsNum > selectedCabin.capacity;

  const isValid =
    guestsValid &&
    form.guest.email &&
    form.guest.firstName &&
    form.guest.lastName &&
    form.cabinId &&
    form.dates.start &&
    form.dates.end &&
    form.totalAmount &&
    nights > 0;

  async function handleSave() {
    if (!isValid) return;
    setSaving(true);
    setError(null);

    const base = {
      email: form.guest.email,
      firstName: form.guest.firstName,
      lastName: form.guest.lastName,
      phone: form.guest.phone || undefined,
      dni: form.guest.dni || undefined,
      cabinId: form.cabinId,
      checkIn: format(form.dates.start!, "yyyy-MM-dd"),
      checkOut: format(form.dates.end!, "yyyy-MM-dd"),
      guestsCount: guestsNum,
      totalAmount: Number(form.totalAmount),
      deposit: Number(form.deposit || 0),
      notes: form.notes || undefined,
    };

    // Only send status on updates — backend defaults to CONFIRMED on create
    // Al editar se manda siempre (`null` quita el medio de pago); al crear, solo si hay uno.
    const payload = editing
      ? { ...base, status: form.status, paymentMethodId: form.paymentMethodId }
      : { ...base, paymentMethodId: form.paymentMethodId ?? undefined };

    try {
      if (editing) {
        await api.patch(`/reservations/${editing.id}`, payload);
      } else {
        await api.post("/reservations", payload);
      }
      onSaved();
      onOpenChange(false);
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : "Ocurrió un error al guardar la reserva.";
      setError(msg);
    } finally {
      setSaving(false);
    }
  }

  const set = <K extends keyof ReservationForm>(key: K, val: ReservationForm[K]) =>
    setForm((prev) => ({ ...prev, [key]: val }));

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full sm:max-w-[540px] flex flex-col p-0 gap-0">
        <SheetHeader className="px-6 pt-6 pb-4 border-b border-border shrink-0">
          <SheetTitle className="text-lg">
            {editing ? "Editar reserva" : "Nueva reserva"}
          </SheetTitle>
          {editing && (
            <p className="text-xs text-muted-foreground font-mono mt-0.5">
              #{editing.id.slice(0, 8).toUpperCase()}
            </p>
          )}
        </SheetHeader>

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">

          {/* ── Section: Cliente ── */}
          <section className="space-y-3">
            <SectionTitle>Cliente</SectionTitle>
            <GuestCombobox
              value={form.guest}
              onChange={(g) => set("guest", g)}
            />
          </section>

          <Separator />

          {/* ── Section: Cabaña y fechas ── */}
          <section className="space-y-3">
            <SectionTitle>Cabaña y fechas</SectionTitle>

            <div className="space-y-1.5">
              <Label className="text-xs">Cabaña *</Label>
              <CabinSelect
                cabins={cabins}
                value={form.cabinId}
                onChange={(id) =>
                  setForm((prev) => {
                    const capacity = cabins.find((c) => c.id === id)?.capacity;
                    const followCapacity =
                      !editing && !guestsTouched.current && capacity && capacity > 0;
                    return {
                      ...prev,
                      cabinId: id,
                      dates: id !== prev.cabinId ? { start: null, end: null } : prev.dates,
                      guestsCount: followCapacity ? String(capacity) : prev.guestsCount,
                    };
                  })
                }
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs">Fechas *</Label>
              <AdminDatePicker
                value={form.dates}
                onChange={(dates) => set("dates", dates)}
                minDate={minDate}
                disabledDates={occupiedDates}
                disabled={!form.cabinId}
              />
            </div>

            {nights > 0 && (
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground bg-muted/40 rounded-md px-3 py-2">
                <Moon className="w-3.5 h-3.5" />
                <span>{nights} {nights === 1 ? "noche" : "noches"}</span>
              </div>
            )}

            <div className="space-y-1.5">
              <Label htmlFor="guests-count" className="text-xs">
                Cantidad de huéspedes *
              </Label>
              <div className="flex items-center gap-3">
                <div className="relative w-28 shrink-0">
                  <Users className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground pointer-events-none" />
                  <Input
                    id="guests-count"
                    type="number"
                    min={1}
                    step={1}
                    inputMode="numeric"
                    value={form.guestsCount}
                    onChange={(e) => {
                      guestsTouched.current = true;
                      set("guestsCount", e.target.value);
                    }}
                    className="pl-8"
                    aria-invalid={!guestsValid}
                  />
                </div>
                {selectedCabin && (
                  <span className="text-xs text-muted-foreground">
                    Capacidad habitual: {selectedCabin.capacity}{" "}
                    {selectedCabin.capacity === 1 ? "persona" : "personas"}
                  </span>
                )}
              </div>
              {!guestsValid && (
                <p className="text-xs text-destructive">
                  Ingresá un número entero de al menos 1 huésped.
                </p>
              )}
              {overCapacity && (
                <div className="flex items-start gap-1.5 rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">
                  <Info className="w-3.5 h-3.5 mt-px shrink-0" />
                  <span>
                    Supera la capacidad habitual de la cabaña (p. ej. con cama extra). Podés
                    guardar la reserva igual.
                  </span>
                </div>
              )}
            </div>
          </section>

          <Separator />

          {/* ── Section: Importes ── */}
          <section className="space-y-3">
            <SectionTitle>Importes</SectionTitle>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Label className="text-xs">Total *</Label>
                {suggestedTotal > 0 && String(suggestedTotal) !== form.totalAmount && (
                  <button
                    type="button"
                    onClick={() => set("totalAmount", String(suggestedTotal))}
                    className="text-xs text-primary hover:underline cursor-pointer"
                  >
                    Usar sugerido: {formatARS(suggestedTotal)}
                  </button>
                )}
              </div>
              <Input
                type="number"
                min={0}
                value={form.totalAmount}
                onChange={(e) => set("totalAmount", e.target.value)}
                placeholder="0"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-xs">Seña / Depósito</Label>
                <Input
                  type="number"
                  min={0}
                  value={form.deposit}
                  onChange={(e) => set("deposit", e.target.value)}
                  placeholder="0"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Medio de pago</Label>
                <PaymentMethodCombobox
                  value={form.paymentMethodId}
                  onChange={(id) => set("paymentMethodId", id)}
                  selectedName={editing?.paymentMethod?.name}
                />
              </div>
            </div>

            {totalNum > 0 && (
              <div className="rounded-lg bg-muted/40 border border-border px-4 py-3 space-y-1.5 text-sm">
                <div className="flex justify-between text-muted-foreground">
                  <span>Total</span>
                  <span>{formatARS(totalNum)}</span>
                </div>
                <div className="flex justify-between text-muted-foreground">
                  <span>Seña</span>
                  <span>- {formatARS(depositNum)}</span>
                </div>
                <Separator className="my-1" />
                <div className="flex justify-between font-semibold">
                  <span>Saldo restante</span>
                  <span className={remaining > 0 ? "text-amber-600" : "text-emerald-600"}>
                    {formatARS(remaining)}
                  </span>
                </div>
              </div>
            )}
          </section>

          <Separator />

          {/* ── Section: Estado y notas ── */}
          <section className="space-y-3">
            <SectionTitle>Estado y notas</SectionTitle>

            {editing && (
              <div className="space-y-1.5">
                <Label className="text-xs">Estado</Label>
                <Select
                  value={form.status}
                  onValueChange={(v) => set("status", v as ReservationStatus)}
                >
                  <SelectTrigger className="h-9">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={ReservationStatus.CONFIRMED}>Confirmada</SelectItem>
                    <SelectItem value={ReservationStatus.CANCELLED}>Cancelada</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}

            <div className="space-y-1.5">
              <Label className="text-xs">Notas internas</Label>
              <Textarea
                value={form.notes}
                onChange={(e) => set("notes", e.target.value)}
                placeholder="Observaciones, requerimientos especiales..."
                rows={3}
                className="resize-none text-sm"
              />
            </div>
          </section>

          {error && (
            <div className="flex items-start gap-2 rounded-lg bg-destructive/10 border border-destructive/30 px-4 py-3 text-sm text-destructive">
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
              <p>{error}</p>
            </div>
          )}
        </div>

        {/* Footer */}
        <SheetFooter className="px-6 py-4 border-t border-border shrink-0 flex-row gap-2">
          <Button
            variant="outline"
            className="flex-1"
            onClick={() => onOpenChange(false)}
            disabled={saving}
          >
            Cancelar
          </Button>
          <Button
            className="flex-1"
            onClick={handleSave}
            disabled={!isValid || saving}
          >
            {saving ? (
              <>
                <Loader2 className="w-3.5 h-3.5 mr-2 animate-spin" />
                Guardando…
              </>
            ) : editing ? (
              "Guardar cambios"
            ) : (
              "Crear reserva"
            )}
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
      {children}
    </h3>
  );
}
