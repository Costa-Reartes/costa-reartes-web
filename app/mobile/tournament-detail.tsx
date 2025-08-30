"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ArrowLeft, Trophy, DollarSign, Users, Target, Share, Bookmark } from "lucide-react"
import { useState } from "react"

export default function MobileTournamentDetail() {
  const [predictions, setPredictions] = useState({
    match1: { home: "", away: "" },
    match2: { home: "", away: "" },
    match3: { home: "", away: "" },
  })

  const handlePredictionChange = (matchId: string, team: "home" | "away", value: string) => {
    setPredictions((prev) => ({
      ...prev,
      [matchId]: {
        ...prev[matchId as keyof typeof prev],
        [team]: value,
      },
    }))
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Mobile Header */}
      <header className="bg-white shadow-sm border-b sticky top-0 z-50">
        <div className="px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Button variant="ghost" size="sm" className="p-2">
                <ArrowLeft className="h-5 w-5" />
              </Button>
              <div>
                <div className="text-sm font-medium text-gray-900">Fútbol Primera</div>
                <div className="text-xs text-gray-500">Liga Deportiva del Sur</div>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <Button variant="ghost" size="sm" className="p-2">
                <Share className="h-5 w-5" />
              </Button>
              <Button variant="ghost" size="sm" className="p-2">
                <Bookmark className="h-5 w-5" />
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Tournament Info Banner */}
      <div className="bg-gradient-to-r from-green-500 to-green-600 text-white px-4 py-6">
        <div className="text-center">
          <div className="text-2xl font-bold mb-1">Fecha 15</div>
          <div className="text-sm opacity-90 mb-4">Temporada 2024</div>
          <div className="grid grid-cols-2 gap-4">
            <div className="text-center">
              <div className="text-xl font-bold">$25,400</div>
              <div className="text-xs opacity-90">Premio Acumulado</div>
            </div>
            <div className="text-center">
              <div className="text-xl font-bold">2h 15m</div>
              <div className="text-xs opacity-90">Tiempo Restante</div>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="px-4 py-4">
        <div className="grid grid-cols-3 gap-3 mb-6">
          <Card>
            <CardContent className="p-3 text-center">
              <Users className="h-5 w-5 mx-auto mb-1 text-gray-600" />
              <div className="text-lg font-bold">156</div>
              <div className="text-xs text-gray-600">Jugadores</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-3 text-center">
              <Target className="h-5 w-5 mx-auto mb-1 text-gray-600" />
              <div className="text-lg font-bold">$50</div>
              <div className="text-xs text-gray-600">Por Predicción</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-3 text-center">
              <Trophy className="h-5 w-5 mx-auto mb-1 text-gray-600" />
              <div className="text-lg font-bold">#7</div>
              <div className="text-xs text-gray-600">Tu Posición</div>
            </CardContent>
          </Card>
        </div>

        {/* Mobile Tabs */}
        <Tabs defaultValue="predicciones" className="space-y-4">
          <TabsList className="grid w-full grid-cols-3 h-12">
            <TabsTrigger value="predicciones" className="text-xs">
              Predicciones
            </TabsTrigger>
            <TabsTrigger value="ranking" className="text-xs">
              Ranking
            </TabsTrigger>
            <TabsTrigger value="resultados" className="text-xs">
              Resultados
            </TabsTrigger>
          </TabsList>

          <TabsContent value="predicciones" className="space-y-4">
            {/* Matches */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-900">Partidos de la Fecha</h3>
              {[
                { id: "match1", home: "River Plate", away: "Boca Juniors", date: "Sáb 15:00" },
                { id: "match2", home: "Racing Club", away: "Independiente", date: "Sáb 17:30" },
                { id: "match3", home: "San Lorenzo", away: "Huracán", date: "Dom 15:00" },
              ].map((match) => (
                <Card key={match.id}>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between mb-4">
                      <div className="text-center flex-1">
                        <div className="text-sm font-medium">{match.home}</div>
                      </div>
                      <div className="px-4">
                        <Badge variant="outline" className="text-xs">
                          {match.date}
                        </Badge>
                      </div>
                      <div className="text-center flex-1">
                        <div className="text-sm font-medium">{match.away}</div>
                      </div>
                    </div>

                    <div className="flex items-center space-x-3">
                      <div className="flex-1">
                        <Input
                          type="number"
                          min="0"
                          max="10"
                          placeholder="0"
                          value={predictions[match.id as keyof typeof predictions].home}
                          onChange={(e) => handlePredictionChange(match.id, "home", e.target.value)}
                          className="text-center text-lg font-bold h-12"
                        />
                      </div>
                      <div className="text-2xl font-bold text-gray-400">-</div>
                      <div className="flex-1">
                        <Input
                          type="number"
                          min="0"
                          max="10"
                          placeholder="0"
                          value={predictions[match.id as keyof typeof predictions].away}
                          onChange={(e) => handlePredictionChange(match.id, "away", e.target.value)}
                          className="text-center text-lg font-bold h-12"
                        />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Payment Summary */}
            <Card className="bg-green-50 border-green-200">
              <CardContent className="p-4">
                <h4 className="font-medium mb-3">Resumen de Pago</h4>
                <div className="space-y-2 mb-4">
                  <div className="flex justify-between">
                    <span>Costo por predicción:</span>
                    <span className="font-medium">$50</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Cantidad:</span>
                    <span className="font-medium">1</span>
                  </div>
                  <div className="border-t pt-2">
                    <div className="flex justify-between font-bold">
                      <span>Total:</span>
                      <span>$50</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-2 mb-4">
                  <Button variant="outline" className="w-full justify-start bg-white">
                    <DollarSign className="h-4 w-4 mr-2" />
                    Usar Boletas (5 disponibles)
                  </Button>
                  <Button variant="outline" className="w-full justify-start bg-white">
                    <DollarSign className="h-4 w-4 mr-2" />
                    Pagar con Tarjeta
                  </Button>
                </div>

                <Button className="w-full h-12 text-lg font-medium">Confirmar Predicción</Button>
              </CardContent>
            </Card>

            {/* Scoring System */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Sistema de Puntajes</CardTitle>
              </CardHeader>
              <CardContent className="p-4 pt-0">
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm">Resultado exacto:</span>
                    <span className="font-bold text-green-600">3 puntos</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">Ganador correcto:</span>
                    <span className="font-bold text-blue-600">1 punto</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">Error:</span>
                    <span className="font-bold text-gray-600">0 puntos</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="ranking" className="space-y-4">
            <div className="space-y-3">
              {[
                { position: 1, name: "Carlos Mendez", points: 87, isUser: false },
                { position: 2, name: "Ana Rodriguez", points: 82, isUser: false },
                { position: 3, name: "Miguel Torres", points: 78, isUser: false },
                { position: 4, name: "Laura Gonzalez", points: 75, isUser: false },
                { position: 5, name: "Diego Silva", points: 72, isUser: false },
                { position: 6, name: "Sofia Martinez", points: 68, isUser: false },
                { position: 7, name: "Juan Perez (Tú)", points: 65, isUser: true },
                { position: 8, name: "Roberto Lopez", points: 62, isUser: false },
              ].map((player, index) => (
                <Card key={index} className={player.isUser ? "bg-green-50 border-green-200 border-2" : ""}>
                  <CardContent className="p-4">
                    <div className="flex items-center space-x-3">
                      <div
                        className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                          player.position <= 3 ? "bg-yellow-100 text-yellow-800" : "bg-gray-100 text-gray-800"
                        }`}
                      >
                        {player.position}
                      </div>
                      <div className="flex-1">
                        <div className={`font-medium ${player.isUser ? "text-green-800" : ""}`}>{player.name}</div>
                      </div>
                      <div className="text-right">
                        <div className="text-lg font-bold">{player.points}</div>
                        <div className="text-xs text-gray-600">puntos</div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="resultados" className="space-y-4">
            <div className="space-y-4">
              {[
                {
                  fecha: 14,
                  matches: [
                    { home: "Estudiantes", homeScore: 2, away: "Gimnasia", awayScore: 1 },
                    { home: "Vélez", homeScore: 0, away: "Talleres", awayScore: 0 },
                    { home: "Godoy Cruz", homeScore: 1, away: "Banfield", awayScore: 3 },
                  ],
                  yourPoints: 4,
                  prize: "$45",
                },
                {
                  fecha: 13,
                  matches: [
                    { home: "River", homeScore: 3, away: "Boca", awayScore: 1 },
                    { home: "Racing", homeScore: 2, away: "Independiente", awayScore: 0 },
                    { home: "San Lorenzo", homeScore: 1, away: "Huracán", awayScore: 1 },
                  ],
                  yourPoints: 6,
                  prize: "$75",
                },
              ].map((fecha, index) => (
                <Card key={index}>
                  <CardContent className="p-4">
                    <div className="flex justify-between items-center mb-3">
                      <h3 className="font-medium">Fecha {fecha.fecha}</h3>
                      <div className="flex items-center space-x-2">
                        <Badge variant="secondary">{fecha.yourPoints} pts</Badge>
                        <Badge className="bg-green-100 text-green-800">{fecha.prize}</Badge>
                      </div>
                    </div>
                    <div className="space-y-2">
                      {fecha.matches.map((match, matchIndex) => (
                        <div key={matchIndex} className="text-sm text-gray-600">
                          {match.home} {match.homeScore} - {match.awayScore} {match.away}
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </div>

      {/* Bottom padding for navigation */}
      <div className="h-20"></div>
    </div>
  )
}
