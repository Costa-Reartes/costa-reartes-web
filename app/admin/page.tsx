"use client"

import { ProtectedRoute } from "@/components/auth/protected-route"
import { AuthenticatedHeader } from "@/components/auth/authenticated-header"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Plus, Settings, Users, DollarSign, Target, Edit, Eye, BarChart3, Trophy } from "lucide-react"

export default function AdminDashboard() {
  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-gray-50">
        <AuthenticatedHeader title="ProdeApp Admin" showTickets={false} showBalance={false} />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Welcome Section */}
          <div className="mb-8 flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">Panel de Administración</h1>
              <p className="text-gray-600">Gestiona tus torneos y supervisa la actividad</p>
            </div>
            <div className="flex items-center space-x-4">
              <Badge variant="secondary">Administrador</Badge>
              <Button variant="outline" size="sm">
                <Settings className="h-4 w-4 mr-2" />
                Configuración
              </Button>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid md:grid-cols-4 gap-6 mb-8">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Torneos Activos</CardTitle>
                <Trophy className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">3</div>
                <p className="text-xs text-muted-foreground">2 temporadas en curso</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Participantes Totales</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">487</div>
                <p className="text-xs text-muted-foreground">+23 esta semana</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Recaudación Mensual</CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">$45,230</div>
                <p className="text-xs text-muted-foreground">+12% vs mes anterior</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Predicciones Pendientes</CardTitle>
                <Target className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">156</div>
                <p className="text-xs text-muted-foreground">para próxima fecha</p>
              </CardContent>
            </Card>
          </div>

          <Tabs defaultValue="torneos" className="space-y-6">
            <TabsList className="grid w-full grid-cols-5">
              <TabsTrigger value="torneos">Torneos</TabsTrigger>
              <TabsTrigger value="fechas">Fechas</TabsTrigger>
              <TabsTrigger value="resultados">Resultados</TabsTrigger>
              <TabsTrigger value="usuarios">Usuarios</TabsTrigger>
              <TabsTrigger value="reportes">Reportes</TabsTrigger>
            </TabsList>

            <TabsContent value="torneos" className="space-y-6">
              <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold">Mis Torneos</h2>
                <Dialog>
                  <DialogTrigger asChild>
                    <Button>
                      <Plus className="h-4 w-4 mr-2" />
                      Nuevo Torneo
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-[425px]">
                    <DialogHeader>
                      <DialogTitle>Crear Nuevo Torneo</DialogTitle>
                      <DialogDescription>Configura los detalles básicos del torneo</DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                      <div className="grid gap-2">
                        <Label htmlFor="name">Nombre del Torneo</Label>
                        <Input id="name" placeholder="Ej: Fútbol Primera División" />
                      </div>
                      <div className="grid gap-2">
                        <Label htmlFor="league">Liga</Label>
                        <Input id="league" placeholder="Ej: Liga Deportiva del Sur" />
                      </div>
                      <div className="grid gap-2">
                        <Label htmlFor="price">Precio por Predicción</Label>
                        <Input id="price" type="number" placeholder="50" />
                      </div>
                    </div>
                    <Button className="w-full">Crear Torneo</Button>
                  </DialogContent>
                </Dialog>
              </div>

              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[
                  {
                    name: "Fútbol Primera División",
                    league: "Liga Deportiva del Sur",
                    participants: 156,
                    revenue: "$25,400",
                    status: "active",
                    season: "2024",
                  },
                  {
                    name: "Básquet Liga A",
                    league: "Liga Metropolitana",
                    participants: 203,
                    revenue: "$35,600",
                    status: "active",
                    season: "2024",
                  },
                  {
                    name: "Vóley Femenino",
                    league: "Liga Regional Norte",
                    participants: 89,
                    revenue: "$12,800",
                    status: "paused",
                    season: "2024",
                  },
                ].map((tournament, index) => (
                  <Card key={index}>
                    <CardHeader>
                      <div className="flex justify-between items-start">
                        <div>
                          <CardTitle className="text-lg">{tournament.name}</CardTitle>
                          <CardDescription>{tournament.league}</CardDescription>
                        </div>
                        <Badge variant={tournament.status === "active" ? "default" : "secondary"}>
                          {tournament.status === "active" ? "Activo" : "Pausado"}
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2 mb-4">
                        <div className="flex justify-between">
                          <span className="text-sm text-gray-600">Participantes:</span>
                          <span className="font-medium">{tournament.participants}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-sm text-gray-600">Recaudación:</span>
                          <span className="font-medium text-green-600">{tournament.revenue}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-sm text-gray-600">Temporada:</span>
                          <span className="font-medium">{tournament.season}</span>
                        </div>
                      </div>
                      <div className="flex gap-2">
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

            <TabsContent value="fechas" className="space-y-6">
              <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold">Gestión de Fechas</h2>
                <Dialog>
                  <DialogTrigger asChild>
                    <Button>
                      <Plus className="h-4 w-4 mr-2" />
                      Nueva Fecha
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-[600px]">
                    <DialogHeader>
                      <DialogTitle>Crear Nueva Fecha</DialogTitle>
                      <DialogDescription>Agrega partidos para la próxima fecha del torneo</DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                      <div className="grid gap-2">
                        <Label htmlFor="tournament">Torneo</Label>
                        <Input id="tournament" placeholder="Seleccionar torneo..." />
                      </div>
                      <div className="grid gap-2">
                        <Label htmlFor="round">Número de Fecha</Label>
                        <Input id="round" type="number" placeholder="16" />
                      </div>
                      <div className="space-y-4">
                        <Label>Partidos</Label>
                        {[1, 2, 3].map((match) => (
                          <div key={match} className="grid grid-cols-5 gap-2 items-center">
                            <Input placeholder="Equipo Local" />
                            <span className="text-center">vs</span>
                            <Input placeholder="Equipo Visitante" />
                            <Input type="datetime-local" />
                            <Button variant="outline" size="sm">
                              <Plus className="h-4 w-4" />
                            </Button>
                          </div>
                        ))}
                      </div>
                    </div>
                    <Button className="w-full">Crear Fecha</Button>
                  </DialogContent>
                </Dialog>
              </div>

              <Card>
                <CardHeader>
                  <CardTitle>Fechas Programadas</CardTitle>
                  <CardDescription>Próximas fechas de tus torneos</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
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
                      <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                        <div>
                          <div className="font-medium">{round.tournament}</div>
                          <div className="text-sm text-gray-600">
                            Fecha {round.round} • {round.matches} partidos • {round.date}
                          </div>
                        </div>
                        <div className="flex items-center space-x-4">
                          <div className="text-right">
                            <div className="text-sm font-medium">{round.predictions} predicciones</div>
                            <Badge
                              variant={
                                round.status === "abierta"
                                  ? "default"
                                  : round.status === "cerrada"
                                    ? "secondary"
                                    : "outline"
                              }
                            >
                              {round.status === "abierta"
                                ? "Abierta"
                                : round.status === "cerrada"
                                  ? "Cerrada"
                                  : "Programada"}
                            </Badge>
                          </div>
                          <div className="flex gap-2">
                            <Button variant="outline" size="sm">
                              <Edit className="h-4 w-4 mr-1" />
                              Editar
                            </Button>
                            {round.status === "abierta" && (
                              <Button variant="outline" size="sm">
                                Cerrar
                              </Button>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="resultados" className="space-y-6">
              <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold">Cargar Resultados</h2>
              </div>

              <Card>
                <CardHeader>
                  <CardTitle>Fechas Pendientes de Resultados</CardTitle>
                  <CardDescription>Carga los resultados de los partidos finalizados</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-6">
                    {[
                      {
                        tournament: "Fútbol Primera División",
                        round: 15,
                        matches: [
                          { home: "River Plate", away: "Boca Juniors", homeScore: "", awayScore: "", completed: false },
                          {
                            home: "Racing Club",
                            away: "Independiente",
                            homeScore: "2",
                            awayScore: "0",
                            completed: true,
                          },
                          { home: "San Lorenzo", away: "Huracán", homeScore: "", awayScore: "", completed: false },
                        ],
                      },
                    ].map((round, index) => (
                      <div key={index} className="border rounded-lg p-4">
                        <div className="flex justify-between items-center mb-4">
                          <h3 className="text-lg font-medium">
                            {round.tournament} - Fecha {round.round}
                          </h3>
                          <Button size="sm">Calcular Puntajes</Button>
                        </div>
                        <div className="space-y-4">
                          {round.matches.map((match, matchIndex) => (
                            <div key={matchIndex} className="grid grid-cols-7 gap-4 items-center">
                              <div className="col-span-2 text-right">{match.home}</div>
                              <Input
                                type="number"
                                min="0"
                                max="10"
                                value={match.homeScore}
                                placeholder="0"
                                className="text-center"
                              />
                              <div className="text-center">-</div>
                              <Input
                                type="number"
                                min="0"
                                max="10"
                                value={match.awayScore}
                                placeholder="0"
                                className="text-center"
                              />
                              <div className="col-span-2">{match.away}</div>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="usuarios" className="space-y-6">
              <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold">Gestión de Usuarios</h2>
              </div>

              <Card>
                <CardHeader>
                  <CardTitle>Usuarios Activos</CardTitle>
                  <CardDescription>Participantes en tus torneos</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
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
                      <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                        <div>
                          <div className="font-medium">{user.name}</div>
                          <div className="text-sm text-gray-600">{user.email}</div>
                        </div>
                        <div className="flex items-center space-x-8 text-sm">
                          <div className="text-center">
                            <div className="font-medium">{user.tournaments}</div>
                            <div className="text-gray-600">Torneos</div>
                          </div>
                          <div className="text-center">
                            <div className="font-medium">{user.predictions}</div>
                            <div className="text-gray-600">Predicciones</div>
                          </div>
                          <div className="text-center">
                            <div className="font-medium text-green-600">{user.earnings}</div>
                            <div className="text-gray-600">Ganancias</div>
                          </div>
                          <Button variant="outline" size="sm">
                            <Eye className="h-4 w-4 mr-1" />
                            Ver Detalle
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="reportes" className="space-y-6">
              <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold">Reportes y Estadísticas</h2>
                <Button variant="outline">
                  <BarChart3 className="h-4 w-4 mr-2" />
                  Exportar Datos
                </Button>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Resumen Financiero</CardTitle>
                    <CardDescription>Últimos 30 días</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex justify-between">
                      <span>Total recaudado:</span>
                      <span className="font-medium">$45,230</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Premios entregados:</span>
                      <span className="font-medium">$36,184</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Comisión plataforma (20%):</span>
                      <span className="font-medium">$9,046</span>
                    </div>
                    <div className="border-t pt-2">
                      <div className="flex justify-between font-bold">
                        <span>Balance neto:</span>
                        <span className="text-green-600">+$9,046</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Métricas de Participación</CardTitle>
                    <CardDescription>Actividad de usuarios</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex justify-between">
                      <span>Usuarios activos:</span>
                      <span className="font-medium">487</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Predicciones promedio por usuario:</span>
                      <span className="font-medium">12.3</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Tasa de retención:</span>
                      <span className="font-medium">78%</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Precisión promedio:</span>
                      <span className="font-medium">64%</span>
                    </div>
                  </CardContent>
                </Card>
              </div>

              <Card>
                <CardHeader>
                  <CardTitle>Transparencia de Premios</CardTitle>
                  <CardDescription>Distribución pública de ganancias por fecha</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {[
                      {
                        tournament: "Fútbol Primera División",
                        round: 14,
                        collected: "$7,800",
                        distributed: "$6,240",
                        winners: 12,
                        date: "2024-01-15",
                      },
                      {
                        tournament: "Básquet Liga A",
                        round: 11,
                        collected: "$10,150",
                        distributed: "$8,120",
                        winners: 8,
                        date: "2024-01-14",
                      },
                    ].map((report, index) => (
                      <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                        <div>
                          <div className="font-medium">
                            {report.tournament} - Fecha {report.round}
                          </div>
                          <div className="text-sm text-gray-600">{report.date}</div>
                        </div>
                        <div className="flex items-center space-x-6 text-sm">
                          <div className="text-center">
                            <div className="font-medium">{report.collected}</div>
                            <div className="text-gray-600">Recaudado</div>
                          </div>
                          <div className="text-center">
                            <div className="font-medium text-green-600">{report.distributed}</div>
                            <div className="text-gray-600">Distribuido</div>
                          </div>
                          <div className="text-center">
                            <div className="font-medium">{report.winners}</div>
                            <div className="text-gray-600">Ganadores</div>
                          </div>
                          <Button variant="outline" size="sm">
                            Ver Detalle
                          </Button>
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
