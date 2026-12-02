"use client";

import { CalendarRange, X } from "lucide-react";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  DEFAULT_DATE_FILTER,
  describeDateFilter,
  isValidRange,
  presetFilter,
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
}

export function ReservationDateFilterBar({ value, onChange }: Props) {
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
                  {t.label}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        </div>

        {isFiltered && (
          <div className="flex items-center gap-2 text-xs min-w-0 max-w-full">
            <CalendarRange className="w-3.5 h-3.5 text-primary shrink-0" />
            <span className={cn("truncate", invalid ? "text-destructive" : "text-foreground")}>
              {invalid
                ? "Rango inválido: “Desde” es posterior a “Hasta”"
                : describeDateFilter(value) || "Elegí al menos una fecha"}
              {value.preset === "calendar" && !invalid && (
                <span className="text-muted-foreground"> · desde el calendario</span>
              )}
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
        <div className="flex flex-wrap items-end gap-3">
          <label className="flex flex-col gap-1 text-[11px] font-medium text-muted-foreground">
            Desde
            <Input
              type="date"
              className="h-8 w-40 text-xs"
              value={value.from ?? ""}
              max={value.to || undefined}
              onChange={(e) => onChange({ preset: "custom", from: e.target.value || undefined, to: value.to })}
            />
          </label>
          <label className="flex flex-col gap-1 text-[11px] font-medium text-muted-foreground">
            Hasta
            <Input
              type="date"
              className="h-8 w-40 text-xs"
              value={value.to ?? ""}
              min={value.from || undefined}
              onChange={(e) => onChange({ preset: "custom", from: value.from, to: e.target.value || undefined })}
            />
          </label>
          <p className="text-[11px] text-muted-foreground pb-2">
            Muestra las reservas que se solapan con el rango (incluye check-in o check-out en esas fechas). Con una sola fecha, las activas ese día.
            También podés hacer clic en el calendario.
          </p>
        </div>
      )}
    </div>
  );
}
