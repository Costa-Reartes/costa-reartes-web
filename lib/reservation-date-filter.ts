/**
 * Filtro de fechas del listado de reservas del panel.
 *
 * El backend (`GET /reservations`, `/reservations/cabin/:id` y sus `/export`)
 * acepta `from`/`to` (`YYYY-MM-DD`, inclusive) y devuelve las reservas que se
 * solapan con el rango. Sin `from`/`to` devuelve las en curso y próximas.
 * Si llega solo una fecha, el rango es ese día.
 */

export type DatePreset =
  | "upcoming"   // En curso y próximas (sin from/to)
  | "thisMonth"
  | "nextMonth"
  | "history"    // Desde hace 1 año (incluye futuras)
  | "custom"     // Desde / Hasta manual
  | "calendar";  // Día o rango elegido en el calendario

export interface DateFilter {
  preset: DatePreset;
  from?: string;
  to?: string;
}

export const DEFAULT_DATE_FILTER: DateFilter = { preset: "upcoming" };

/** Años hacia adelante que cubre "Histórico / Todas". */
const HISTORY_YEARS_AHEAD = 5;

/** `YYYY-MM-DD` → `Date` a medianoche local. */
export function fromDateKey(key: string): Date {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d);
}

/** `Date` → `YYYY-MM-DD` en hora local (sin corrimientos de `toISOString`). */
export function toDateKey(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function presetFilter(preset: Exclude<DatePreset, "custom" | "calendar">, today = new Date()): DateFilter {
  const y = today.getFullYear();
  const m = today.getMonth();
  switch (preset) {
    case "upcoming":
      return DEFAULT_DATE_FILTER;
    case "thisMonth":
      return { preset, from: toDateKey(new Date(y, m, 1)), to: toDateKey(new Date(y, m + 1, 0)) };
    case "nextMonth":
      return { preset, from: toDateKey(new Date(y, m + 1, 1)), to: toDateKey(new Date(y, m + 2, 0)) };
    case "history":
      return {
        preset,
        from: toDateKey(new Date(y - 1, m, today.getDate())),
        to: toDateKey(new Date(y + HISTORY_YEARS_AHEAD, m, today.getDate())),
      };
  }
}

/** `true` si el rango es utilizable (al menos una fecha y `from <= to`). */
export function isValidRange(filter: DateFilter): boolean {
  if (!filter.from && !filter.to) return filter.preset === "upcoming";
  if (filter.from && filter.to) return filter.from <= filter.to;
  return true;
}

/** Agrega `from`/`to` a los params de la consulta (nada para "En curso y próximas"). */
export function applyDateParams(params: URLSearchParams, filter: DateFilter) {
  if (filter.preset === "upcoming") return;
  if (filter.from) params.set("from", filter.from);
  if (filter.to) params.set("to", filter.to);
}

const SHORT_MONTHS = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];

export function formatDateKey(key: string): string {
  const [y, m, d] = key.split("-").map(Number);
  return `${d} ${SHORT_MONTHS[m - 1]} ${y}`;
}

/**
 * Descripción legible del filtro activo (para la UI y el PDF). Con filtro por
 * huésped, el preset por defecto no limita fechas: es "Todas las fechas".
 */
export function describeDateFilter(filter: DateFilter, guestActive = false): string {
  if (filter.preset === "upcoming") return guestActive ? "Todas las fechas" : "En curso y próximas";
  const from = filter.from ?? filter.to;
  const to = filter.to ?? filter.from;
  if (!from || !to) return "";
  if (filter.preset === "history") return `Desde ${formatDateKey(from)}`;
  if (from === to) return formatDateKey(from);
  return `${formatDateKey(from)} → ${formatDateKey(to)}`;
}
