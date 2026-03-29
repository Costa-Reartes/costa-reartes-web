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
  const [loadingCabins, setLoadingCabins] = useState(true)

  useEffect(() => {
    async function fetchCabins() {
      try {
        const data = await api.get<Cabin[]>('/cabin')
        setCabins(data ?? [])
      } catch (err) {
        console.error(err)
      } finally {
        setLoadingCabins(false)
      }
    }

    fetchCabins()
  }, [])

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground mb-1">
            Gestión de Reservas
          </h1>

          <p className="text-muted-foreground text-sm">
            Filtrá por cabaña para ver el calendario y las reservaciones correspondientes.
          </p>
        </div>

        {/* Cabin selector */}
        <div className="w-full sm:w-64">
          <Select
            value={selectedCabin ?? 'all'}
            onValueChange={(value) =>
              setSelectedCabin(value === 'all' ? undefined : value)
            }
          >
            <SelectTrigger>
              <SelectValue placeholder="Seleccionar cabaña" />
            </SelectTrigger>

            <SelectContent>
              <SelectItem value="all">Todas las cabañas</SelectItem>

              {!loadingCabins &&
                cabins.map((c) => (
                  <SelectItem key={c.id} value={c.id}>
                    {c.name}
                  </SelectItem>
                ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Calendar + Table */}
      <div className="grid lg:grid-cols-3 gap-6 items-start">
        <div className="lg:col-span-1">
          <CabinCalendar cabinId={selectedCabin} />
        </div>

        <div className="lg:col-span-2">
          <ReservationsTable cabinId={selectedCabin} />
        </div>
      </div>
    </div>
  )
}