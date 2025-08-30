import { ProtectedRoute } from "@/components/auth/protected-route"
import { AuthenticatedHeader } from "@/components/auth/authenticated-header"
import { TicketsDashboard } from "@/components/tickets/tickets-dashboard"

export default function TicketsPage() {
  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-gray-50">
        <AuthenticatedHeader />

        {/* Main Content */}
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <TicketsDashboard />
        </main>
      </div>
    </ProtectedRoute>
  )
}
