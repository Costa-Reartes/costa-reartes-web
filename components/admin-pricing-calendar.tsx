"use client";

import { useState } from "react";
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
  getDay,
} from "date-fns";
import { es } from "date-fns/locale";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

const WEEKDAYS = ["Lu", "Ma", "Mi", "Ju", "Vi", "Sa", "Do"];

function getMonthGrid(month: Date): (Date | null)[] {
  const days = eachDayOfInterval({ start: startOfMonth(month), end: endOfMonth(month) });
  const firstDow = (getDay(days[0]) + 6) % 7;
  const cells: (Date | null)[] = Array(firstDow).fill(null);
  days.forEach((d) => cells.push(d));
  return cells;
}

interface AdminPricingCalendarProps {
  month: Date;
  onMonthChange: (month: Date) => void;
  selectedDate: Date | null;
  onSelectDate: (date: Date) => void;
  /** "yyyy-MM-dd" -> override price, for the visible month's overrides */
  overridesByDate: Map<string, number>;
}

export function AdminPricingCalendar({
  month,
  onMonthChange,
  selectedDate,
  onSelectDate,
  overridesByDate,
}: AdminPricingCalendarProps) {
  const cells = getMonthGrid(month);

  return (
    <div className="w-full select-none rounded-xl border border-border/60 bg-white p-4">
      <div className="flex items-center mb-3">
        <button
          type="button"
          onClick={() => onMonthChange(subMonths(month, 1))}
          className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-muted transition-colors shrink-0 cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4 text-foreground/50" />
        </button>
        <p className="flex-1 text-center text-sm font-bold text-foreground capitalize">
          {format(month, "MMMM yyyy", { locale: es })}
        </p>
        <button
          type="button"
          onClick={() => onMonthChange(addMonths(month, 1))}
          className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-muted transition-colors shrink-0 cursor-pointer"
        >
          <ChevronRight className="w-4 h-4 text-foreground/50" />
        </button>
      </div>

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
      <div className="grid grid-cols-7">
        {cells.map((d, i) => {
          if (!d) return <div key={`e-${i}`} className="h-9" />;

          const dateKey = format(d, "yyyy-MM-dd");
          const override = overridesByDate.get(dateKey);
          const hasOverride = override !== undefined;
          const selected = !!selectedDate && isSameDay(d, selectedDate);
          const today_ = isToday(d);
          const dim = !isSameMonth(d, month);

          return (
            <div key={d.toISOString()} className="h-9 flex items-center justify-center">
              <button
                type="button"
                onClick={() => onSelectDate(d)}
                className={cn(
                  "relative w-9 h-9 rounded-full text-[13px] flex items-center justify-center z-10 transition-all duration-100 cursor-pointer",
                  dim ? "text-muted-foreground/40" : "text-foreground",
                  selected
                    ? "bg-primary text-primary-foreground font-bold shadow-md shadow-primary/20 scale-[1.08]"
                    : hasOverride
                      ? "ring-2 ring-amber-400 hover:bg-primary/10 font-medium"
                      : "hover:bg-primary/10 hover:scale-[1.05] font-medium",
                  today_ && !selected && "font-bold",
                )}
              >
                {format(d, "d")}
                {today_ && !selected && (
                  <span className="absolute bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-primary" />
                )}
                {hasOverride && !selected && (
                  <span className="absolute top-0.5 right-0.5 w-1.5 h-1.5 rounded-full bg-amber-400" />
                )}
              </button>
            </div>
          );
        })}
      </div>

      <div className="mt-3 pt-3 border-t border-border/50 flex items-center gap-3 text-[10px] text-muted-foreground/70">
        <span className="flex items-center gap-1">
          <span className="w-2 h-2 rounded-full ring-2 ring-amber-400" />
          Precio especial
        </span>
      </div>
    </div>
  );
}
