"use client"
import { ProtectedRoute } from "@/components/auth/protected-route"
import { AuthenticatedHeader } from "@/components/auth/authenticated-header"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { PredictionFormWithTickets } from "@/components/predictions/prediction-form-with-tickets"
import { Users, Clock, Target, DollarSign } from "lucide-react"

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

export default function TournamentPage() {
  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-gray-50">
        <AuthenticatedHeader />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Tournament Header */}
          <div className="mb-8">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Fútbol Masculino Primera División</h1>
                <p className="text-gray-600">Liga Deportiva del Sur - Temporada 2024</p>
              </div>
              <Badge className="text-lg px-4 py-2">Fecha 15</Badge>
            </div>

            {/* Tournament Stats */}
            <div className="grid md:grid-cols-4 gap-6 mb-8">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Participantes</CardTitle>
                  <Users className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">156</div>
                  <p className="text-xs text-muted-foreground">jugadores activos</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Premio Acumulado</CardTitle>
                  <DollarSign className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">$25,400</div>
                  <p className="text-xs text-muted-foreground">para esta fecha</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Costo por Predicción</CardTitle>
                  <Target className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">$50</div>
                  <p className="text-xs text-muted-foreground">por ticket</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Cierre</CardTitle>
                  <Clock className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">2h 15m</div>
                  <p className="text-xs text-muted-foreground">tiempo restante</p>
                </CardContent>
              </Card>
            </div>
          </div>

          <Tabs defaultValue="predicciones" className="space-y-6">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="predicciones">Hacer Predicciones</TabsTrigger>
              <TabsTrigger value="ranking">Ranking</TabsTrigger>
              <TabsTrigger value="resultados">Resultados</TabsTrigger>
              <TabsTrigger value="estadisticas">Estadísticas</TabsTrigger>
            </TabsList>

            <TabsContent value="predicciones" className="space-y-6">
              <PredictionFormWithTickets
                matches={mockMatches}
                tournamentId="1"
                tournamentName="Fútbol Masculino Primera División"
                predictionCost={50}
              />
            </TabsContent>

            <TabsContent value="ranking" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Ranking General - Temporada 2024</CardTitle>
                  <CardDescription>Posiciones actuales del torneo</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {[
                      { position: 1, name: "Carlos Mendez", points: 87, predictions: 29, accuracy: "72%" },
                      { position: 2, name: "Ana Rodriguez", points: 82, predictions: 28, accuracy: "68%" },
                      { position: 3, name: "Miguel Torres", points: 78, predictions: 27, accuracy: "71%" },
                      { position: 4, name: "Laura Gonzalez", points: 75, predictions: 29, accuracy: "65%" },
                      { position: 5, name: "Diego Silva", points: 72, predictions: 26, accuracy: "69%" },
                      { position: 6, name: "Sofia Martinez", points: 68, predictions: 28, accuracy: "61%" },
                      {
                        position: 7,
                        name: "Juan Perez (Tú)",
                        points: 65,
                        predictions: 25,
                        accuracy: "64%",
                        isUser: true,
                      },
                    ].map((player, index) => (
                      <div
                        key={index}
                        className={`flex items-center justify-between p-4 rounded-lg ${
                          player.isUser ? "bg-green-50 border-2 border-green-200" : "border"
                        }`}
                      >
                        <div className="flex items-center space-x-4">
                          <div
                            className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${
                              player.position <= 3 ? "bg-yellow-100 text-yellow-800" : "bg-gray-100 text-gray-800"
                            }`}
                          >
                            {player.position}
                          </div>
                          <div>
                            <div className={`font-medium ${player.isUser ? "text-green-800" : ""}`}>{player.name}</div>
                            <div className="text-sm text-gray-600">
                              {player.predictions} predicciones • {player.accuracy} precisión
                            </div>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-xl font-bold">{player.points}</div>
                          <div className="text-sm text-gray-600">puntos</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="resultados" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Resultados Anteriores</CardTitle>
                  <CardDescription>Fechas ya jugadas</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-6">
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
                      <div key={index} className="border rounded-lg p-4">
                        <div className="flex justify-between items-center mb-4">
                          <h3 className="text-lg font-medium">Fecha {fecha.fecha}</h3>
                          <div className="flex items-center space-x-4">
                            <Badge variant="secondary">{fecha.yourPoints} puntos</Badge>
                            <Badge className="bg-green-100 text-green-800">{fecha.prize}</Badge>
                          </div>
                        </div>
                        <div className="space-y-2">
                          {fecha.matches.map((match, matchIndex) => (
                            <div key={matchIndex} className="flex items-center justify-between text-sm">
                              <span>
                                {match.home} {match.homeScore} - {match.awayScore} {match.away}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="estadisticas" className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Tus Estadísticas</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex justify-between">
                      <span>Predicciones realizadas:</span>
                      <span className="font-medium">25</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Resultados exactos:</span>
                      <span className="font-medium">8 (32%)</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Ganadores acertados:</span>
                      <span className="font-medium">16 (64%)</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Total invertido:</span>
                      <span className="font-medium">$1,250</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Total ganado:</span>
                      <span className="font-medium text-green-600">$1,680</span>
                    </div>
                    <div className="flex justify-between font-bold">
                      <span>Ganancia neta:</span>
                      <span className="text-green-600">+$430</span>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Estadísticas del Torneo</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex justify-between">
                      <span>Total recaudado:</span>
                      <span className="font-medium">$387,500</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Premios entregados:</span>
                      <span className="font-medium">$310,000</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Participantes activos:</span>
                      <span className="font-medium">156</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Fechas jugadas:</span>
                      <span className="font-medium">14 de 30</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Promedio por fecha:</span>
                      <span className="font-medium">$18,125</span>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </ProtectedRoute>
  )
}
