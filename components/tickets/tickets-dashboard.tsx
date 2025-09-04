import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { TicketCard } from "./ticket-card"
import { BuyTicketsModal } from "./buy-tickets-modal"
import { Ticket, Plus, TrendingUp } from "lucide-react"

// Mock data - en producción vendría de la API
const mockTickets = [
  {
    id: "ticket-001",
    tournament_name: "Fútbol Masculino Primera División",
    purchased_at: "2024-01-15T10:00:00Z",
    expires_at: "2024-12-31T23:59:59Z",
    is_used: false,
  },
  {
    id: "ticket-002",
    tournament_name: "Vóley Femenino Segunda División",
    purchased_at: "2024-01-10T15:30:00Z",
    expires_at: "2024-12-31T23:59:59Z",
    is_used: true,
  },
  {
    id: "ticket-003",
    tournament_name: "Básquet Masculino Liga A",
    purchased_at: "2024-01-20T09:15:00Z",
    expires_at: "2024-12-31T23:59:59Z",
    is_used: false,
  },
]

const mockTournaments = [
  {
    id: "1",
    name: "Fútbol Masculino Primera División",
    league_name: "Liga Deportiva del Sur",
    prediction_cost: 50,
    tickets_available: 2,
    total_earnings: 850,
    current_rank: 7,
    total_participants: 156,
    accuracy: 68,
    total_predictions: 15,
    points: 45,
    isActive: true,
  },
  {
    id: "2",
    name: "Básquet Masculino Liga A",
    league_name: "Liga Metropolitana",
    prediction_cost: 75,
    tickets_available: 1,
    total_earnings: 400,
    current_rank: 12,
    total_participants: 203,
    accuracy: 62,
    total_predictions: 12,
    points: 32,
    isActive: true,
  },
  {
    id: "3",
    name: "Vóley Femenino Liga Nacional",
    league_name: "Liga Nacional de Vóley",
    prediction_cost: 40,
    tickets_available: 0,
    total_earnings: 0,
    current_rank: null,
    total_participants: 89,
    accuracy: 0,
    total_predictions: 0,
    points: 0,
    isActive: false,
  },
]

export function TicketsDashboard() {
  const availableTickets = mockTickets.filter((t) => !t.is_used && new Date(t.expires_at) > new Date())
  const usedTickets = mockTickets.filter((t) => t.is_used)
  const expiredTickets = mockTickets.filter((t) => !t.is_used && new Date(t.expires_at) <= new Date())

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Mis Tickets</h1>
          <p className="text-gray-600">Gestiona tus tickets para hacer predicciones</p>
        </div>
        <BuyTicketsModal tournament={mockTournaments[0]}>
          <Button className="flex items-center space-x-2">
            <Plus className="h-4 w-4" />
            <span>Comprar Tickets</span>
          </Button>
        </BuyTicketsModal>
      </div>

      {/* Stats Cards */}
      <div className="grid md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Tickets Disponibles</CardTitle>
            <Ticket className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{availableTickets.length}</div>
            <p className="text-xs text-gray-600">Listos para usar</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Tickets Usados</CardTitle>
            <TrendingUp className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{usedTickets.length}</div>
            <p className="text-xs text-gray-600">Predicciones realizadas</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Valor Total</CardTitle>
            <Badge variant="outline">ARS</Badge>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-900">${availableTickets.length * 50}</div>
            <p className="text-xs text-gray-600">En tickets disponibles</p>
          </CardContent>
        </Card>
      </div>

      {/* Available Tickets */}
      {availableTickets.length > 0 && (
        <div>
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Tickets Disponibles</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {availableTickets.map((ticket) => (
              <TicketCard key={ticket.id} ticket={ticket} />
            ))}
          </div>
        </div>
      )}

      {/* Used Tickets */}
      {usedTickets.length > 0 && (
        <div>
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Tickets Usados</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {usedTickets.map((ticket) => (
              <TicketCard key={ticket.id} ticket={ticket} />
            ))}
          </div>
        </div>
      )}

      {/* Empty State */}
      {mockTickets.length === 0 && (
        <Card className="text-center py-12">
          <CardContent>
            <Ticket className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No tienes tickets</h3>
            <p className="text-gray-600 mb-4">Compra tickets para empezar a hacer predicciones</p>
            <BuyTicketsModal tournament={mockTournaments[0]}>
              <Button>Comprar Primer Ticket</Button>
            </BuyTicketsModal>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
