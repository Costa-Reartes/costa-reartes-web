import { Suspense } from 'react'
import { ReservationsView } from '@/components/admin/reservations-view'

export default function AdminPage() {
  // `ReservationsView` lee `?guestId=` con useSearchParams.
  return (
    <Suspense fallback={null}>
      <ReservationsView />
    </Suspense>
  )
}
