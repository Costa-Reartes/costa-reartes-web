'use client'

import { useEffect, useMemo, useState } from 'react'
import { Card } from '@/components/ui/card'
import { Calendar } from './calendar'
import { api } from '@/lib/api'
import { Reservation } from '@/common/types'
import { ReservationStatus } from '@/common/enums'



interface CabinCalendarProps {
  cabinId?: string
}

function expandRange(start: string, end: string): string[] {
  const keys: string[] = []
  const cur = new Date(start)
  const finish = new Date(end)

  while (cur < finish) {
    keys.push(cur.toISOString().split('T')[0])
    cur.setDate(cur.getDate() + 1)
  }

  return keys
}

function toDate(key: string) {
  const [y, m, d] = key.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export function CabinCalendar({ cabinId }: CabinCalendarProps) {
  const [reservations, setReservations] = useState<Reservation[]>([])
  const [loading, setLoading] = useState(true)

  const isAll = !cabinId

  useEffect(() => {
    async function fetchData() {
      setLoading(true)

      const url = cabinId
        ? `/reservations/cabin/${cabinId}`
        : `/reservations`

      const data = await api.get<Reservation[]>(url)

      setReservations(data)
      setLoading(false)
    }

    fetchData()
  }, [cabinId])

  const blockedDates = useMemo(() => {
    const keys = new Set<string>()

    reservations
      .filter((r) => r.status !== ReservationStatus.CANCELLED)
      .forEach((r) => {
        expandRange(r.checkIn, r.checkOut).forEach((k) => keys.add(k))
      })

    return Array.from(keys).map(toDate)
  }, [reservations])

  if (loading) {
    return (
      <Card className="p-5">
        <p className="text-sm text-muted-foreground">
          Cargando disponibilidad...
        </p>
      </Card>
    )
  }

  return (
    <Card className="p-5">
      <h3 className="text-base font-semibold text-foreground mb-4">
        Disponibilidad
      </h3>

      <Calendar blockedDates={blockedDates} />

      {isAll && (
        <p className="text-xs text-muted-foreground mt-3">
          Mostrando fechas ocupadas en todas las cabañas.
        </p>
      )}
    </Card>
  )
}