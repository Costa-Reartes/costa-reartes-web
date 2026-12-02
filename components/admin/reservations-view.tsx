'use client'

import { useEffect, useState } from 'react'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { CabinCalendar } from '@/components/cabin-calendar'
import { ReservationsTable } from '@/components/reservations-table'
import { api } from '@/lib/api'
import {
  DEFAULT_DATE_FILTER,
  toDateKey,
  type DateFilter,
} from '@/lib/reservation-date-filter'

type Cabin = {
  id: string
  name: string
}

export function ReservationsView() {
  const [cabins, setCabins] = useState<Cabin[]>([])
  const [selectedCabin, setSelectedCabin] = useState<string | undefined>()
  const [dateFilter, setDateFilter] = useState<DateFilter>(DEFAULT_DATE_FILTER)

  // Día suelto → reservas activas ese día; rango → reservas que se solapan.
  function handleCalendarRange(start: Date | null, end: Date | null) {
    if (!start) {
      setDateFilter(DEFAULT_DATE_FILTER)
      return
    }
    const from = toDateKey(start)
    setDateFilter({ preset: 'calendar', from, to: end ? toDateKey(end) : from })
  }

  useEffect(() => {
    api.get<Cabin[]>('/cabin').then((data) => setCabins(data ?? []))
  }, [])

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Reservas</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Gestioná todas las reservas, clientes y pagos desde acá.
          </p>
        </div>

        <div className="w-full sm:w-64">
          <Select
            value={selectedCabin ?? 'all'}
            onValueChange={(v) => setSelectedCabin(v === 'all' ? undefined : v)}
          >
            <SelectTrigger>
              <SelectValue placeholder="Seleccionar cabaña" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todas las cabañas</SelectItem>
              {cabins.map((c) => (
                <SelectItem key={c.id} value={c.id}>
                  {c.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid lg:grid-cols-[1fr_3fr] gap-6 items-start">
        <CabinCalendar
          cabinId={selectedCabin}
          onRangeChange={handleCalendarRange}
          selectionActive={dateFilter.preset === 'calendar'}
        />
        <ReservationsTable
          cabinId={selectedCabin}
          dateFilter={dateFilter}
          onDateFilterChange={setDateFilter}
        />
      </div>
    </div>
  )
}
