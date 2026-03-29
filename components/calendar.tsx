'use client'

import { useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface CalendarProps {
  onDateSelect?: (date: Date) => void
  disabledDates?: Date[]
  /** Dates that are fully blocked (shown in red) */
  blockedDates?: Date[]
  /**
   * Map from "YYYY-MM-DD" to an array of cabin names that are FREE on that day.
   * When provided, partially occupied days show a tooltip on hover.
   */
  availableCabinsByDate?: Record<string, string[]>
}

const MONTH_NAMES = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
]
const DAY_NAMES = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb']

function toKey(year: number, month: number, day: number) {
  return `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
}

function sameDay(a: Date, b: Date) {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  )
}

export function Calendar({
  disabledDates = [],
  blockedDates = [],
  availableCabinsByDate,
}: CalendarProps) {
  const now = new Date()
  const [currentDate, setCurrentDate] = useState(
    new Date(now.getFullYear(), now.getMonth(), 1)
  )
  const [hoveredDay, setHoveredDay] = useState<number | null>(null)

  const year = currentDate.getFullYear()
  const month = currentDate.getMonth()

  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const firstDay = new Date(year, month, 1).getDay()

  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1)
  const emptyDays = Array.from({ length: firstDay }, (_, i) => i)

  const isBlocked = (day: number) =>
    blockedDates.some((d) => sameDay(d, new Date(year, month, day)))

  const isDisabled = (day: number) =>
    disabledDates.some((d) => sameDay(d, new Date(year, month, day)))

  const getAvailable = (day: number): string[] | null => {
    if (!availableCabinsByDate) return null
    const key = toKey(year, month, day)
    return availableCabinsByDate[key] ?? null
  }

  const prevMonth = () => setCurrentDate(new Date(year, month - 1, 1))
  const nextMonth = () => setCurrentDate(new Date(year, month + 1, 1))

  return (
    <div className="bg-white rounded-lg p-4 border border-border select-none">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <span className="font-semibold text-foreground">
          {MONTH_NAMES[month]} {year}
        </span>
        <div className="flex gap-1">
          <Button variant="ghost" size="sm" onClick={prevMonth}>
            <ChevronLeft className="w-4 h-4" />
          </Button>
          <Button variant="ghost" size="sm" onClick={nextMonth}>
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Day headers */}
      <div className="grid grid-cols-7 gap-1 mb-1">
        {DAY_NAMES.map((d) => (
          <div key={d} className="text-center text-xs font-semibold text-muted-foreground py-1">
            {d}
          </div>
        ))}
      </div>

      {/* Days */}
      <div className="grid grid-cols-7 gap-1">
        {emptyDays.map((i) => (
          <div key={`empty-${i}`} className="aspect-square" />
        ))}

        {days.map((day) => {
          const blocked = isBlocked(day)
          const disabled = isDisabled(day)
          const available = getAvailable(day)
          // "partial" = some cabins free, some not (only in "all" mode)
          const partial = available !== null && !blocked

          return (
            <div
              key={day}
              className="relative aspect-square"
              onMouseEnter={() => setHoveredDay(day)}
              onMouseLeave={() => setHoveredDay(null)}
            >
              <button
                disabled={disabled}
                className={[
                  'w-full h-full rounded-md text-sm font-medium transition-colors',
                  blocked
                    ? 'bg-rose-100 text-rose-700 cursor-not-allowed'
                    : disabled
                      ? 'bg-muted text-muted-foreground cursor-not-allowed'
                      : partial && available!.length === 0
                        ? 'bg-rose-100 text-rose-700 cursor-default'
                        : partial
                          ? 'bg-amber-50 text-amber-700 hover:bg-amber-100 cursor-default'
                          : 'bg-muted text-foreground hover:bg-accent',
                ].join(' ')}
              >
                {day}
              </button>

              {/* Tooltip for "all cabins" mode on hover */}
              {partial && hoveredDay === day && available!.length > 0 && (
                <div className="absolute z-50 bottom-full left-1/2 -translate-x-1/2 mb-2 w-44 bg-popover border border-border rounded-lg shadow-lg p-2 pointer-events-none">
                  <p className="text-xs font-semibold text-foreground mb-1">Cabañas libres:</p>
                  <ul className="space-y-0.5">
                    {available!.map((name) => (
                      <li key={name} className="text-xs text-muted-foreground flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
                        {name}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
