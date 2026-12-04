'use client'

import { useEffect, useState } from 'react'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { CalendarDays, PanelLeftOpen, UserRound, X } from 'lucide-react'
import { cn } from '@/lib/utils'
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
  describeDateFilter,
  toDateKey,
  type DateFilter,
} from '@/lib/reservation-date-filter'

type Cabin = {
  id: string
  name: string
}

/** Preferencia del navegador: calendario de disponibilidad oculto. */
const CALENDAR_HIDDEN_KEY = 'cr.reservations.calendarHidden'

function readCalendarHidden(): boolean {
  try {
    return localStorage.getItem(CALENDAR_HIDDEN_KEY) === '1'
  } catch {
    return false
  }
}

function writeCalendarHidden(hidden: boolean) {
  try {
    if (hidden) localStorage.setItem(CALENDAR_HIDDEN_KEY, '1')
    else localStorage.removeItem(CALENDAR_HIDDEN_KEY)
  } catch {
    // Almacenamiento bloqueado (modo privado, etc.): solo no se recuerda.
  }
}

type GuestSummary = { id: string; firstName: string; lastName: string; email: string }

export function ReservationsView() {
  const [cabins, setCabins] = useState<Cabin[]>([])
  const [selectedCabin, setSelectedCabin] = useState<string | undefined>()
  const [dateFilter, setDateFilter] = useState<DateFilter>(DEFAULT_DATE_FILTER)
  // Se lee después de montar (no en el render inicial) para no desincronizar la hidratación.
  const [calendarHidden, setCalendarHidden] = useState(false)
  useEffect(() => {
    setCalendarHidden(readCalendarHidden())
  }, [])

  function toggleCalendar(hidden: boolean) {
    setCalendarHidden(hidden)
    writeCalendarHidden(hidden)
  }

  const calendarFilterActive = dateFilter.preset === 'calendar'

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

      {calendarHidden && (
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-xl border border-border bg-card px-4 py-2.5">
          <Button
            variant="outline"
            size="sm"
            className="h-8 gap-1.5 text-xs"
            onClick={() => toggleCalendar(false)}
          >
            <PanelLeftOpen className="w-3.5 h-3.5" />
            Mostrar calendario
          </Button>
          {calendarFilterActive ? (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/5 pl-2.5 pr-1 py-0.5 text-xs">
              <CalendarDays className="w-3.5 h-3.5 text-primary" />
              <span>
                Filtro del calendario:{' '}
                <strong className="font-semibold">{describeDateFilter(dateFilter)}</strong>
              </span>
              <button
                type="button"
                aria-label="Quitar filtro del calendario"
                className="rounded-full p-0.5 text-muted-foreground hover:text-foreground hover:bg-muted"
                onClick={() => setDateFilter(DEFAULT_DATE_FILTER)}
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          ) : (
            <span className="text-xs text-muted-foreground">
              Calendario de disponibilidad oculto · sin filtro de fecha desde el calendario
            </span>
          )}
        </div>
      )}

      <div
        className={cn(
          'grid gap-6 items-start',
          !calendarHidden && 'lg:grid-cols-[1fr_3fr]',
        )}
      >
        {/* Oculto con `hidden` (no desmontado) para conservar la selección y los datos. */}
        <div className={cn(calendarHidden && 'hidden')}>
          <CabinCalendar
            cabinId={selectedCabin}
            onRangeChange={handleCalendarRange}
            selectionActive={calendarFilterActive}
            onHide={() => toggleCalendar(true)}
          />
        </div>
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
