"use client";

import { useEffect, useMemo, useState } from "react";
import { format, startOfMonth, endOfMonth } from "date-fns";
import { es } from "date-fns/locale";
import { Loader2, AlertCircle, Trash2 } from "lucide-react";
import { api } from "@/lib/api";
import { formatARS } from "@/common/helpers";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AdminPricingCalendar } from "@/components/admin-pricing-calendar";

type NightPrice = {
  id: string;
  cabinId: string;
  date: string;
  price: number;
};

interface CabinPricingSectionProps {
  cabinId: string;
  basePrice: number;
}

export function CabinPricingSection({ cabinId, basePrice }: CabinPricingSectionProps) {
  const [month, setMonth] = useState(() => startOfMonth(new Date()));
  const [overrides, setOverrides] = useState<NightPrice[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [priceInput, setPriceInput] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    const from = format(startOfMonth(month), "yyyy-MM-dd");
    const to = format(endOfMonth(month), "yyyy-MM-dd");
    api
      .get<NightPrice[]>(
        `/pricing/overrides?cabinId=${cabinId}&from=${from}&to=${to}`,
      )
      .then((data) => {
        if (cancelled) return;
        setOverrides(data ?? []);
      })
      .catch(() => {
        if (!cancelled) setOverrides([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [cabinId, month]);

  const overridesByDate = useMemo(
    () => new Map(overrides.map((o) => [o.date.split("T")[0], o.price])),
    [overrides],
  );

  const selectedDateKey = selectedDate ? format(selectedDate, "yyyy-MM-dd") : null;
  const existingOverride = selectedDateKey ? overridesByDate.get(selectedDateKey) : undefined;

  function handleSelectDate(date: Date) {
    setSelectedDate(date);
    const key = format(date, "yyyy-MM-dd");
    const existing = overridesByDate.get(key);
    setPriceInput(existing !== undefined ? String(existing) : "");
    setError(null);
  }

  async function refetchOverrides() {
    const from = format(startOfMonth(month), "yyyy-MM-dd");
    const to = format(endOfMonth(month), "yyyy-MM-dd");
    const data = await api.get<NightPrice[]>(
      `/pricing/overrides?cabinId=${cabinId}&from=${from}&to=${to}`,
    );
    setOverrides(data ?? []);
  }

  async function handleSave() {
    if (!selectedDateKey) return;
    const price = Number(priceInput);
    if (!price || price <= 0) {
      setError("Ingresá un precio válido mayor a 0.");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await api.put("/pricing/overrides", {
        cabinId,
        date: selectedDateKey,
        price,
      });
      await refetchOverrides();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "No se pudo guardar el precio.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!selectedDateKey) return;
    setSaving(true);
    setError(null);
    try {
      await api.delete(
        `/pricing/overrides?cabinId=${cabinId}&date=${selectedDateKey}`,
      );
      setPriceInput("");
      await refetchOverrides();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "No se pudo eliminar el precio.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-3">
      <p className="text-xs text-muted-foreground">
        Precio base: <span className="font-semibold text-foreground">{formatARS(basePrice)}</span> / noche.
        Seleccioná una fecha para asignarle un precio especial.
      </p>

      <div className="grid sm:grid-cols-[auto_1fr] gap-4 items-start">
        <div className="relative">
          {loading && (
            <div className="absolute inset-0 bg-white/60 flex items-center justify-center z-20 rounded-xl">
              <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />
            </div>
          )}
          <AdminPricingCalendar
            month={month}
            onMonthChange={setMonth}
            selectedDate={selectedDate}
            onSelectDate={handleSelectDate}
            overridesByDate={overridesByDate}
          />
        </div>

        <div className="space-y-3">
          {selectedDateKey ? (
            <>
              <p className="text-sm font-semibold text-foreground capitalize">
                {format(selectedDate!, "EEEE d 'de' MMMM", { locale: es })}
              </p>

              <div className="space-y-1.5">
                <Label className="text-xs">Precio para esta noche</Label>
                <Input
                  type="number"
                  min={0}
                  value={priceInput}
                  onChange={(e) => setPriceInput(e.target.value)}
                  placeholder={String(basePrice)}
                />
              </div>

              <div className="flex items-center gap-2">
                <Button size="sm" onClick={handleSave} disabled={saving}>
                  {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : existingOverride !== undefined ? "Guardar cambios" : "Guardar precio"}
                </Button>
                {existingOverride !== undefined && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={handleDelete}
                    disabled={saving}
                    className="text-destructive hover:text-destructive"
                  >
                    <Trash2 className="w-3.5 h-3.5 mr-1.5" />
                    Quitar precio especial
                  </Button>
                )}
              </div>

              {error && (
                <div className="flex items-start gap-2 rounded-lg bg-destructive/10 border border-destructive/30 px-3 py-2 text-xs text-destructive">
                  <AlertCircle className="w-3.5 h-3.5 mt-0.5 shrink-0" />
                  <p>{error}</p>
                </div>
              )}
            </>
          ) : (
            <p className="text-xs text-muted-foreground/70 pt-1">
              Elegí una fecha en el calendario para ver o editar su precio.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
