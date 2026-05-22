"use client";

import {
  Fragment,
  useState,
  useRef,
  useEffect,
  useCallback,
  CSSProperties,
} from "react";
import { createPortal } from "react-dom";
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
import { ChevronLeft, ChevronRight, CalendarDays, X } from "lucide-react";

export type DateRange = { start: Date | null; end: Date | null };

interface Props {
  value: DateRange;
  onChange: (range: DateRange) => void;
  minDate?: Date;
}

const WEEKDAYS = ["Lu", "Ma", "Mi", "Ju", "Vi", "Sa", "Do"];

function getMonthGrid(month: Date): (Date | null)[] {
  const days = eachDayOfInterval({
    start: startOfMonth(month),
    end: endOfMonth(month),
  });
  const firstDow = (getDay(days[0]) + 6) % 7; // Monday-based
  const cells: (Date | null)[] = Array(firstDow).fill(null);
  days.forEach((d) => cells.push(d));
  return cells;
}

function formatDisplay(date: Date | null): string {
  if (!date) return "";
  return format(date, "d MMM yyyy", { locale: es });
}

// ─── MonthDaysGrid: only weekday headers + day cells, no title/nav ─────────────
interface MonthDaysGridProps {
  month: Date;
  value: DateRange;
  phase: "start" | "end";
  hover: Date | null;
  min: Date;
  onDayClick: (d: Date) => void;
  onDayEnter: (d: Date) => void;
  onDayLeave: () => void;
}

function MonthDaysGrid({
  month,
  value,
  phase,
  hover,
  min,
  onDayClick,
  onDayEnter,
  onDayLeave,
}: MonthDaysGridProps) {
  const cells = getMonthGrid(month);

  const isDisabled = (d: Date) => isBefore(d, min);
  const isRangeStart = (d: Date) => !!value.start && isSameDay(d, value.start);
  const isRangeEnd = (d: Date) => !!value.end && isSameDay(d, value.end);
  const isHoverEnd = (d: Date) =>
    phase === "end" &&
    !!hover &&
    isSameDay(d, hover) &&
    !!value.start &&
    !value.end;

  const isInRange = (d: Date) => {
    const start = value.start;
    const end = phase === "end" && !value.end && hover ? hover : value.end;
    if (!start || !end) return false;
    const lo = isBefore(start, end) ? start : end;
    const hi = isBefore(start, end) ? end : start;
    return isAfter(d, lo) && isBefore(d, hi);
  };

  return (
    <div className="w-full">
      {/* Weekday headers */}
      <div className="grid grid-cols-7 mb-1">
        {WEEKDAYS.map((w) => (
          <div
            key={w}
            className="h-8 flex items-center justify-center text-[10px] font-semibold text-muted-foreground/50 uppercase tracking-wider"
          >
            {w}
          </div>
        ))}
      </div>

      {/* Day cells — auto-size to column width, button stays 36 px centered */}
      <div className="grid grid-cols-7">
        {cells.map((d, i) => {
          if (!d) return <div key={`empty-${i}`} className="h-9" />;

          const disabled = isDisabled(d);
          const start = isRangeStart(d);
          const end = isRangeEnd(d) || isHoverEnd(d);
          const inRange = isInRange(d);
          const today_ = isToday(d);
          const dim = !isSameMonth(d, month);

          const rangeAfter =
            start &&
            (!!value.end ||
              (phase === "end" && !!hover && isAfter(hover, d)));
          const rangeBefore = end && !!value.start;

          return (
            <div
              key={d.toISOString()}
              className={[
                "h-9 flex items-center justify-center",
                inRange ? "bg-primary/8" : "",
                rangeAfter ? "rounded-l-full" : "",
                rangeBefore ? "rounded-r-full" : "",
              ]
                .filter(Boolean)
                .join(" ")}
            >
              <button
                type="button"
                disabled={disabled}
                onClick={() => onDayClick(d)}
                onMouseEnter={() => onDayEnter(d)}
                onMouseLeave={onDayLeave}
                className={[
                  "relative w-9 h-9 rounded-full text-[13px]",
                  "flex flex-col items-center justify-center z-10",
                  "transition-all duration-100",
                  disabled
                    ? "text-muted-foreground/30 cursor-not-allowed"
                    : dim
                      ? "text-muted-foreground/40 cursor-pointer"
                      : "text-foreground cursor-pointer",
                  start || end
                    ? "bg-primary text-primary-foreground font-bold shadow-md shadow-primary/20 scale-[1.08]"
                    : !disabled
                      ? "hover:bg-primary/10 hover:scale-[1.05] font-medium"
                      : "",
                  today_ && !start && !end ? "font-bold" : "",
                ]
                  .filter(Boolean)
                  .join(" ")}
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

// ─── Main component ─────────────────────────────────────────────────────────────
export default function DateRangePicker({ value, onChange, minDate }: Props) {
  const today = startOfDay(new Date());
  const min = minDate ? startOfDay(minDate) : today;

  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [phase, setPhase] = useState<"start" | "end">("start");
  const [hover, setHover] = useState<Date | null>(null);
  const [leftMonth, setLeftMonth] = useState(() =>
    value.start ? startOfMonth(value.start) : startOfMonth(today),
  );
  const [activeField, setActiveField] = useState<"start" | "end">("start");
  const [popoverStyle, setPopoverStyle] = useState<CSSProperties>({});

  const containerRef = useRef<HTMLDivElement>(null);
  const rightMonth = addMonths(leftMonth, 1);

  useEffect(() => {
    setMounted(true);
  }, []);

  // ── Portal positioning ──────────────────────────────────────────────────────
  const computePosition = useCallback(() => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const vw = window.innerWidth;

    // Desktop: two months side by side (~560px). Mobile: nearly full width.
    const popoverWidth = vw >= 768 ? 560 : Math.min(vw - 24, 380);
    const idealLeft = rect.left + rect.width / 2 - popoverWidth / 2;
    const clampedLeft = Math.max(
      12,
      Math.min(idealLeft, vw - popoverWidth - 12),
    );

    setPopoverStyle({
      position: "fixed",
      top: rect.bottom + 8,
      left: clampedLeft,
      width: popoverWidth,
      zIndex: 9999,
    });
  }, []);

  const openFor = (field: "start" | "end") => {
    setActiveField(field);
    setPhase(field);
    computePosition();
    setOpen(true);
  };

  useEffect(() => {
    if (!open) return;
    const update = () => computePosition();
    window.addEventListener("scroll", update, { passive: true, capture: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update, { capture: true });
      window.removeEventListener("resize", update);
    };
  }, [open, computePosition]);

  useEffect(() => {
    if (!open) return;
    function onDown(e: MouseEvent) {
      const target = e.target as Node;
      const popoverEl = document.getElementById("drp-popover");
      if (
        containerRef.current?.contains(target) ||
        popoverEl?.contains(target)
      )
        return;
      setOpen(false);
    }
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [open]);

  const handleDayClick = useCallback(
    (d: Date) => {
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
    },
    [phase, value.start, min, onChange],
  );

  const handleDayEnter = useCallback(
    (d: Date) => {
      if (phase === "end") setHover(d);
    },
    [phase],
  );

  const handleDayLeave = useCallback(() => setHover(null), []);

  const hasStart = !!value.start;
  const hasEnd = !!value.end;

  const nightCount =
    hasStart && hasEnd
      ? Math.max(
          1,
          Math.round(
            (value.end!.getTime() - value.start!.getTime()) / 86_400_000,
          ),
        )
      : null;

  const gridProps: MonthDaysGridProps = {
    value,
    phase,
    hover,
    min,
    onDayClick: handleDayClick,
    onDayEnter: handleDayEnter,
    onDayLeave: handleDayLeave,
    month: leftMonth, // overridden per column
  };

  // ── Popover ─────────────────────────────────────────────────────────────────
  const popover = (
    <div
      id="drp-popover"
      style={popoverStyle}
      className={[
        "bg-white rounded-2xl border border-border/40",
        "shadow-[0_8px_48px_-8px_rgba(0,0,0,0.16),0_2px_16px_-4px_rgba(0,0,0,0.08)]",
        "p-5",
        "animate-in fade-in-0 zoom-in-[0.97] slide-in-from-top-1 duration-150 ease-out",
      ].join(" ")}
    >
      {/* ── Phase stepper ─────────────────────────────────────────────── */}
      <div className="flex items-center justify-center gap-3 mb-5">
        {(
          [
            { key: "start", label: "Llegada", done: hasStart, active: phase === "start", n: "1" },
            { key: "end",   label: "Salida",  done: hasEnd,   active: phase === "end",   n: "2" },
          ] as const
        ).map(({ key, label, done, active, n }, idx) => (
          <Fragment key={key}>
            {idx > 0 && <div key="sep" className="w-8 h-px bg-border/60" />}
            <div
              className={[
                "flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold transition-all",
                active
                  ? "bg-primary text-primary-foreground"
                  : done
                    ? "bg-primary/10 text-primary"
                    : "bg-muted text-muted-foreground",
              ].join(" ")}
            >
              <span
                className={[
                  "w-4 h-4 rounded-full flex items-center justify-center text-[10px] font-bold",
                  active ? "bg-white/25" : done ? "bg-primary text-white" : "bg-muted-foreground/20",
                ].join(" ")}
              >
                {done ? "✓" : n}
              </span>
              {label}
            </div>
          </Fragment>
        ))}
      </div>

      {/* ── Calendar columns ───────────────────────────────────────────── */}
      {/*
        Layout strategy:
        - Each column owns its title row (with nav arrows).
        - Left column: ← always shown; → shown on mobile only (md:hidden).
        - Right column (desktop only): spacer on left; → always shown.
        - Both columns are flex-1 so they share space symmetrically.
        - This avoids nav arrows stealing space from the grid rows.
      */}
      <div className="flex gap-5">
        {/* ── Left month ─────────────────────────────────────────────── */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center mb-4">
            {/* ← always */}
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

            {/* → on mobile only — desktop right column has its own → */}
            <button
              type="button"
              onClick={() => setLeftMonth(addMonths(leftMonth, 1))}
              className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-muted transition-colors shrink-0 md:invisible cursor-pointer"
            >
              <ChevronRight className="w-4 h-4 text-foreground/50" />
            </button>
          </div>

          <MonthDaysGrid {...gridProps} month={leftMonth} />
        </div>

        {/* ── Vertical divider (desktop only) ────────────────────────── */}
        <div className="hidden md:block w-px bg-border/40 self-stretch" />

        {/* ── Right month (desktop only) ─────────────────────────────── */}
        <div className="hidden md:flex flex-1 min-w-0 flex-col">
          <div className="flex items-center mb-4">
            {/* Spacer to mirror the ← on the left column */}
            <div className="w-7 h-7 shrink-0" />

            <p className="flex-1 text-center text-sm font-bold text-foreground capitalize">
              {format(rightMonth, "MMMM yyyy", { locale: es })}
            </p>

            {/* → always */}
            <button
              type="button"
              onClick={() => setLeftMonth(addMonths(leftMonth, 1))}
              className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-muted transition-colors shrink-0 cursor-pointer"
            >
              <ChevronRight className="w-4 h-4 text-foreground/50" />
            </button>
          </div>

          <MonthDaysGrid {...gridProps} month={rightMonth} />
        </div>
      </div>

      {/* ── Footer ─────────────────────────────────────────────────────── */}
      <div className="mt-4 pt-3 border-t border-border/50 flex items-center justify-between gap-4">
        <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
          {hasStart && (
            <span>
              <span className="font-semibold text-foreground">Llegada: </span>
              {formatDisplay(value.start)}
            </span>
          )}
          {hasEnd && (
            <span>
              <span className="font-semibold text-foreground">Salida: </span>
              {formatDisplay(value.end)}
            </span>
          )}
          {nightCount && (
            <span className="font-semibold text-primary">
              {nightCount} {nightCount === 1 ? "noche" : "noches"}
            </span>
          )}
        </div>

        {(hasStart || hasEnd) && (
          <button
            type="button"
            onClick={() => {
              onChange({ start: null, end: null });
              setPhase("start");
            }}
            className="flex items-center gap-1 text-xs text-muted-foreground hover:text-destructive transition-colors shrink-0 cursor-pointer"
          >
            <X className="w-3 h-3" />
            Limpiar
          </button>
        )}
      </div>
    </div>
  );

  // ── Trigger ──────────────────────────────────────────────────────────────────
  return (
    <div ref={containerRef} className="w-full">
      <div className="flex flex-col sm:flex-row h-full">
        {/* Check-in */}
        <button
          type="button"
          onClick={() => openFor("start")}
          className={[
            "group flex-1 flex items-center gap-3.5 px-6 py-4 text-left cursor-pointer",
            "transition-all duration-200 focus:outline-none",
            open && activeField === "start"
              ? "bg-primary/4"
              : "hover:bg-muted/30",
          ].join(" ")}
        >
          <div
            className={[
              "w-9 h-9 rounded-xl flex items-center justify-center shrink-0",
              "transition-all duration-200",
              open && activeField === "start"
                ? "bg-primary text-primary-foreground shadow-md shadow-primary/20"
                : "bg-primary/10 text-primary group-hover:bg-primary/20",
            ].join(" ")}
          >
            <CalendarDays className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/70 mb-0.5 leading-none">
              Check-in
            </p>
            <p
              className={[
                "text-sm leading-snug truncate transition-colors",
                hasStart
                  ? "font-semibold text-foreground"
                  : "text-muted-foreground/60 font-medium",
              ].join(" ")}
            >
              {hasStart ? formatDisplay(value.start) : "Seleccioná fecha"}
            </p>
          </div>
          {hasStart && (
            <div className="ml-auto shrink-0 w-1.5 h-1.5 rounded-full bg-primary" />
          )}
        </button>

        {/* Divider */}
        <div className="hidden sm:flex items-center">
          <div className="w-px h-8 bg-border/60" />
        </div>
        <div className="sm:hidden h-px bg-border/60 mx-6" />

        {/* Check-out */}
        <button
          type="button"
          onClick={() => openFor("end")}
          className={[
            "group flex-1 flex items-center gap-3.5 px-6 py-4 text-left cursor-pointer",
            "transition-all duration-200 focus:outline-none",
            open && activeField === "end"
              ? "bg-primary/4"
              : "hover:bg-muted/30",
          ].join(" ")}
        >
          <div
            className={[
              "w-9 h-9 rounded-xl flex items-center justify-center shrink-0",
              "transition-all duration-200",
              open && activeField === "end"
                ? "bg-primary text-primary-foreground shadow-md shadow-primary/20"
                : "bg-primary/10 text-primary group-hover:bg-primary/20",
            ].join(" ")}
          >
            <CalendarDays className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/70 mb-0.5 leading-none">
              Check-out
            </p>
            <p
              className={[
                "text-sm leading-snug truncate transition-colors",
                hasEnd
                  ? "font-semibold text-foreground"
                  : "text-muted-foreground/60 font-medium",
              ].join(" ")}
            >
              {hasEnd ? formatDisplay(value.end) : "Seleccioná fecha"}
            </p>
          </div>
          {hasEnd && (
            <div className="ml-auto shrink-0 w-1.5 h-1.5 rounded-full bg-primary" />
          )}
        </button>
      </div>

      {/* Portal — bypasses all stacking contexts */}
      {open && mounted && createPortal(popover, document.body)}
    </div>
  );
}
