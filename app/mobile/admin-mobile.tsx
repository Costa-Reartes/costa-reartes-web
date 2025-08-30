"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Plus, Trophy, Users, DollarSign, Target, Edit, Eye, Settings, BarChart3, CheckCircle } from "lucide-react"

export default function MobileAdminDashboard() {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Mobile Header */}
      <header className="bg-white shadow-sm border-b sticky top-0 z-50">
        <div className="px-4 py-3">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-lg font-semibold text-gray-900">Admin Panel</h1>
              <p className="text-xs text-gray-600">Liga Deportiva del Sur</p>
            </div>
            <div className="flex items-center space-x-2">
              <Badge variant="secondary" className="text-xs">
                Admin
              </Badge>
              <Button variant="ghost" size="sm" className="p-2">
                <Settings className="h-5 w-5" />
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Quick Stats */}
      <div className="px-4 py-4">
        <div className="grid grid-cols-2 gap-3 mb-6">
          <Card className="bg-gradient-to-r from-green-500 to-green-600 text-white">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-2xl font-bold">3</div>
                  <div className="text-sm opacity-90">Torneos Activos</div>
                </div>
                <Trophy className="h-8 w-8 opacity-80" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-r from-blue-500 to-blue-600 text-white">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-2xl font-bold">487</div>
                  <div className="text-sm opacity-90">Participantes</div>
                </div>
                <Users className="h-8 w-8 opacity-80" />
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-2 gap-3 mb-6">
          <Card>
            <CardContent className="p-4 text-center">
              <DollarSign className="h-6 w-6 mx-auto mb-1 text-green-600" />
              <div className="text-lg font-bold">$45,230</div>
              <div className="text-xs text-gray-600">Recaudación Mensual</div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4 text-center">
              <Target className="h-6 w-6 mx-auto mb-1 text-orange-600" />
              <div className="text-lg font-bold">156</div>
              <div className="text-xs text-gray-600">Predicciones Pendientes</div>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <div className="mb-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-3">Acciones Rápidas</h2>
          <div className="grid grid-cols-2 gap-3">
            <Button className="h-12 bg-green-600 hover:bg-green-700">
              <Plus className="h-4 w-4 mr-2" />
              Nuevo Torneo
            </Button>
            <Button variant="outline" className="h-12 bg-transparent">
              <Plus className="h-4 w-4 mr-2" />
              Nueva Fecha
            </Button>
            <Button variant="outline" className="h-12 bg-transparent">
              <CheckCircle className="h-4 w-4 mr-2" />
              Cargar Resultados
            </Button>
            <Button variant="outline" className="h-12 bg-transparent">
              <BarChart3 className="h-4 w-4 mr-2" />
              Ver Reportes
            </Button>
          </div>
        </div>

        {/* Mobile Tabs */}
        <Tabs defaultValue="torneos" className="space-y-4">
          <TabsList className="grid w-full grid-cols-4 h-12">
            <TabsTrigger value="torneos" className="text-xs">
              Torneos
            </TabsTrigger>
            <TabsTrigger value="fechas" className="text-xs">
              Fechas
            </TabsTrigger>
            <TabsTrigger value="resultados" className="text-xs">
              Resultados
            </TabsTrigger>
            <TabsTrigger value="usuarios" className="text-xs">
              Usuarios
            </TabsTrigger>
          </TabsList>

          <TabsContent value="torneos" className="space-y-4">
            <div className="space-y-3">
              {[
                {
                  name: "Fútbol Primera División",
                  league: "Liga Deportiva del Sur",
                  participants: 156,
                  revenue: "$25,400",
                  status: "active",
                },
                {
                  name: "Básquet Liga A",
                  league: "Liga Metropolitana",
                  participants: 203,
                  revenue: "$35,600",
                  status: "active",
                },
                {
                  name: "Vóley Femenino",
                  league: "Liga Regional Norte",
                  participants: 89,
                  revenue: "$12,800",
                  status: "paused",
                },
              ].map((tournament, index) => (
                <Card key={index}>
                  <CardContent className="p-4">
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <h3 className="font-medium text-gray-900">{tournament.name}</h3>
                        <p className="text-sm text-gray-600">{tournament.league}</p>
                      </div>
                      <Badge
                        variant={tournament.status === "active" ? "default" : "secondary"}
                        className={tournament.status === "active" ? "bg-green-100 text-green-800" : ""}
                      >
                        {tournament.status === "active" ? "Activo" : "Pausado"}
                      </Badge>
                    </div>

                    <div className="grid grid-cols-2 gap-4 mb-3 text-sm">
                      <div>
                        <div className="text-gray-600">Participantes</div>
                        <div className="font-medium">{tournament.participants}</div>
                      </div>
                      <div>
                        <div className="text-gray-600">Recaudación</div>
                        <div className="font-medium text-green-600">{tournament.revenue}</div>
                      </div>
                    </div>

                    <div className="flex space-x-2">
                      <Button variant="outline" size="sm" className="flex-1 bg-transparent">
                        <Edit className="h-4 w-4 mr-1" />
                        Editar
                      </Button>
                      <Button variant="outline" size="sm" className="flex-1 bg-transparent">
                        <Eye className="h-4 w-4 mr-1" />
                        Ver
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="fechas" className="space-y-4">
            <div className="space-y-3">
              {[
                {
                  tournament: "Fútbol Primera División",
                  round: 16,
                  matches: 3,
                  date: "2024-01-20",
                  status: "programada",
                  predictions: 0,
                },
                {
                  tournament: "Básquet Liga A",
                  round: 12,
                  matches: 4,
                  date: "2024-01-18",
                  status: "abierta",
                  predictions: 45,
                },
                {
                  tournament: "Fútbol Primera División",
                  round: 15,
                  matches: 3,
                  date: "2024-01-15",
                  status: "cerrada",
                  predictions: 156,
                },
              ].map((round, index) => (
                <Card key={index}>
                  <CardContent className="p-4">
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <h3 className="font-medium text-gray-900">{round.tournament}</h3>
                        <p className="text-sm text-gray-600">
                          Fecha {round.round} • {round.matches} partidos
                        </p>
                        <p className="text-xs text-gray-500">{round.date}</p>
                      </div>
                      <Badge
                        variant={
                          round.status === "abierta" ? "default" : round.status === "cerrada" ? "secondary" : "outline"
                        }
                        className={round.status === "abierta" ? "bg-green-100 text-green-800" : ""}
                      >
                        {round.status === "abierta" ? "Abierta" : round.status === "cerrada" ? "Cerrada" : "Programada"}
                      </Badge>
                    </div>

                    <div className="flex justify-between items-center mb-3">
                      <div className="text-sm">
                        <span className="text-gray-600">Predicciones: </span>
                        <span className="font-medium">{round.predictions}</span>
                      </div>
                    </div>

                    <div className="flex space-x-2">
                      <Button variant="outline" size="sm" className="flex-1 bg-transparent">
                        <Edit className="h-4 w-4 mr-1" />
                        Editar
                      </Button>
                      {round.status === "abierta" && (
                        <Button size="sm" className="flex-1">
                          Cerrar
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="resultados" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Cargar Resultados</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <h4 className="font-medium">Fútbol Primera División - Fecha 15</h4>
                  {[
                    { home: "River Plate", away: "Boca Juniors", completed: false },
                    { home: "Racing Club", away: "Independiente", completed: true },
                    { home: "San Lorenzo", away: "Huracán", completed: false },
                  ].map((match, index) => (
                    <div key={index} className="border rounded-lg p-3">
                      <div className="text-sm font-medium mb-2">
                        {match.home} vs {match.away}
                      </div>
                      <div className="flex items-center space-x-2">
                        <Input type="number" min="0" max="10" placeholder="0" className="text-center flex-1" />
                        <span className="text-gray-400">-</span>
                        <Input type="number" min="0" max="10" placeholder="0" className="text-center flex-1" />
                        {match.completed && <CheckCircle className="h-5 w-5 text-green-500" />}
                      </div>
                    </div>
                  ))}
                </div>
                <Button className="w-full">Calcular Puntajes</Button>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="usuarios" className="space-y-4">
            <div className="space-y-3">
              {[
                {
                  name: "Carlos Mendez",
                  email: "carlos@email.com",
                  tournaments: 2,
                  predictions: 45,
                  earnings: "$450",
                },
                {
                  name: "Ana Rodriguez",
                  email: "ana@email.com",
                  tournaments: 1,
                  predictions: 28,
                  earnings: "$320",
                },
                {
                  name: "Miguel Torres",
                  email: "miguel@email.com",
                  tournaments: 3,
                  predictions: 67,
                  earnings: "$780",
                },
                {
                  name: "Laura Gonzalez",
                  email: "laura@email.com",
                  tournaments: 1,
                  predictions: 32,
                  earnings: "$280",
                },
              ].map((user, index) => (
                <Card key={index}>
                  <CardContent className="p-4">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <h3 className="font-medium text-gray-900">{user.name}</h3>
                        <p className="text-sm text-gray-600">{user.email}</p>
                      </div>
                      <Button variant="outline" size="sm" className="bg-transparent">
                        <Eye className="h-4 w-4 mr-1" />
                        Ver
                      </Button>
                    </div>

                    <div className="grid grid-cols-3 gap-2 text-center text-sm">
                      <div>
                        <div className="font-medium">{user.tournaments}</div>
                        <div className="text-gray-600 text-xs">Torneos</div>
                      </div>
                      <div>
                        <div className="font-medium">{user.predictions}</div>
                        <div className="text-gray-600 text-xs">Predicciones</div>
                      </div>
                      <div>
                        <div className="font-medium text-green-600">{user.earnings}</div>
                        <div className="text-gray-600 text-xs">Ganancias</div>
                      </div>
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
