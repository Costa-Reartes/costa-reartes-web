"use client"

import { ProtectedRoute } from "@/components/auth/protected-route"
import { AuthenticatedHeader } from "@/components/auth/authenticated-header"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import {
  DollarSign,
  TrendingUp,
  Clock,
  Award,
  Ticket,
  Search,
  ChevronDown,
  ChevronUp,
  Users,
  Calendar,
  Trophy,
} from "lucide-react"
import { BuyTicketsModal } from "@/components/tickets/buy-tickets-modal"
import { useState } from "react"

const mockUserTournaments = [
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

const mockAvailableTournaments = [
  {
    id: "4",
    name: "Tenis ATP Masters",
    league_name: "Asociación de Tenis",
    prediction_cost: 100,
    max_participants: 500,
    current_participants: 234,
  },
  {
    id: "5",
    name: "Hockey sobre Césped",
    league_name: "Liga Regional de Hockey",
    prediction_cost: 60,
    max_participants: 150,
    current_participants: 67,
  },
]

export default function Dashboard() {
  const [selectedTournament, setSelectedTournament] = useState(mockUserTournaments[0])
  const [searchQuery, setSearchQuery] = useState("")
  const [openRounds, setOpenRounds] = useState<{ [key: string]: boolean }>({ "Fecha 15": true })

  const filteredAvailableTournaments = mockAvailableTournaments.filter(
    (tournament) =>
      tournament.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tournament.league_name.toLowerCase().includes(searchQuery.toLowerCase()),
  )

  const getPredictionsByRound = () => {
    if (selectedTournament.id === "1") {
      return [
        {
          round: "Fecha 15",
          status: "pending",
          closesIn: "2 horas",
          ranking: null,
          correctPredictions: 0,
          exactPredictions: 0,
          totalPredictions: 3,
          matches: [
            { match: "River vs Boca", prediction: "River 2-1", result: null, points: null },
            { match: "Racing vs Independiente", prediction: "Empate 1-1", result: null, points: null },
            { match: "San Lorenzo vs Estudiantes", prediction: "San Lorenzo 1-0", result: null, points: null },
          ],
        },
        {
          round: "Fecha 14",
          status: "completed",
          points: 7,
          prize: "$105",
          ranking: 3,
          correctPredictions: 2,
          exactPredictions: 2,
          totalPredictions: 3,
          matches: [
            { match: "Barcelona vs Real Madrid", prediction: "Barcelona 2-1", result: "Barcelona 2-1", points: 3 },
            { match: "Atlético vs Valencia", prediction: "Atlético 1-0", result: "Atlético 2-0", points: 1 },
            { match: "Sevilla vs Betis", prediction: "Sevilla 2-0", result: "Sevilla 2-0", points: 3 },
          ],
        },
        {
          round: "Fecha 13",
          status: "completed",
          points: 3,
          prize: "$45",
          ranking: 8,
          correctPredictions: 1,
          exactPredictions: 0,
          totalPredictions: 4,
          matches: [
            { match: "Valencia vs Madrid", prediction: "Valencia 1-0", result: "Valencia 1-0", points: 1 },
            { match: "Betis vs Sevilla", prediction: "Betis 2-1", result: "Empate 1-1", points: 0 },
            { match: "Athletic vs Real Sociedad", prediction: "Athletic 1-0", result: "Real Sociedad 2-0", points: 0 },
            { match: "Celta vs Villarreal", prediction: "Celta 2-0", result: "Villarreal 1-0", points: 0 },
          ],
        },
      ]
    } else if (selectedTournament.id === "2") {
      return [
        {
          round: "Fecha 8",
          status: "pending",
          closesIn: "3 horas",
          ranking: null,
          correctPredictions: 0,
          exactPredictions: 0,
          totalPredictions: 2,
          matches: [
            { match: "San Lorenzo vs Estudiantes", prediction: "San Lorenzo 85-78", result: null, points: null },
            { match: "Boca vs River", prediction: "Boca 82-79", result: null, points: null },
          ],
        },
      ]
    }
    return []
  }

  const getTournamentInfo = () => {
    if (selectedTournament.id === "1") {
      return {
        teams: [
          { name: "River Plate", logo: "🔴", wins: 8, draws: 3, losses: 2 },
          { name: "Boca Juniors", logo: "🔵", wins: 7, draws: 4, losses: 2 },
          { name: "Racing Club", logo: "⚪", wins: 6, draws: 5, losses: 2 },
          { name: "Independiente", logo: "🔴", wins: 6, draws: 3, losses: 4 },
          { name: "San Lorenzo", logo: "🔵", wins: 5, draws: 4, losses: 4 },
          { name: "Estudiantes", logo: "⚪", wins: 4, draws: 6, losses: 3 },
        ],
        upcomingRounds: [
          { round: "Fecha 16", date: "2024-03-20", matches: 6 },
          { round: "Fecha 17", date: "2024-03-27", matches: 6 },
          { round: "Fecha 18", date: "2024-04-03", matches: 6 },
        ],
      }
    }
    return {
      teams: [
        { name: "San Lorenzo", logo: "🏀", wins: 5, draws: 0, losses: 2 },
        { name: "Boca", logo: "🔵", wins: 4, draws: 0, losses: 3 },
        { name: "River", logo: "🔴", wins: 3, draws: 0, losses: 4 },
      ],
      upcomingRounds: [
        { round: "Fecha 9", date: "2024-03-22", matches: 4 },
        { round: "Fecha 10", date: "2024-03-29", matches: 4 },
      ],
    }
  }

  const toggleRound = (roundName: string) => {
    setOpenRounds((prev) => ({
      ...prev,
      [roundName]: !prev[roundName],
    }))
  }

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-gray-50">
        <AuthenticatedHeader />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="mb-8">
            <div className="flex justify-between items-start">
              <div className="flex-1">
                <h1 className="text-3xl font-bold text-gray-900 mb-2">¡Bienvenido, Juan!</h1>
                <p className="text-gray-600 mb-6">Gestiona tus predicciones y revisa tu rendimiento</p>

                <div className="mb-6 p-4 bg-white rounded-lg border">
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Buscar Nuevos Torneos</h3>
                  <p className="text-sm text-gray-600 mb-4">Encuentra y únete a otros torneos disponibles</p>

                  <div className="relative mb-4">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                    <Input
                      placeholder="Buscar por nombre de torneo o liga..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-10"
                    />
                  </div>

                  <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {filteredAvailableTournaments.map((tournament) => (
                      <Card key={tournament.id} className="p-4">
                        <div className="space-y-2">
                          <h4 className="font-medium">{tournament.name}</h4>
                          <p className="text-sm text-gray-600">{tournament.league_name}</p>
                          <div className="flex justify-between text-sm">
                            <span>Costo: ${tournament.prediction_cost}</span>
                            <span>
                              {tournament.current_participants}/{tournament.max_participants}
                            </span>
                          </div>
                          <Button size="sm" className="w-full">
                            Unirse
                          </Button>
                        </div>
                      </Card>
                    ))}
                  </div>
                </div>

                {/* Tournament Selector */}
                <div className="flex items-center space-x-4">
                  <div className="flex items-center space-x-2">
                    <Select
                      value={selectedTournament.id}
                      onValueChange={(value) => {
                        const tournament = mockUserTournaments.find((t) => t.id === value)
                        if (tournament) setSelectedTournament(tournament)
                      }}
                    >
                      <SelectTrigger className="w-80">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {mockUserTournaments.map((tournament) => (
                          <SelectItem key={tournament.id} value={tournament.id}>
                            <div className="flex flex-col">
                              <span className="font-medium">{tournament.name}</span>
                              <span className="text-xs text-start text-gray-500">{tournament.league_name}</span>
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <BuyTicketsModal selectedTournament={selectedTournament}>
                    <Button className="flex items-center space-x-2">
                      <Ticket className="h-4 w-4" />
                      <span>Comprar Tickets</span>
                    </Button>
                  </BuyTicketsModal>
                </div>
              </div>
            </div>
          </div>

          {/* Existing cards section */}
          <div className="grid md:grid-cols-4 gap-6 mb-8">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Tickets Disponibles</CardTitle>
                <Ticket className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{selectedTournament.tickets_available}</div>
                <p className="text-xs text-muted-foreground">${selectedTournament.prediction_cost} por ticket</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Ganancias</CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">${selectedTournament.total_earnings}</div>
                <p className="text-xs text-muted-foreground">En este torneo</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Ranking General</CardTitle>
                <Award className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {selectedTournament.current_rank ? `#${selectedTournament.current_rank}` : "N/A"}
                </div>
                <p className="text-xs text-muted-foreground">de {selectedTournament.total_participants} jugadores</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Precisión</CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{selectedTournament.accuracy}%</div>
                <p className="text-xs text-muted-foreground">{selectedTournament.total_predictions} predicciones</p>
              </CardContent>
            </Card>
          </div>

          <Tabs defaultValue="predicciones" className="space-y-6">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="predicciones">Predicciones</TabsTrigger>
              <TabsTrigger value="info">Info del Torneo</TabsTrigger>
            </TabsList>

            <TabsContent value="predicciones" className="space-y-6">
              {/* Existing predictions content */}
              <div className="mb-4">
                <h3 className="text-lg font-semibold text-gray-900 mb-2">{selectedTournament.name}</h3>
                <p className="text-sm text-gray-600">{selectedTournament.league_name}</p>
              </div>

              <Card>
                <CardContent className="pt-6">
                  <div className="grid grid-cols-3 gap-4 text-center">
                    <div>
                      <div className="text-2xl font-bold text-green-600">{selectedTournament.total_predictions}</div>
                      <div className="text-sm text-gray-600">Total Predicciones</div>
                    </div>
                    <div>
                      <div className="text-2xl font-bold text-blue-600">
                        {getPredictionsByRound().reduce((acc, round) => acc + (round.correctPredictions || 0), 0)}
                      </div>
                      <div className="text-sm text-gray-600">Correctas</div>
                    </div>
                    <div>
                      <div className="text-2xl font-bold text-purple-600">
                        {getPredictionsByRound().reduce((acc, round) => acc + (round.exactPredictions || 0), 0)}
                      </div>
                      <div className="text-sm text-gray-600">Exactas</div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <div className="space-y-4">
                {getPredictionsByRound().map((round, index) => (
                  <Card key={index}>
                    <Collapsible open={openRounds[round.round] || false} onOpenChange={() => toggleRound(round.round)}>
                      <CollapsibleTrigger asChild>
                        <CardHeader className="cursor-pointer hover:bg-gray-50">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <Clock className="h-5 w-5" />
                              <CardTitle>{round.round}</CardTitle>
                              {openRounds[round.round] ? (
                                <ChevronUp className="h-4 w-4" />
                              ) : (
                                <ChevronDown className="h-4 w-4" />
                              )}
                            </div>
                            <div className="flex items-center gap-2">
                              {round.status === "pending" ? (
                                <Badge variant="outline" className="text-orange-600 border-orange-600">
                                  Cierra en {round.closesIn}
                                </Badge>
                              ) : (
                                <>
                                  <Badge variant="outline" className="text-green-600 border-green-600">
                                    +{round.points} pts
                                  </Badge>
                                  <Badge variant="outline" className="text-purple-600 border-purple-600">
                                    #{round.ranking}
                                  </Badge>
                                  <Badge variant="outline" className="text-blue-600 border-blue-600">
                                    {round.prize}
                                  </Badge>
                                </>
                              )}
                            </div>
                          </div>
                          {round.status === "completed" && (
                            <div className="text-sm text-gray-600 mt-2">
                              {round.correctPredictions}/{round.totalPredictions} correctas • {round.exactPredictions}{" "}
                              exactas
                            </div>
                          )}
                        </CardHeader>
                      </CollapsibleTrigger>
                      <CollapsibleContent>
                        <CardContent>
                          <div className="space-y-3">
                            {round.matches.map((match, matchIndex) => (
                              <div key={matchIndex} className="flex items-center justify-between p-3 border rounded-lg">
                                <div>
                                  <div className="font-medium">{match.match}</div>
                                  <div className="text-sm text-green-600">Tu predicción: {match.prediction}</div>
                                  {match.result && (
                                    <div className="text-sm text-gray-600">Resultado: {match.result}</div>
                                  )}
                                </div>
                                {match.points !== undefined && (
                                  <Badge variant="outline" className="text-green-600 border-green-600">
                                    +{match.points} pts
                                  </Badge>
                                )}
                              </div>
                            ))}
                          </div>
                        </CardContent>
                      </CollapsibleContent>
                    </Collapsible>
                  </Card>
                ))}
                {selectedTournament.total_predictions === 0 && (
                  <div className="text-center py-8 text-gray-500">
                    <p>No tienes predicciones en este torneo aún</p>
                    <p className="text-sm">¡Compra tickets para empezar a participar!</p>
                  </div>
                )}
              </div>
            </TabsContent>

            <TabsContent value="info" className="space-y-6">
              <div className="mb-4">
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Información del Torneo</h3>
                <p className="text-sm text-gray-600">
                  {selectedTournament.name} - {selectedTournament.league_name}
                </p>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Users className="h-5 w-5" />
                      Equipos Participantes
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {getTournamentInfo().teams.map((team, index) => (
                        <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                          <div className="flex items-center gap-3">
                            <span className="text-2xl">{team.logo}</span>
                            <span className="font-medium">{team.name}</span>
                          </div>
                          <div className="text-sm text-gray-600">
                            {team.wins}G {team.draws > 0 ? `${team.draws}E ` : ""}
                            {team.losses}P
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Calendar className="h-5 w-5" />
                      Próximas Fechas
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {getTournamentInfo().upcomingRounds.map((round, index) => (
                        <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                          <div>
                            <div className="font-medium">{round.round}</div>
                            <div className="text-sm text-gray-600">{round.matches} partidos</div>
                          </div>
                          <div className="text-sm text-gray-600">{round.date}</div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Trophy className="h-5 w-5" />
                    Estadísticas del Torneo
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                    <div>
                      <div className="text-2xl font-bold text-blue-600">{selectedTournament.total_participants}</div>
                      <div className="text-sm text-gray-600">Participantes</div>
                    </div>
                    <div>
                      <div className="text-2xl font-bold text-green-600">${selectedTournament.prediction_cost}</div>
                      <div className="text-sm text-gray-600">Costo por Fecha</div>
                    </div>
                    <div>
                      <div className="text-2xl font-bold text-purple-600">15</div>
                      <div className="text-sm text-gray-600">Fechas Totales</div>
                    </div>
                    <div>
                      <div className="text-2xl font-bold text-orange-600">
                        ${Math.round(selectedTournament.prediction_cost * selectedTournament.total_participants * 0.8)}
                      </div>
                      <div className="text-sm text-gray-600">Premio por Fecha</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </ProtectedRoute>
  )
}
