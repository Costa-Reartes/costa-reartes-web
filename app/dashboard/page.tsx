"use client"

import { ProtectedRoute } from "@/components/auth/protected-route"
import { AuthenticatedHeader } from "@/components/auth/authenticated-header"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Progress } from "@/components/ui/progress"
import { DollarSign, TrendingUp, Clock, Award, Ticket } from "lucide-react"
import { BuyTicketsModal } from "@/components/tickets/buy-tickets-modal"
import Link from "next/link"

const mockTournaments = [
  {
    id: "1",
    name: "Fútbol Masculino Primera División",
    prediction_cost: 50,
    league_name: "Liga Deportiva del Sur",
  },
  {
    id: "2",
    name: "Básquet Masculino Liga A",
    prediction_cost: 75,
    league_name: "Liga Metropolitana",
  },
]

export default function Dashboard() {
  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-gray-50">
        <AuthenticatedHeader />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Welcome Section */}
          <div className="mb-8">
            <div className="flex justify-between items-center">
              <div>
                <h1 className="text-3xl font-bold text-gray-900 mb-2">¡Bienvenido, Juan!</h1>
                <p className="text-gray-600">Aquí tienes un resumen de tu actividad reciente</p>
              </div>
              <BuyTicketsModal tournaments={mockTournaments}>
                <Button className="flex items-center space-x-2">
                  <Ticket className="h-4 w-4" />
                  <span>Comprar Tickets</span>
                </Button>
              </BuyTicketsModal>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid md:grid-cols-4 gap-6 mb-8">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Tickets Disponibles</CardTitle>
                <Ticket className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">3</div>
                <p className="text-xs text-muted-foreground">Listos para usar</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Ganancias Totales</CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">$1,250</div>
                <p className="text-xs text-muted-foreground">+$180 esta semana</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Ranking Actual</CardTitle>
                <Award className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">#7</div>
                <p className="text-xs text-muted-foreground">de 156 jugadores</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Precisión</CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">68%</div>
                <p className="text-xs text-muted-foreground">+5% este mes</p>
              </CardContent>
            </Card>
          </div>

          <Tabs defaultValue="predicciones" className="space-y-6">
            <TabsList className="grid w-full grid-cols-5">
              <TabsTrigger value="predicciones">Predicciones</TabsTrigger>
              <TabsTrigger value="tickets">Tickets</TabsTrigger>
              <TabsTrigger value="torneos">Mis Torneos</TabsTrigger>
              <TabsTrigger value="rankings">Rankings</TabsTrigger>
              <TabsTrigger value="historial">Historial</TabsTrigger>
            </TabsList>

            <TabsContent value="predicciones" className="space-y-6">
              <div className="grid lg:grid-cols-2 gap-6">
                {/* Active Predictions */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Clock className="h-5 w-5" />
                      Predicciones Pendientes
                    </CardTitle>
                    <CardDescription>Partidos que cierran pronto</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {[
                      {
                        match: "River vs Boca",
                        tournament: "Fútbol Primera División",
                        prediction: "River 2-1",
                        closes: "2 horas",
                        status: "pending",
                      },
                      {
                        match: "Racing vs Independiente",
                        tournament: "Fútbol Primera División",
                        prediction: "Empate 1-1",
                        closes: "5 horas",
                        status: "pending",
                      },
                    ].map((pred, index) => (
                      <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                        <div>
                          <div className="font-medium">{pred.match}</div>
                          <div className="text-sm text-gray-600">{pred.tournament}</div>
                          <div className="text-sm font-medium text-green-600">Tu predicción: {pred.prediction}</div>
                        </div>
                        <div className="text-right">
                          <Badge variant="outline">Cierra en {pred.closes}</Badge>
                        </div>
                      </div>
                    ))}
                  </CardContent>
                </Card>

                {/* Recent Results */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Award className="h-5 w-5" />
                      Resultados Recientes
                    </CardTitle>
                    <CardDescription>Tus últimas predicciones</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {[
                      {
                        match: "Barcelona vs Real Madrid",
                        prediction: "Barcelona 2-1",
                        result: "Barcelona 2-1",
                        points: 3,
                        prize: "$45",
                      },
                      {
                        match: "Atlético vs Valencia",
                        prediction: "Atlético 1-0",
                        result: "Atlético 2-0",
                        points: 1,
                        prize: "$15",
                      },
                    ].map((result, index) => (
                      <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                        <div>
                          <div className="font-medium">{result.match}</div>
                          <div className="text-sm text-gray-600">
                            Predicción: {result.prediction} | Resultado: {result.result}
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="font-medium text-green-600">+{result.points} pts</div>
                          <div className="text-sm text-gray-600">{result.prize}</div>
                        </div>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="tickets" className="space-y-6">
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                <Card className="border-green-200 bg-green-50">
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      <Ticket className="h-5 w-5 text-green-600" />
                      <span>Tickets Disponibles</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold text-green-600 mb-2">3</div>
                    <p className="text-sm text-gray-600 mb-4">Listos para usar en predicciones</p>
                    <Link href="/tickets">
                      <Button variant="outline" className="w-full bg-transparent">
                        Ver Todos los Tickets
                      </Button>
                    </Link>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Tickets por Torneo</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-sm">Fútbol Primera División</span>
                      <Badge variant="secondary">2 tickets</Badge>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm">Básquet Liga A</span>
                      <Badge variant="secondary">1 ticket</Badge>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Comprar Más Tickets</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-gray-600 mb-4">Compra tickets para participar en más predicciones</p>
                    <BuyTicketsModal tournaments={mockTournaments}>
                      <Button className="w-full">Comprar Tickets</Button>
                    </BuyTicketsModal>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="torneos" className="space-y-6">
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[
                  {
                    name: "Fútbol Primera División",
                    league: "Liga Deportiva del Sur",
                    position: 7,
                    participants: 156,
                    points: 45,
                    predictions: 15,
                  },
                  {
                    name: "Básquet Liga A",
                    league: "Liga Metropolitana",
                    position: 12,
                    participants: 203,
                    points: 32,
                    predictions: 12,
                  },
                ].map((tournament, index) => (
                  <Card key={index}>
                    <CardHeader>
                      <CardTitle className="text-lg">{tournament.name}</CardTitle>
                      <CardDescription>{tournament.league}</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        <div className="flex justify-between">
                          <span className="text-sm text-gray-600">Posición:</span>
                          <span className="font-medium">
                            #{tournament.position} de {tournament.participants}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-sm text-gray-600">Puntos:</span>
                          <span className="font-medium">{tournament.points}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-sm text-gray-600">Predicciones:</span>
                          <span className="font-medium">{tournament.predictions}</span>
                        </div>
                        <Progress value={(tournament.position / tournament.participants) * 100} className="h-2" />
                      </div>
                      <Button className="w-full mt-4 bg-transparent" variant="outline">
                        Ver Detalles
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="rankings" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Top 10 - Fútbol Primera División</CardTitle>
                  <CardDescription>Liga Deportiva del Sur - Temporada 2024</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {[
                      { position: 1, name: "Carlos Mendez", points: 87, prize: "$450" },
                      { position: 2, name: "Ana Rodriguez", points: 82, prize: "$300" },
                      { position: 3, name: "Miguel Torres", points: 78, prize: "$200" },
                      { position: 4, name: "Laura Gonzalez", points: 75, prize: "$150" },
                      { position: 5, name: "Diego Silva", points: 72, prize: "$100" },
                      { position: 6, name: "Sofia Martinez", points: 68, prize: "$75" },
                      { position: 7, name: "Juan Perez (Tú)", points: 65, prize: "$50", isUser: true },
                      { position: 8, name: "Roberto Lopez", points: 62, prize: "$25" },
                      { position: 9, name: "Carmen Ruiz", points: 58, prize: "$25" },
                      { position: 10, name: "Fernando Castro", points: 55, prize: "$25" },
                    ].map((player, index) => (
                      <div
                        key={index}
                        className={`flex items-center justify-between p-3 rounded-lg ${
                          player.isUser ? "bg-green-50 border-2 border-green-200" : "border"
                        }`}
                      >
                        <div className="flex items-center space-x-3">
                          <div
                            className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                              player.position <= 3 ? "bg-yellow-100 text-yellow-800" : "bg-gray-100 text-gray-800"
                            }`}
                          >
                            {player.position}
                          </div>
                          <div>
                            <div className={`font-medium ${player.isUser ? "text-green-800" : ""}`}>{player.name}</div>
                            <div className="text-sm text-gray-600">{player.points} puntos</div>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="font-medium text-green-600">{player.prize}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="historial" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Historial de Ganancias</CardTitle>
                  <CardDescription>Últimos 30 días</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {[
                      { date: "2024-01-15", tournament: "Fútbol Primera División", amount: "$45", type: "win" },
                      { date: "2024-01-14", tournament: "Básquet Liga A", amount: "$15", type: "win" },
                      { date: "2024-01-13", tournament: "Fútbol Primera División", amount: "$30", type: "win" },
                      { date: "2024-01-12", tournament: "Vóley Femenino", amount: "$0", type: "loss" },
                      { date: "2024-01-11", tournament: "Fútbol Primera División", amount: "$60", type: "win" },
                    ].map((transaction, index) => (
                      <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                        <div>
                          <div className="font-medium">{transaction.tournament}</div>
                          <div className="text-sm text-gray-600">{transaction.date}</div>
                        </div>
                        <div
                          className={`font-medium ${transaction.type === "win" ? "text-green-600" : "text-gray-400"}`}
                        >
                          {transaction.amount}
                        </div>
                      </div>
                    ))}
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
