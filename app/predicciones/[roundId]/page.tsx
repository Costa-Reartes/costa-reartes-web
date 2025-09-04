"use client"

import { ProtectedRoute } from "@/components/auth/protected-route"
import { AuthenticatedHeader } from "@/components/auth/authenticated-header"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { ArrowLeft, Clock, Ticket } from "lucide-react"
import { useState } from "react"

const mockMatches = [
  {
    id: "match1",
    home_team: "River Plate",
    away_team: "Boca Juniors",
    scheduled_at: "2024-01-20T15:00:00Z",
  },
  {
    id: "match2",
    home_team: "Racing Club",
    away_team: "Independiente",
    scheduled_at: "2024-01-20T17:30:00Z",
  },
  {
    id: "match3",
    home_team: "San Lorenzo",
    away_team: "Huracán",
    scheduled_at: "2024-01-21T15:00:00Z",
  },
]

export default function PredictionPage({ params }: { params: { roundId: string } }) {
  const [predictions, setPredictions] = useState<{ [key: string]: { home: string; away: string } }>({})
  const [selectedTicket, setSelectedTicket] = useState<string>("")

  const handlePredictionChange = (matchId: string, team: "home" | "away", value: string) => {
    setPredictions((prev) => ({
      ...prev,
      [matchId]: {
        ...prev[matchId],
        [team]: value,
      },
    }))
  }

  const handleSubmit = () => {
    console.log("Predictions submitted:", predictions)
    console.log("Selected ticket:", selectedTicket)
  }

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-gray-50">
        <AuthenticatedHeader />

        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="mb-8">
            <Button variant="ghost" asChild className="mb-4">
              <a href="/dashboard" className="flex items-center space-x-2">
                <ArrowLeft className="h-4 w-4" />
                <span>Volver al Dashboard</span>
              </a>
            </Button>

            <div className="flex items-center justify-between mb-6">
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Hacer Predicción</h1>
                <p className="text-gray-600">Fecha 15 - Fútbol Masculino Primera División</p>
              </div>
              <div className="flex items-center space-x-4">
                <Badge variant="outline" className="text-orange-600 border-orange-600">
                  <Clock className="h-4 w-4 mr-1" />
                  Cierra en 2h 15m
                </Badge>
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Ticket className="h-5 w-5" />
                  <span>Seleccionar Ticket</span>
                </CardTitle>
                <CardDescription>Elige un ticket para hacer tu predicción ($50 por ticket)</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-4">
                  {[1, 2].map((ticket) => (
                    <div
                      key={ticket}
                      className={`p-4 border-2 rounded-lg cursor-pointer transition-colors ${
                        selectedTicket === `ticket-${ticket}`
                          ? "border-green-500 bg-green-50"
                          : "border-gray-200 hover:border-gray-300"
                      }`}
                      onClick={() => setSelectedTicket(`ticket-${ticket}`)}
                    >
                      <div className="text-center">
                        <Ticket className="h-8 w-8 mx-auto mb-2 text-gray-600" />
                        <div className="font-medium">Ticket #{ticket}</div>
                        <div className="text-sm text-gray-600">Disponible</div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Partidos de la Fecha</CardTitle>
                <CardDescription>Predice el resultado de cada partido</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  {mockMatches.map((match) => (
                    <div key={match.id} className="border rounded-lg p-4">
                      <div className="flex items-center justify-between mb-4">
                        <div className="text-lg font-medium">
                          {match.home_team} vs {match.away_team}
                        </div>
                        <div className="text-sm text-gray-600">
                          {new Date(match.scheduled_at).toLocaleDateString()} -{" "}
                          {new Date(match.scheduled_at).toLocaleTimeString()}
                        </div>
                      </div>

                      <div className="grid grid-cols-3 gap-4 items-center">
                        <div className="text-center">
                          <div className="font-medium mb-2">{match.home_team}</div>
                          <Input
                            type="number"
                            placeholder="0"
                            min="0"
                            className="text-center"
                            value={predictions[match.id]?.home || ""}
                            onChange={(e) => handlePredictionChange(match.id, "home", e.target.value)}
                          />
                        </div>

                        <div className="text-center text-2xl font-bold text-gray-400">VS</div>

                        <div className="text-center">
                          <div className="font-medium mb-2">{match.away_team}</div>
                          <Input
                            type="number"
                            placeholder="0"
                            min="0"
                            className="text-center"
                            value={predictions[match.id]?.away || ""}
                            onChange={(e) => handlePredictionChange(match.id, "away", e.target.value)}
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex justify-between items-center mb-4">
                  <div>
                    <div className="text-lg font-medium">Resumen de Predicción</div>
                    <div className="text-sm text-gray-600">
                      {Object.keys(predictions).length} de {mockMatches.length} partidos completados
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-bold">$50</div>
                    <div className="text-sm text-gray-600">Costo total</div>
                  </div>
                </div>

                <Button
                  className="w-full"
                  size="lg"
                  disabled={!selectedTicket || Object.keys(predictions).length !== mockMatches.length}
                  onClick={handleSubmit}
                >
                  Confirmar Predicción
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  )
}
