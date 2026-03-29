'use client'

import { DashboardOverview } from '@/components/dashboard-overview'
import { ReservationsTable } from '@/components/reservations-table'

// export const metadata = {
//   title: 'Dashboard — Backoffice',
//   description: 'Panel de administración del complejo',
// }

export default function AdminPage() {
  
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-foreground mb-2">
          Bienvenido al Dashboard
        </h1>
        <p className="text-muted-foreground">
          Gestiona las reservas, ocupación e ingresos del complejo
        </p>
      </div>

      <DashboardOverview />
      <ReservationsTable />
    </div>
  )
}
