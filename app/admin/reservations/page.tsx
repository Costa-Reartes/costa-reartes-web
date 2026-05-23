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

type Cabin = {
  id: string
  name: string
}

export default function ReservationsPage() {
  const [cabins, setCabins] = useState<Cabin[]>([])
  const [selectedCabin, setSelectedCabin] = useState<string | undefined>()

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
        <CabinCalendar cabinId={selectedCabin} />
        <ReservationsTable cabinId={selectedCabin} />
      </div>
    </div>
  )
}
