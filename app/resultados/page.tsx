import { Suspense } from 'react'
import { BookingResults } from '@/components/booking-results'

export const metadata = {
  title: 'Resultados de búsqueda — Complejo Costa Reartes',
  description: 'Resultados de tu búsqueda de cabañas disponibles',
}

export default function ResultsPage() {
  return (
    <Suspense fallback={<div className="min-h-screen" />}>
      <BookingResults />
    </Suspense>
  )
}
