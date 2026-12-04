'use client'

import { useEffect, useMemo, useState } from 'react'
import { PanelLeftClose } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Calendar } from './calendar'
import { api } from '@/lib/api'
import type { Reservation } from '@/common/types'
import { ReservationStatus } from '@/common/enums'

// ── Types ─────────────────────────────────────────────────────────────────

type CabinMeta = { id: string; name: string; capacity: number }

export type CabinAvailability = { name: string; capacity: number }

// ── Helpers ───────────────────────────────────────────────────────────────

/** Expand a reservation date range into "YYYY-MM-DD" keys (timezone-safe, local time). */
function expandRange(checkIn: string, checkOut: string): string[] {
  const [sy, sm, sd] = checkIn.split('T')[0].split('-').map(Number)
  const [ey, em, ed] = checkOut.split('T')[0].split('-').map(Number)

  const keys: string[] = []
  const cur = new Date(sy, sm - 1, sd)
  const end = new Date(ey, em - 1, ed)

  while (cur < end) {
    keys.push(
      `${cur.getFullYear()}-${String(cur.getMonth() + 1).padStart(2, '0')}-${String(cur.getDate()).padStart(2, '0')}`,
    )
    cur.setDate(cur.getDate() + 1)
  }
  return keys
}

function keyToDate(key: string): Date {
  const [y, m, d] = key.split('-').map(Number)
  return new Date(y, m - 1, d)
}

// ── CabinCalendar ─────────────────────────────────────────────────────────

interface CabinCalendarProps {
  cabinId?: string
  /** Clic en un día / rango → filtra el listado de reservas (ver `Calendar`). */
  onRangeChange?: (start: Date | null, end: Date | null) => void
  /** `false` cuando el filtro activo no viene del calendario: limpia la selección. */
  selectionActive?: boolean
  /** Si se pasa, el encabezado muestra el botón "Ocultar calendario". */
  onHide?: () => void
}

export function CabinCalendar({ cabinId, onRangeChange, selectionActive, onHide }: CabinCalendarProps) {
  const [reservations, setReservations] = useState<Reservation[]>([])
  const [cabins, setCabins] = useState<CabinMeta[]>([])
  const [loading, setLoading] = useState(true)

  const isAll = !cabinId

  // Fetch reservations (no status filter — calendar shows both confirmed & cancelled separately)
  useEffect(() => {
    async function fetchData() {
      setLoading(true)
      const url = cabinId
        ? `/reservations/cabin/${cabinId}?limit=200`
        : `/reservations?limit=200`
      const result = await api.get<{ data: Reservation[] }>(url)
      setReservations(result?.data ?? [])
      setLoading(false)
    }
    fetchData()
  }, [cabinId])

  // Fetch cabin list once (needed for "all cabins" availability math)
  useEffect(() => {
    api.get<CabinMeta[]>('/cabin').then((data) => setCabins(data ?? []))
  }, [])

  // ── Availability computation ──────────────────────────────────────────

  const { blockedDates, availableCabinsByDate } = useMemo(() => {
    const confirmed = reservations.filter(
      (r) => r.status !== ReservationStatus.CANCELLED,
    )

    // Single-cabin mode: just blocked dates, no partial state
    if (!isAll) {
      const keys = new Set<string>()
      confirmed.forEach((r) =>
        expandRange(r.checkIn, r.checkOut).forEach((k) => keys.add(k)),
      )
      return {
        blockedDates: Array.from(keys).map(keyToDate),
        availableCabinsByDate: undefined,
      }
    }

    // All-cabins mode: compute occupancy per day per cabin
    const occupiedByDay = new Map<string, Set<string>>()
    confirmed.forEach((r) => {
      expandRange(r.checkIn, r.checkOut).forEach((k) => {
        if (!occupiedByDay.has(k)) occupiedByDay.set(k, new Set())
        occupiedByDay.get(k)!.add(r.cabinId)
      })
    })

    const blocked: Date[] = []
    const partial: Record<string, CabinAvailability[]> = {}

    occupiedByDay.forEach((occupiedIds, key) => {
      const freeCabins = cabins.filter((c) => !occupiedIds.has(c.id))
      if (freeCabins.length === 0) {
        // Every cabin occupied → fully blocked
        blocked.push(keyToDate(key))
      } else {
        // At least one cabin free → partial availability
        partial[key] = freeCabins.map((c) => ({ name: c.name, capacity: c.capacity }))
      }
    })

    return { blockedDates: blocked, availableCabinsByDate: partial }
  }, [reservations, cabins, isAll])

  // ── Render ────────────────────────────────────────────────────────────

  const header = (
    <div className="flex items-center justify-between gap-2 mb-4">
      <h3 className="text-base font-semibold text-foreground">Disponibilidad</h3>
      {onHide && (
        <Button
          variant="ghost"
          size="sm"
          className="h-7 -mr-2 px-2 gap-1.5 text-xs text-muted-foreground hover:text-foreground"
          onClick={onHide}
          title="Ocultar el calendario para ver la tabla a todo el ancho"
        >
          <PanelLeftClose className="w-3.5 h-3.5" />
          Ocultar calendario
        </Button>
      )}
    </div>
  )

  if (loading) {
    return (
      <Card className="p-5">
        {header}
        <p className="text-sm text-muted-foreground">Cargando disponibilidad…</p>
      </Card>
    )
  }

  return (
    <Card className="p-5">
      {header}

      <Calendar
        blockedDates={blockedDates}
        availableCabinsByDate={isAll ? availableCabinsByDate : undefined}
        allCabins={isAll ? cabins.map(c => ({ name: c.name, capacity: c.capacity })) : undefined}
        onRangeChange={onRangeChange}
        selectionActive={selectionActive}
      />

      {onRangeChange && (
        <p className="mt-2 text-[11px] text-muted-foreground">
          Hacé clic en un día (o en dos, para un rango) para filtrar las reservas.
        </p>
      )}

      {isAll && (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 mt-3">
          <LegendItem color="bg-muted" label="Libre" />
          <LegendItem color="bg-amber-100 border border-amber-200" label="Parcialmente ocupada" />
          <LegendItem color="bg-rose-100" label="Totalmente ocupada" />
        </div>
      )}
    </Card>
  )
}

function LegendItem({ color, label }: { color: string; label: string }) {
  return (
    <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
      <span className={`w-3 h-3 rounded-sm shrink-0 ${color}`} />
      {label}
    </div>
  )
}
