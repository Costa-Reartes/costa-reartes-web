"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { TicketCard } from "../tickets/ticket-card"
import { BuyTicketsModal } from "../tickets/buy-tickets-modal"
import { Ticket, Plus, Trophy, Calendar } from "lucide-react"

interface Match {
  id: string
  home_team: string
  away_team: string
  scheduled_at: string
  home_logo?: string
  away_logo?: string
}

interface PredictionFormProps {
  matches: Match[]
  tournamentId: string
  tournamentName: string
  predictionCost: number
}

// Mock tickets data
const mockAvailableTickets = [
  {
    id: "ticket-001",
    tournament_name: "Fútbol Masculino Primera División",
    purchased_at: "2024-01-15T10:00:00Z",
    expires_at: "2024-12-31T23:59:59Z",
    is_used: false,
  },
  {
    id: "ticket-003",
    tournament_name: "Fútbol Masculino Primera División",
    purchased_at: "2024-01-20T09:15:00Z",
    expires_at: "2024-12-31T23:59:59Z",
    is_used: false,
  },
]

const mockTournament = 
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
  }


export function PredictionFormWithTickets({
  matches,
  tournamentId,
  tournamentName,
  predictionCost,
}: PredictionFormProps) {
  const [predictions, setPredictions] = useState<Record<string, { home: string; away: string }>>({})
  const [selectedTicket, setSelectedTicket] = useState<string>("")
  const [isSubmitting, setIsSubmitting] = useState(false)

  const availableTickets = mockAvailableTickets.filter(
    (ticket) => ticket.tournament_name === tournamentName && !ticket.is_used,
  )

  const handlePredictionChange = (matchId: string, team: "home" | "away", score: string) => {
    setPredictions((prev) => ({
      ...prev,
      [matchId]: {
        ...prev[matchId],
        [team]: score,
      },
    }))
  }

  const handleUseTicket = (ticketId: string) => {
    setSelectedTicket(ticketId)
  }

  const handleSubmitPredictions = async () => {
    if (!selectedTicket) return

    setIsSubmitting(true)
    // Simular envío de predicciones
    await new Promise((resolve) => setTimeout(resolve, 2000))
    setIsSubmitting(false)

    // Reset form
    setPredictions({})
    setSelectedTicket("")
  }

  const completedPredictions = Object.keys(predictions).filter(
    (matchId) => predictions[matchId]?.home && predictions[matchId]?.away,
  ).length

  return (
    <div className="space-y-6">
      {/* Ticket Selection */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Ticket className="h-5 w-5 text-green-600" />
            <span>Seleccionar Ticket</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {availableTickets.length > 0 ? (
            <div className="space-y-4">
              <p className="text-sm text-gray-600">
                Selecciona un ticket para pagar tus predicciones (${predictionCost} por predicción)
              </p>
              <div className="grid md:grid-cols-2 gap-4">
                {availableTickets.map((ticket) => (
                  <div
                    key={ticket.id}
                    className={`cursor-pointer ${selectedTicket === ticket.id ? "ring-2 ring-green-500" : ""}`}
                  >
                    <TicketCard ticket={ticket} onUse={handleUseTicket} showUseButton={selectedTicket !== ticket.id} />
                  </div>
                ))}
              </div>
              {selectedTicket && (
                <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                  <p className="text-sm text-green-800">✓ Ticket seleccionado: #{selectedTicket.slice(-8)}</p>
                </div>
              )}
            </div>
          ) : (
            <div className="text-center py-8">
              <Ticket className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No tienes tickets disponibles</h3>
              <p className="text-gray-600 mb-4">Necesitas comprar tickets para hacer predicciones en este torneo</p>
              <BuyTicketsModal tournament={mockTournament}>
                <Button className="flex items-center space-x-2">
                  <Plus className="h-4 w-4" />
                  <span>Comprar Tickets</span>
                </Button>
              </BuyTicketsModal>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Predictions Form */}
      {selectedTicket && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Trophy className="h-5 w-5 text-green-600" />
                <span>Hacer Predicciones</span>
              </div>
              <Badge variant="outline">
                {completedPredictions}/{matches.length} completadas
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {matches.map((match) => (
                <Card key={match.id} className="bg-gray-50">
                  <CardHeader className="pb-3">
                    <div className="flex items-center space-x-2 text-sm text-gray-600">
                      <Calendar className="h-4 w-4" />
                      <span>{new Date(match.scheduled_at).toLocaleString()}</span>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-5 gap-4 items-center">
                      {/* Home Team */}
                      <div className="text-center">
                        <div className="font-medium text-sm mb-2">{match.home_team}</div>
                        <Input
                          type="number"
                          min="0"
                          max="20"
                          placeholder="0"
                          value={predictions[match.id]?.home || ""}
                          onChange={(e) => handlePredictionChange(match.id, "home", e.target.value)}
                          className="text-center"
                        />
                      </div>

                      {/* VS */}
                      <div className="text-center text-gray-500 font-medium">VS</div>

                      {/* Away Team */}
                      <div className="text-center">
                        <div className="font-medium text-sm mb-2">{match.away_team}</div>
                        <Input
                          type="number"
                          min="0"
                          max="20"
                          placeholder="0"
                          value={predictions[match.id]?.away || ""}
                          onChange={(e) => handlePredictionChange(match.id, "away", e.target.value)}
                          className="text-center"
                        />
                      </div>

                      {/* Prediction Status */}
                      <div className="text-center">
                        {predictions[match.id]?.home && predictions[match.id]?.away ? (
                          <Badge variant="default" className="bg-green-100 text-green-800">
                            ✓ Completa
                          </Badge>
                        ) : (
                          <Badge variant="outline">Pendiente</Badge>
                        )}
                      </div>

                      {/* Cost */}
                      <div className="text-center">
                        <span className="text-sm font-medium text-green-600">${predictionCost}</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}

              {/* Summary */}
              <Card className="bg-blue-50 border-blue-200">
                <CardContent className="pt-6">
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="font-medium">Resumen de Predicciones</p>
                      <p className="text-sm text-gray-600">
                        {completedPredictions} predicciones × ${predictionCost} = $
                        {completedPredictions * predictionCost}
                      </p>
                    </div>
                    <Button
                      onClick={handleSubmitPredictions}
                      disabled={completedPredictions === 0 || isSubmitting}
                      className="min-w-[120px]"
                    >
                      {isSubmitting ? "Enviando..." : "Enviar Predicciones"}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
