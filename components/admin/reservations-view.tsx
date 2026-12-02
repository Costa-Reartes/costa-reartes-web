'use client'

import { useEffect, useState } from 'react'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { UserRound, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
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

type GuestSummary = { id: string; firstName: string; lastName: string; email: string }

export function ReservationsView() {
  const [cabins, setCabins] = useState<Cabin[]>([])
  const [selectedCabin, setSelectedCabin] = useState<string | undefined>()
  const [dateFilter, setDateFilter] = useState<DateFilter>(DEFAULT_DATE_FILTER)

  // Filtro por huésped (llega desde la pantalla de Huéspedes: `?guestId=`)
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const guestId = searchParams.get('guestId') || undefined
  const [guest, setGuest] = useState<GuestSummary | null>(null)
  const [guestMissing, setGuestMissing] = useState(false)

  useEffect(() => {
    setGuest(null)
    setGuestMissing(false)
    if (!guestId) return
    let cancelled = false
    api
      .get<GuestSummary>(`/guests/${encodeURIComponent(guestId)}`)
      .then((g) => !cancelled && setGuest(g ?? null))
      .catch(() => !cancelled && setGuestMissing(true))
    return () => {
      cancelled = true
    }
  }, [guestId])

  function clearGuestFilter() {
    const params = new URLSearchParams(searchParams.toString())
    params.delete('guestId')
    const qs = params.toString()
    router.replace(qs ? `${pathname}?${qs}` : pathname || '/')
  }

  const guestName = guest ? `${guest.firstName} ${guest.lastName}` : undefined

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
        <div className="space-y-3 min-w-0">
          {guestId && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-primary/20 bg-primary/5 px-4 py-2.5">
              <p className="flex items-center gap-2 text-sm min-w-0">
                <UserRound className="w-4 h-4 text-primary shrink-0" />
                <span className="min-w-0">
                  {guestMissing ? (
                    <span className="text-destructive">El huésped del filtro no existe.</span>
                  ) : (
                    <>
                      Mostrando reservas de{' '}
                      <strong className="font-semibold">{guestName ?? '…'}</strong>
                      {guest && <span className="text-muted-foreground"> · {guest.email}</span>}
                    </>
                  )}
                </span>
              </p>
              <Button
                variant="ghost"
                size="sm"
                className="h-7 px-2 text-xs gap-1 shrink-0"
                onClick={clearGuestFilter}
              >
                <X className="w-3.5 h-3.5" />
                Limpiar filtro
              </Button>
            </div>
          )}
          <ReservationsTable
            cabinId={selectedCabin}
            guestId={guestId}
            guestName={guestName}
            dateFilter={dateFilter}
            onDateFilterChange={setDateFilter}
          />
        </div>
      </div>
    </div>
  )
}
