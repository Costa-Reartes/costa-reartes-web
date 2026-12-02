'use client'

import { useEffect, useMemo, useState } from 'react'
import { ChevronLeft, ChevronRight, Users, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import type { CabinAvailability } from './cabin-calendar'

interface CalendarProps {
  onDateSelect?: (date: Date) => void
  disabledDates?: Date[]
  /** Dates that are fully blocked (shown in red) */
  blockedDates?: Date[]
  /**
   * Map from "YYYY-MM-DD" to free cabins on that day (partial availability).
   * When provided, partially occupied days show an amber style and hover tooltip.
   */
  availableCabinsByDate?: Record<string, CabinAvailability[]>
  /** Full cabin list — enables the range availability panel in "all cabins" mode. */
  allCabins?: CabinAvailability[]
  /**
   * Modo filtro: se llama con el día elegido (`end = null`) o el rango completo,
   * y con `(null, null)` al limpiar. En este modo los días ocupados también se
   * pueden elegir y el rango no se recorta en el primer día bloqueado.
   */
  onRangeChange?: (start: Date | null, end: Date | null) => void
  /** Si pasa a `false` desde afuera (p. ej. se limpió el filtro), se borra la selección. */
  selectionActive?: boolean
}

const MONTH_NAMES = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
]
const MONTH_SHORT = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic']
const DAY_NAMES = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb']

function toKey(year: number, month: number, day: number) {
  return `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
}

function dateToKey(d: Date): string {
  return toKey(d.getFullYear(), d.getMonth(), d.getDate())
}

function sameDay(a: Date, b: Date) {
  return a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
}

function dateLabel(d: Date) {
  return `${d.getDate()} ${MONTH_SHORT[d.getMonth()]}`
}

function nightsBetween(a: Date, b: Date) {
  return Math.round(Math.abs(b.getTime() - a.getTime()) / 86_400_000)
}

/**
 * Walk from `start` toward `target` (one day at a time) and stop before the
 * first blocked date encountered. Returns the last valid (non-blocked) date
 * on that path, or `start` itself if the very next day is blocked.
 */
function clampToBlocked(start: Date, target: Date, blockedSet: Set<string>): Date {
  if (sameDay(start, target)) return new Date(target)
  const dir = target > start ? 1 : -1
  const cur = new Date(start)
  let lastValid = new Date(start)
  cur.setDate(cur.getDate() + dir)
  while (dir === 1 ? cur <= target : cur >= target) {
    if (blockedSet.has(dateToKey(cur))) break
    lastValid = new Date(cur)
    cur.setDate(cur.getDate() + dir)
  }
  return lastValid
}

export function Calendar({
  disabledDates = [],
  blockedDates = [],
  availableCabinsByDate,
  allCabins,
  onRangeChange,
  selectionActive,
}: CalendarProps) {
  const filterMode = onRangeChange !== undefined
  const now = new Date()
  const [currentDate, setCurrentDate] = useState(
    new Date(now.getFullYear(), now.getMonth(), 1)
  )
  const [rangeStart, setRangeStart] = useState<Date | null>(null)
  const [rangeEnd, setRangeEnd] = useState<Date | null>(null)
  const [hoveredDate, setHoveredDate] = useState<Date | null>(null)

  useEffect(() => {
    if (selectionActive === false) {
      setRangeStart(null)
      setRangeEnd(null)
    }
  }, [selectionActive])

  const year = currentDate.getFullYear()
  const month = currentDate.getMonth()
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const firstDay = new Date(year, month, 1).getDay()
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1)
  const emptyDays = Array.from({ length: firstDay }, (_, i) => i)

  const blockedSet = useMemo(
    () => new Set(blockedDates.map(dateToKey)),
    [blockedDates],
  )
  const disabledSet = useMemo(
    () => new Set(disabledDates.map(dateToKey)),
    [disabledDates],
  )

  // While range-selecting, clamp the hover endpoint so it never crosses a blocked day
  const effectiveHoverEnd = useMemo(() => {
    if (!rangeStart || rangeEnd || !hoveredDate) return null
    return filterMode ? hoveredDate : clampToBlocked(rangeStart, hoveredDate, blockedSet)
  }, [rangeStart, rangeEnd, hoveredDate, blockedSet, filterMode])

  // Cabins available for every night in the confirmed range
  const rangeAvailableCabins = useMemo<CabinAvailability[]>(() => {
    if (!rangeStart || !rangeEnd || !allCabins || !availableCabinsByDate) return []
    const s = rangeStart < rangeEnd ? rangeStart : rangeEnd
    const e = rangeStart < rangeEnd ? rangeEnd : rangeStart

    const keys: string[] = []
    const cur = new Date(s)
    while (cur < e) {                       // exclusive checkout day
      keys.push(dateToKey(cur))
      cur.setDate(cur.getDate() + 1)
    }
    if (keys.length === 0) return allCabins

    let intersection: Set<string> | null = null
    for (const key of keys) {
      if (blockedSet.has(key)) return []    // fully blocked night in range
      const freeCabins = availableCabinsByDate[key]
      const freeNames: Set<string> = freeCabins
        ? new Set(freeCabins.map(c => c.name))
        : new Set(allCabins.map(c => c.name))
      const prev: Set<string> | null = intersection
      intersection = prev === null
        ? freeNames
        : new Set(Array.from(prev).filter(n => freeNames.has(n as string)))
    }
    return allCabins.filter(c => intersection!.has(c.name))
  }, [rangeStart, rangeEnd, allCabins, availableCabinsByDate, blockedSet])

  // ── Per-day state helpers ─────────────────────────────────────────────────

  const dayDate = (day: number) => new Date(year, month, day)

  const isBlocked = (day: number) => blockedSet.has(toKey(year, month, day))
  const isDisabled = (day: number) => disabledSet.has(toKey(year, month, day))

  const isRangeStart = (day: number) =>
    rangeStart !== null && sameDay(dayDate(day), rangeStart)

  const isRangeEnd = (day: number) =>
    rangeEnd !== null && sameDay(dayDate(day), rangeEnd)

  const isInSelectedRange = (day: number) => {
    if (!rangeStart || !rangeEnd) return false
    const d = dayDate(day)
    const s = rangeStart < rangeEnd ? rangeStart : rangeEnd
    const e = rangeStart < rangeEnd ? rangeEnd : rangeStart
    return d > s && d < e
  }

  const isPreviewEnd = (day: number) =>
    !rangeEnd &&
    effectiveHoverEnd !== null &&
    !sameDay(effectiveHoverEnd, rangeStart!) &&
    sameDay(dayDate(day), effectiveHoverEnd)

  const isInPreviewRange = (day: number) => {
    if (!rangeStart || rangeEnd || !effectiveHoverEnd) return false
    if (sameDay(effectiveHoverEnd, rangeStart)) return false
    const d = dayDate(day)
    const s = rangeStart < effectiveHoverEnd ? rangeStart : effectiveHoverEnd
    const e = rangeStart < effectiveHoverEnd ? effectiveHoverEnd : rangeStart
    return d > s && d < e
  }

  // ── Interactions ──────────────────────────────────────────────────────────

  const isRangeSelecting = rangeStart !== null && rangeEnd === null

  const handleDayClick = (day: number) => {
    const clicked = dayDate(day)

    if (!rangeStart || rangeEnd) {
      setRangeStart(clicked)
      setRangeEnd(null)
      onRangeChange?.(clicked, null)
      return
    }

    const effective = filterMode ? clicked : clampToBlocked(rangeStart, clicked, blockedSet)

    // Mismo día (filtro) o no se puede extender (bloqueado al lado) → reinicia
    if (sameDay(effective, rangeStart)) {
      setRangeStart(clicked)
      setRangeEnd(null)
      onRangeChange?.(clicked, null)
      return
    }

    const [s, e] = effective < rangeStart
      ? [effective, rangeStart]
      : [rangeStart, effective]
    setRangeStart(s)
    setRangeEnd(e)
    onRangeChange?.(s, e)
  }

  const clearRange = () => {
    setRangeStart(null)
    setRangeEnd(null)
    onRangeChange?.(null, null)
  }

  const canClick = (blocked: boolean, disabled: boolean) => !disabled && (filterMode || !blocked)

  const prevMonth = () => setCurrentDate(new Date(year, month - 1, 1))
  const nextMonth = () => setCurrentDate(new Date(year, month + 1, 1))

  // ── Render ────────────────────────────────────────────────────────────────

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

      {/* Day-of-week headers */}
      <div className="grid grid-cols-7 gap-1 mb-1">
        {DAY_NAMES.map((d) => (
          <div key={d} className="text-center text-xs font-semibold text-muted-foreground py-1">
            {d}
          </div>
        ))}
      </div>

      {/* Days grid */}
      <div
        className="grid grid-cols-7 gap-1"
        onMouseLeave={() => setHoveredDate(null)}
      >
        {emptyDays.map((i) => <div key={`empty-${i}`} className="aspect-square" />)}

        {days.map((day) => {
          const blocked = isBlocked(day)
          const disabled = isDisabled(day)
          const partial = !blocked && availableCabinsByDate !== undefined &&
            availableCabinsByDate[toKey(year, month, day)] !== undefined

          const startDay = isRangeStart(day)
          const endDay = isRangeEnd(day)
          const previewEnd = isPreviewEnd(day)
          const isEndpoint = startDay || endDay || previewEnd
          const inSelected = isInSelectedRange(day)
          const inPreview = isInPreviewRange(day)

          return (
            <div
              key={day}
              className="relative aspect-square"
              onMouseEnter={() => setHoveredDate(dayDate(day))}
            >
              <button
                onClick={() => canClick(blocked, disabled) && handleDayClick(day)}
                className={cn(
                  'w-full h-full rounded-md text-xs font-medium transition-colors',
                  canClick(blocked, disabled) ? 'cursor-pointer' : 'cursor-not-allowed',
                  // Endpoint sobre un día ocupado (solo modo filtro)
                  blocked && isEndpoint && 'bg-primary text-primary-foreground',
                  // Dentro del rango sobre un día ocupado (solo modo filtro)
                  blocked && !isEndpoint && (inSelected || inPreview) && 'bg-rose-200 text-rose-800 ring-1 ring-primary/40',
                  // Fully blocked
                  blocked && !isEndpoint && !inSelected && !inPreview && 'bg-rose-100 text-rose-700',
                  blocked && filterMode && !isEndpoint && 'hover:bg-rose-200',
                  // Disabled (not blocked)
                  !blocked && disabled && 'bg-muted text-muted-foreground',
                  // Range / preview endpoint — solid primary
                  !blocked && !disabled && isEndpoint && 'bg-primary text-primary-foreground',
                  // Inside selected or preview range
                  !blocked && !disabled && !isEndpoint && (inSelected || inPreview) && 'bg-primary/15 text-primary',
                  // Partial availability (amber) — not in range
                  !blocked && !disabled && !isEndpoint && !inSelected && !inPreview && partial &&
                    'bg-amber-50 text-amber-700 hover:bg-amber-100',
                  // Fully free (or single-cabin mode)
                  !blocked && !disabled && !isEndpoint && !inSelected && !inPreview && !partial &&
                    'bg-muted text-foreground hover:bg-accent',
                )}
              >
                {day}
              </button>

            </div>
          )
        })}
      </div>

      {/* Range-selecting hint */}
      {isRangeSelecting && (
        <div className="mt-2 flex items-center justify-center gap-2 text-[10px] text-muted-foreground">
          <span>
            {filterMode
              ? `Filtrando ${dateLabel(rangeStart!)} · clic en otro día para un rango`
              : 'Seleccioná el día de salida'}
          </span>
          {filterMode && (
            <button
              onClick={clearRange}
              className="cursor-pointer inline-flex items-center gap-0.5 hover:text-foreground"
            >
              <X className="w-3 h-3" /> Limpiar
            </button>
          )}
        </div>
      )}

      {/* Range availability panel */}
      {rangeStart && rangeEnd && (
        <div className="mt-3 border border-border rounded-lg p-3 bg-muted/30">
          <div className="flex items-start justify-between gap-2 mb-2.5">
            <div>
              <p className="text-xs font-semibold text-foreground">
                {dateLabel(rangeStart)} → {dateLabel(rangeEnd)}
              </p>
              <p className="text-[10px] text-muted-foreground mt-0.5">
                {nightsBetween(rangeStart, rangeEnd)}{' '}
                {nightsBetween(rangeStart, rangeEnd) === 1 ? 'noche' : 'noches'}
              </p>
            </div>
            <button
              onClick={clearRange}
              className="cursor-pointer text-muted-foreground hover:text-foreground transition-colors shrink-0 mt-0.5"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          {allCabins && (
            rangeAvailableCabins.length > 0 ? (
              <>
                <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-wide mb-1.5">
                  Disponible para todo el período
                </p>
                <ul className="space-y-1.5">
                  {rangeAvailableCabins.map((cabin) => (
                    <li key={cabin.name} className="flex items-center justify-between text-xs text-foreground">
                      <span className="flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
                        {cabin.name}
                      </span>
                      <span className="flex items-center gap-1 text-muted-foreground">
                        <Users className="w-3 h-3" />
                        {cabin.capacity}
                      </span>
                    </li>
                  ))}
                </ul>
              </>
            ) : (
              <p className="text-xs text-muted-foreground">
                Sin cabañas disponibles para todo el período.
              </p>
            )
          )}
        </div>
      )}
    </div>
  )
}
