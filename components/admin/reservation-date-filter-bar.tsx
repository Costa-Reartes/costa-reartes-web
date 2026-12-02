"use client";

import { CalendarRange, X } from "lucide-react";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AdminDatePicker, type DateRange } from "@/components/admin-date-picker";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  DEFAULT_DATE_FILTER,
  describeDateFilter,
  isValidRange,
  fromDateKey,
  presetFilter,
  toDateKey,
  type DateFilter,
} from "@/lib/reservation-date-filter";

const TABS = [
  { value: "upcoming", label: "En curso y próximas" },
  { value: "thisMonth", label: "Este mes" },
  { value: "nextMonth", label: "Mes próximo" },
  { value: "history", label: "Histórico / Todas" },
  { value: "custom", label: "Rango personalizado" },
] as const;

type TabValue = (typeof TABS)[number]["value"];

interface Props {
  value: DateFilter;
  onChange: (filter: DateFilter) => void;
  /** Filtro por huésped activo: el tab por defecto muestra todas sus reservas. */
  guestActive?: boolean;
}

export function ReservationDateFilterBar({ value, onChange, guestActive = false }: Props) {
  // El día/rango elegido en el calendario se muestra como "Rango personalizado".
  const activeTab: TabValue = value.preset === "calendar" ? "custom" : value.preset;
  const isFiltered = value.preset !== "upcoming";
  const showRangeInputs = activeTab === "custom";
  const invalid = !isValidRange(value);

  function handleTab(tab: string) {
    if (tab === "custom") {
      // Arranca con el rango actual (si hay) para ajustarlo a mano.
      onChange({ preset: "custom", from: value.from, to: value.to });
      return;
    }
    onChange(presetFilter(tab as Exclude<TabValue, "custom">));
  }

  return (
    <div className="px-5 py-3 border-b border-border space-y-3 bg-muted/20">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 justify-between">
        <div className="max-w-full overflow-x-auto -mx-1 px-1">
          <Tabs value={activeTab} onValueChange={handleTab}>
            <TabsList className="h-8">
              {TABS.map((t) => (
                <TabsTrigger key={t.value} value={t.value} className="text-xs h-7 px-2.5 whitespace-nowrap">
                  {t.value === "upcoming" && guestActive ? "Todas las fechas" : t.label}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        </div>

        {isFiltered && (
          <div className="flex items-center gap-2 text-xs min-w-0 max-w-full">
            <CalendarRange className="w-3.5 h-3.5 text-primary shrink-0" />
            <span className={cn("min-w-0 wrap-break-word", invalid ? "text-destructive" : "text-foreground")}>
              {invalid
                ? "Rango inválido: “Desde” es posterior a “Hasta”"
                : describeDateFilter(value, guestActive) || "Elegí al menos una fecha"}
            </span>
            <Button
              variant="ghost"
              size="sm"
              className="h-7 px-2 text-xs gap-1 shrink-0"
              onClick={() => onChange(DEFAULT_DATE_FILTER)}
            >
              <X className="w-3.5 h-3.5" />
              Limpiar
            </Button>
          </div>
        )}
      </div>

      {showRangeInputs && (
        <div className="space-y-2 max-w-xl">
          <AdminDatePicker
            value={{
              start: value.from ? fromDateKey(value.from) : null,
              end: value.to ? fromDateKey(value.to) : null,
            }}
            onChange={(range: DateRange) =>
              onChange({
                preset: "custom",
                from: range.start ? toDateKey(range.start) : undefined,
                to: range.end ? toDateKey(range.end) : undefined,
              })
            }
            labels={{ start: "Desde", end: "Hasta", startStep: "Desde", endStep: "Hasta" }}
            showNights={false}
          />
          <p className="text-[11px] text-muted-foreground">
            Muestra las reservas que se solapan con el rango (incluye check-in o check-out en esas
            fechas). Con una sola fecha, las activas ese día. También podés hacer clic en el calendario.
          </p>
        </div>
      )}
    </div>
  );
}
