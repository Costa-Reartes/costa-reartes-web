"use client";

import { useEffect, useRef, useState, useCallback, Fragment } from "react";
import {
  format,
  addMonths,
  subMonths,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  isSameDay,
  isSameMonth,
  isToday,
  isBefore,
  isAfter,
  getDay,
  startOfDay,
} from "date-fns";
import { es } from "date-fns/locale";
import { ChevronLeft, ChevronRight, CalendarDays, X, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

export type DateRange = { start: Date | null; end: Date | null };

interface AdminDatePickerProps {
  value: DateRange;
  onChange: (range: DateRange) => void;
  /** Leave unset for admin context — allows selecting any past date */
  minDate?: Date;
}

const WEEKDAYS = ["Lu", "Ma", "Mi", "Ju", "Vi", "Sa", "Do"];

function getMonthGrid(month: Date): (Date | null)[] {
  const days = eachDayOfInterval({ start: startOfMonth(month), end: endOfMonth(month) });
  const firstDow = (getDay(days[0]) + 6) % 7;
  const cells: (Date | null)[] = Array(firstDow).fill(null);
  days.forEach((d) => cells.push(d));
  return cells;
}

function fmt(date: Date | null): string {
  if (!date) return "";
  return format(date, "d MMM yyyy", { locale: es });
}

interface MonthGridProps {
  month: Date;
  value: DateRange;
  phase: "start" | "end";
  hover: Date | null;
  min: Date;
  onDayClick: (d: Date) => void;
  onDayEnter: (d: Date) => void;
  onDayLeave: () => void;
}

function MonthGrid({ month, value, phase, hover, min, onDayClick, onDayEnter, onDayLeave }: MonthGridProps) {
  const cells = getMonthGrid(month);

  const isDisabled = (d: Date) => isBefore(d, min);
  const isRangeStart = (d: Date) => !!value.start && isSameDay(d, value.start);
  const isRangeEnd = (d: Date) => !!value.end && isSameDay(d, value.end);
  const isHoverEnd = (d: Date) =>
    phase === "end" && !!hover && isSameDay(d, hover) && !!value.start && !value.end;

  const isInRange = (d: Date) => {
    const start = value.start;
    const end = phase === "end" && !value.end && hover ? hover : value.end;
    if (!start || !end) return false;
    const lo = isBefore(start, end) ? start : end;
    const hi = isBefore(start, end) ? end : start;
    return isAfter(d, lo) && isBefore(d, hi);
  };

  return (
    <div className="w-full select-none">
      <div className="grid grid-cols-7 mb-1">
        {WEEKDAYS.map((w) => (
          <div key={w} className="h-8 flex items-center justify-center text-[10px] font-semibold text-muted-foreground/50 uppercase tracking-wider">
            {w}
          </div>
        ))}
      </div>
      <div className="grid grid-cols-7">
        {cells.map((d, i) => {
          if (!d) return <div key={`e-${i}`} className="h-9" />;

          const disabled = isDisabled(d);
          const start = isRangeStart(d);
          const end = isRangeEnd(d) || isHoverEnd(d);
          const inRange = isInRange(d);
          const today_ = isToday(d);
          const dim = !isSameMonth(d, month);
          const rangeAfter = start && (!!value.end || (phase === "end" && !!hover && isAfter(hover, d)));
          const rangeBefore = end && !!value.start;

          return (
            <div
              key={d.toISOString()}
              className={cn(
                "h-9 flex items-center justify-center",
                inRange && "bg-primary/8",
                rangeAfter && "rounded-l-full",
                rangeBefore && "rounded-r-full",
              )}
            >
              <button
                type="button"
                disabled={disabled}
                onClick={() => onDayClick(d)}
                onMouseEnter={() => onDayEnter(d)}
                onMouseLeave={onDayLeave}
                className={cn(
                  "relative w-9 h-9 rounded-full text-[13px] flex flex-col items-center justify-center z-10 transition-all duration-100",
                  disabled
                    ? "text-muted-foreground/25 cursor-not-allowed"
                    : dim
                      ? "text-muted-foreground/40 cursor-pointer"
                      : "text-foreground cursor-pointer",
                  start || end
                    ? "bg-primary text-primary-foreground font-bold shadow-md shadow-primary/20 scale-[1.08]"
                    : !disabled
                      ? "hover:bg-primary/10 hover:scale-[1.05] font-medium"
                      : "",
                  today_ && !start && !end && "font-bold",
                )}
              >
                {format(d, "d")}
                {today_ && !start && !end && (
                  <span className="absolute bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-primary" />
                )}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function AdminDatePicker({ value, onChange, minDate }: AdminDatePickerProps) {
  // Allow any date by default — admins often enter historical reservations
  const min = minDate ? startOfDay(minDate) : new Date(2000, 0, 1);

  const [open, setOpen] = useState(false);
  const [phase, setPhase] = useState<"start" | "end">("start");
  const [hover, setHover] = useState<Date | null>(null);
  const [leftMonth, setLeftMonth] = useState(() =>
    value.start ? startOfMonth(value.start) : startOfMonth(new Date())
  );

  const calendarRef = useRef<HTMLDivElement>(null);
  const rightMonth = addMonths(leftMonth, 1);
  const hasStart = !!value.start;
  const hasEnd = !!value.end;

  // Scroll calendar into view when it opens
  useEffect(() => {
    if (open) {
      setTimeout(() => {
        calendarRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }, 50);
    }
  }, [open]);

  // Sync month when value changes externally (e.g., editing an existing reservation)
  useEffect(() => {
    if (value.start) setLeftMonth(startOfMonth(value.start));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  function openFor(field: "start" | "end") {
    setPhase(field);
    if (!open) setOpen(true);
    // Navigate to the relevant month
    if (field === "start" && value.start) setLeftMonth(startOfMonth(value.start));
    if (field === "end" && value.end) setLeftMonth(startOfMonth(value.end));
  }

  const handleDayClick = useCallback((d: Date) => {
    if (isBefore(d, min)) return;
    if (phase === "start") {
      onChange({ start: d, end: null });
      setPhase("end");
      setHover(null);
    } else {
      if (value.start && isBefore(d, value.start)) {
        onChange({ start: d, end: null });
        setPhase("end");
      } else {
        onChange({ start: value.start, end: d });
        setOpen(false);
        setPhase("start");
        setHover(null);
      }
    }
  }, [phase, value.start, min, onChange]);

  const handleDayEnter = useCallback((d: Date) => {
    if (phase === "end") setHover(d);
  }, [phase]);

  const handleDayLeave = useCallback(() => setHover(null), []);

  const nights = hasStart && hasEnd
    ? Math.max(1, Math.round((value.end!.getTime() - value.start!.getTime()) / 86_400_000))
    : null;

  const gridProps: MonthGridProps = {
    value, phase, hover, min,
    onDayClick: handleDayClick,
    onDayEnter: handleDayEnter,
    onDayLeave: handleDayLeave,
    month: leftMonth,
  };

  return (
    <div className="space-y-2">
      {/* ── Trigger fields ── */}
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => openFor("start")}
          className={cn(
            "group flex items-center gap-2.5 px-3 py-2.5 rounded-xl border text-left transition-all duration-150 focus:outline-none",
            open && phase === "start"
              ? "border-primary bg-primary/4 shadow-sm ring-1 ring-primary/20"
              : hasStart
                ? "border-border bg-background hover:border-primary/50 hover:bg-primary/4"
                : "border-dashed border-border bg-muted/30 hover:border-primary/40 hover:bg-primary/4"
          )}
        >
          <div className={cn(
            "w-7 h-7 rounded-lg flex items-center justify-center shrink-0 transition-all duration-150",
            open && phase === "start"
              ? "bg-primary text-primary-foreground"
              : "bg-primary/10 text-primary group-hover:bg-primary/20"
          )}>
            <CalendarDays className="w-3.5 h-3.5" />
          </div>
          <div className="min-w-0">
            <p className="text-[9px] font-bold uppercase tracking-widest text-muted-foreground/60 leading-none mb-0.5">
              Check-in
            </p>
            <p className={cn(
              "text-[13px] leading-tight truncate transition-colors",
              hasStart ? "font-semibold text-foreground" : "text-muted-foreground/50 font-medium"
            )}>
              {hasStart ? fmt(value.start) : "Seleccionar"}
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => openFor("end")}
          className={cn(
            "group flex items-center gap-2.5 px-3 py-2.5 rounded-xl border text-left transition-all duration-150 focus:outline-none",
            open && phase === "end"
              ? "border-primary bg-primary/4 shadow-sm ring-1 ring-primary/20"
              : hasEnd
                ? "border-border bg-background hover:border-primary/50 hover:bg-primary/4"
                : "border-dashed border-border bg-muted/30 hover:border-primary/40 hover:bg-primary/4"
          )}
        >
          <div className={cn(
            "w-7 h-7 rounded-lg flex items-center justify-center shrink-0 transition-all duration-150",
            open && phase === "end"
              ? "bg-primary text-primary-foreground"
              : "bg-primary/10 text-primary group-hover:bg-primary/20"
          )}>
            <CalendarDays className="w-3.5 h-3.5" />
          </div>
          <div className="min-w-0">
            <p className="text-[9px] font-bold uppercase tracking-widest text-muted-foreground/60 leading-none mb-0.5">
              Check-out
            </p>
            <p className={cn(
              "text-[13px] leading-tight truncate transition-colors",
              hasEnd ? "font-semibold text-foreground" : "text-muted-foreground/50 font-medium"
            )}>
              {hasEnd ? fmt(value.end) : "Seleccionar"}
            </p>
          </div>
        </button>
      </div>

      {/* ── Inline calendar panel ── */}
      {open && (
        <div
          ref={calendarRef}
          className="rounded-xl border border-border/60 bg-white shadow-sm p-4 animate-in fade-in-0 slide-in-from-top-1 duration-200"
        >
          {/* Phase stepper */}
          <div className="flex items-center justify-center gap-2 mb-4">
            {(
              [
                { key: "start", label: "Llegada",  done: hasStart, active: phase === "start", n: "1" },
                { key: "end",   label: "Salida",   done: hasEnd,   active: phase === "end",   n: "2" },
              ] as const
            ).map(({ key, label, done, active, n }, idx) => (
              <Fragment key={key}>
                {idx > 0 && <div className="w-5 h-px bg-border/60" />}
                <button
                  type="button"
                  onClick={() => setPhase(key)}
                  className={cn(
                    "flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold transition-all cursor-pointer",
                    active ? "bg-primary text-primary-foreground"
                      : done ? "bg-primary/10 text-primary hover:bg-primary/15"
                        : "bg-muted text-muted-foreground"
                  )}
                >
                  <span className={cn(
                    "w-3.5 h-3.5 rounded-full flex items-center justify-center text-[9px] font-bold",
                    active ? "bg-white/25" : done ? "bg-primary text-white" : "bg-muted-foreground/20"
                  )}>
                    {done ? "✓" : n}
                  </span>
                  {label}
                </button>
              </Fragment>
            ))}
          </div>

          {/* Month navigation + grids */}
          <div className="flex gap-4">
            {/* Left month */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center mb-3">
                <button
                  type="button"
                  onClick={() => setLeftMonth(subMonths(leftMonth, 1))}
                  className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-muted transition-colors shrink-0 cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4 text-foreground/50" />
                </button>
                <p className="flex-1 text-center text-sm font-bold text-foreground capitalize">
                  {format(leftMonth, "MMMM yyyy", { locale: es })}
                </p>
                <button
                  type="button"
                  onClick={() => setLeftMonth(addMonths(leftMonth, 1))}
                  className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-muted transition-colors shrink-0 md:invisible cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4 text-foreground/50" />
                </button>
              </div>
              <MonthGrid {...gridProps} month={leftMonth} />
            </div>

            {/* Right month — desktop only */}
            <div className="hidden md:block w-px bg-border/40 self-stretch" />
            <div className="hidden md:flex flex-1 min-w-0 flex-col">
              <div className="flex items-center mb-3">
                <div className="w-7 h-7 shrink-0" />
                <p className="flex-1 text-center text-sm font-bold text-foreground capitalize">
                  {format(rightMonth, "MMMM yyyy", { locale: es })}
                </p>
                <button
                  type="button"
                  onClick={() => setLeftMonth(addMonths(leftMonth, 1))}
                  className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-muted transition-colors shrink-0 cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4 text-foreground/50" />
                </button>
              </div>
              <MonthGrid {...gridProps} month={rightMonth} />
            </div>
          </div>

          {/* Footer */}
          <div className="mt-3 pt-3 border-t border-border/50 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs flex-wrap">
              {hasStart && (
                <span className="font-semibold text-foreground">{fmt(value.start)}</span>
              )}
              {hasStart && hasEnd && (
                <ArrowRight className="w-3 h-3 text-muted-foreground/50 shrink-0" />
              )}
              {hasEnd && (
                <span className="font-semibold text-foreground">{fmt(value.end)}</span>
              )}
              {nights && (
                <span className="px-2 py-0.5 rounded-full bg-primary/8 text-primary font-semibold text-[11px]">
                  {nights} {nights === 1 ? "noche" : "noches"}
                </span>
              )}
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {(hasStart || hasEnd) && (
                <button
                  type="button"
                  onClick={() => { onChange({ start: null, end: null }); setPhase("start"); }}
                  className="flex items-center gap-1 text-xs text-muted-foreground hover:text-destructive transition-colors cursor-pointer"
                >
                  <X className="w-3 h-3" />
                  Limpiar
                </button>
              )}
              {hasStart && hasEnd && (
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="text-xs font-medium text-primary hover:text-primary/80 transition-colors cursor-pointer"
                >
                  Listo
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
