"use client"

import { ProtectedRoute } from "@/components/auth/protected-route"
import { AuthenticatedHeader } from "@/components/auth/authenticated-header"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Plus, Users, DollarSign, Target, Edit, Eye, BarChart3, Clock, Upload, Save, Loader2 } from "lucide-react"
import { useState, useEffect } from "react"
import Link from "next/link"

const mockAPIs = {
  stats: {
    "torneo-1": {
      totalParticipants: 156,
      weeklyGrowth: 8,
      monthlyRevenue: 25400,
      revenueGrowth: 15,
      predictionCost: 50,
      nextCloseTime: "2d 14h",
      nextCloseRound: "Fecha 16",
    },
    "torneo-2": {
      totalParticipants: 89,
      weeklyGrowth: 5,
      monthlyRevenue: 18200,
      revenueGrowth: 12,
      predictionCost: 75,
      nextCloseTime: "1d 8h",
      nextCloseRound: "Fecha 12",
    },
    "torneo-3": {
      totalParticipants: 67,
      weeklyGrowth: 3,
      monthlyRevenue: 12800,
      revenueGrowth: 8,
      predictionCost: 40,
      nextCloseTime: "3d 2h",
      nextCloseRound: "Fecha 9",
    },
  },
  rounds: {
    "torneo-1": [
      {
        id: 15,
        name: "Fecha 15",
        status: "open",
        matches: 3,
        closeDate: "20/01/2024 18:00",
        predictions: 45,
        revenue: 2250,
      },
      {
        id: 16,
        name: "Fecha 16",
        status: "scheduled",
        matches: 3,
        startDate: "25/01/2024 20:00",
        predictions: 0,
      },
      {
        id: 14,
        name: "Fecha 14",
        status: "closed",
        matches: 3,
        endDate: "15/01/2024",
        predictions: 156,
        distributed: 6240,
        winners: 12,
      },
    ],
    "torneo-2": [
      {
        id: 12,
        name: "Fecha 12",
        status: "open",
        matches: 4,
        closeDate: "22/01/2024 19:00",
        predictions: 32,
        revenue: 2400,
      },
    ],
    "torneo-3": [
      {
        id: 9,
        name: "Fecha 9",
        status: "scheduled",
        matches: 3,
        startDate: "28/01/2024 18:00",
        predictions: 0,
      },
    ],
  },
  teams: {
    "torneo-1": [
      {
        pos: 1,
        name: "River Plate",
        logo: "/placeholder.svg?height=24&width=24",
        pj: 14,
        g: 10,
        e: 3,
        p: 1,
        gf: 28,
        gc: 8,
        dg: 20,
        pts: 33,
      },
      {
        pos: 2,
        name: "Boca Juniors",
        logo: "/placeholder.svg?height=24&width=24",
        pj: 14,
        g: 9,
        e: 4,
        p: 1,
        gf: 25,
        gc: 10,
        dg: 15,
        pts: 31,
      },
      {
        pos: 3,
        name: "Racing Club",
        logo: "/placeholder.svg?height=24&width=24",
        pj: 14,
        g: 8,
        e: 5,
        p: 1,
        gf: 22,
        gc: 12,
        dg: 10,
        pts: 29,
      },
      {
        pos: 4,
        name: "Independiente",
        logo: "/placeholder.svg?height=24&width=24",
        pj: 14,
        g: 7,
        e: 4,
        p: 3,
        gf: 20,
        gc: 15,
        dg: 5,
        pts: 25,
      },
    ],
    "torneo-2": [
      {
        pos: 1,
        name: "San Lorenzo",
        logo: "/placeholder.svg?height=24&width=24",
        pj: 11,
        g: 8,
        e: 2,
        p: 1,
        gf: 85,
        gc: 72,
        dg: 13,
        pts: 26,
      },
      {
        pos: 2,
        name: "Boca Juniors",
        logo: "/placeholder.svg?height=24&width=24",
        pj: 11,
        g: 7,
        e: 3,
        p: 1,
        gf: 82,
        gc: 75,
        dg: 7,
        pts: 24,
      },
    ],
    "torneo-3": [
      {
        pos: 1,
        name: "Gimnasia",
        logo: "/placeholder.svg?height=24&width=24",
        pj: 8,
        g: 6,
        e: 1,
        p: 1,
        gf: 18,
        gc: 8,
        dg: 10,
        pts: 19,
      },
      {
        pos: 2,
        name: "Estudiantes",
        logo: "/placeholder.svg?height=24&width=24",
        pj: 8,
        g: 5,
        e: 2,
        p: 1,
        gf: 15,
        gc: 9,
        dg: 6,
        pts: 17,
      },
    ],
  },
  users: {
    "torneo-1": [
      { name: "Carlos Mendez", email: "carlos@email.com", predictions: 67, won: 42, accuracy: "63%" },
      { name: "Ana Rodriguez", email: "ana@email.com", predictions: 54, won: 38, accuracy: "70%" },
      { name: "Miguel Torres", email: "miguel@email.com", predictions: 48, won: 28, accuracy: "58%" },
      { name: "Laura Gonzalez", email: "laura@email.com", predictions: 45, won: 31, accuracy: "69%" },
      { name: "Roberto Silva", email: "roberto@email.com", predictions: 42, won: 25, accuracy: "60%" },
    ],
    "torneo-2": [
      { name: "Pedro Martinez", email: "pedro@email.com", predictions: 45, won: 28, accuracy: "62%" },
      { name: "Sofia Lopez", email: "sofia@email.com", predictions: 38, won: 25, accuracy: "66%" },
    ],
    "torneo-3": [
      { name: "Maria Garcia", email: "maria@email.com", predictions: 28, won: 18, accuracy: "64%" },
      { name: "Juan Perez", email: "juan@email.com", predictions: 25, won: 15, accuracy: "60%" },
    ],
  },
  reports: {
    "torneo-1": [
      {
        tournament: "Fútbol Primera División",
        round: 14,
        collected: "$7,800",
        distributed: "$6,240",
        winners: 12,
        date: "2024-01-15",
      },
    ],
    "torneo-2": [
      {
        tournament: "Básquet Liga A",
        round: 11,
        collected: "$10,150",
        distributed: "$8,120",
        winners: 8,
        date: "2024-01-14",
      },
    ],
    "torneo-3": [
      {
        tournament: "Vóley Femenino",
        round: 8,
        collected: "$5,200",
        distributed: "$4,160",
        winners: 6,
        date: "2024-01-13",
      },
    ],
  },
}

export default function AdminDashboard() {
  const [selectedTournament, setSelectedTournament] = useState("torneo-1")
  const [isResultsModalOpen, setIsResultsModalOpen] = useState(false)
  const [isEditTeamModalOpen, setIsEditTeamModalOpen] = useState(false)

  const [isLoadingStats, setIsLoadingStats] = useState(false)
  const [isLoadingRounds, setIsLoadingRounds] = useState(false)
  const [isLoadingTeams, setIsLoadingTeams] = useState(false)
  const [isLoadingUsers, setIsLoadingUsers] = useState(false)
  const [isLoadingReports, setIsLoadingReports] = useState(false)

  const [statsData, setStatsData] = useState(mockAPIs.stats["torneo-1"])
  const [roundsData, setRoundsData] = useState(mockAPIs.rounds["torneo-1"])
  const [teamsData, setTeamsData] = useState(mockAPIs.teams["torneo-1"])
  const [usersData, setUsersData] = useState(mockAPIs.users["torneo-1"])
  const [reportsData, setReportsData] = useState(mockAPIs.reports["torneo-1"])

  const [activeTab, setActiveTab] = useState("fechas")

  const adminTournaments = [
    { id: "torneo-1", name: "Fútbol Primera División", league: "Liga Deportiva del Sur" },
    { id: "torneo-2", name: "Básquet Liga A", league: "Liga Metropolitana" },
    { id: "torneo-3", name: "Vóley Femenino", league: "Liga Regional Norte" },
  ]

  const selectedTournamentInfo = adminTournaments.find((t) => t.id === selectedTournament)

  const fetchStats = async (tournamentId: string) => {
    setIsLoadingStats(true)
    await new Promise((resolve) => setTimeout(resolve, 800))
    setStatsData(mockAPIs.stats[tournamentId as keyof typeof mockAPIs.stats])
    setIsLoadingStats(false)
  }

  const fetchRounds = async (tournamentId: string) => {
    if (roundsData && roundsData.length > 0) return // Ya tiene data
    setIsLoadingRounds(true)
    await new Promise((resolve) => setTimeout(resolve, 1000))
    setRoundsData(mockAPIs.rounds[tournamentId as keyof typeof mockAPIs.rounds])
    setIsLoadingRounds(false)
  }

  const fetchTeams = async (tournamentId: string) => {
    if (teamsData && teamsData.length > 0) return // Ya tiene data
    setIsLoadingTeams(true)
    await new Promise((resolve) => setTimeout(resolve, 1200))
    setTeamsData(mockAPIs.teams[tournamentId as keyof typeof mockAPIs.teams])
    setIsLoadingTeams(false)
  }

  const fetchUsers = async (tournamentId: string) => {
    if (usersData && usersData.length > 0) return // Ya tiene data
    setIsLoadingUsers(true)
    await new Promise((resolve) => setTimeout(resolve, 900))
    setUsersData(mockAPIs.users[tournamentId as keyof typeof mockAPIs.users])
    setIsLoadingUsers(false)
  }

  const fetchReports = async (tournamentId: string) => {
    if (reportsData && reportsData.length > 0) return // Ya tiene data
    setIsLoadingReports(true)
    await new Promise((resolve) => setTimeout(resolve, 700))
    setReportsData(mockAPIs.reports[tournamentId as keyof typeof mockAPIs.reports])
    setIsLoadingReports(false)
  }

  useEffect(() => {
    if (selectedTournament) {
      setActiveTab("fechas");
      fetchStats(selectedTournament)
      // Reset data de otros tabs para forzar nuevo fetch
      setRoundsData([])
      setTeamsData([])
      setUsersData([])
      setReportsData([])
    }
  }, [selectedTournament])

  useEffect(() => {
    if (!selectedTournament) return

    switch (activeTab) {
      case "fechas":
        fetchRounds(selectedTournament)
        break
      case "equipos":
        fetchTeams(selectedTournament)
        break
      case "usuarios":
        fetchUsers(selectedTournament)
        break
      case "reportes":
        fetchReports(selectedTournament)
        break
    }
  }, [activeTab, selectedTournament])

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-gray-50">
        <AuthenticatedHeader />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Welcome Section */}
          <div className="mb-8 flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">Panel de Administración</h1>
              <p className="text-gray-600">Gestiona tus torneos y supervisa la actividad</p>
            </div>
            <div className="flex items-center space-x-4">
              <Badge variant="secondary">Administrador</Badge>
            </div>
          </div>

          <div className="mb-8">
            <div className="flex items-center gap-4">
              <div className="flex-1 max-w-md">
                <Label htmlFor="tournament-select" className="text-sm font-medium text-gray-700 mb-2 block">
                  Seleccionar Torneo
                </Label>
                <Select value={selectedTournament} onValueChange={setSelectedTournament}>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecciona un torneo" />
                  </SelectTrigger>
                  <SelectContent>
                    {adminTournaments.map((tournament) => (
                      <SelectItem key={tournament.id} value={tournament.id}>
                        <div>
                          <div className="font-medium">{tournament.name}</div>
                          <div className="text-sm text-gray-500">{tournament.league}</div>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {isLoadingStats && (
              <div className="mt-4 flex items-center gap-2 text-sm text-gray-600">
                <Loader2 className="h-4 w-4 animate-spin" />
                Cargando estadísticas del torneo...
              </div>
            )}
          </div>

          {!isLoadingStats && (
            <>
              <div className="grid md:grid-cols-4 gap-6 mb-8">
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Participantes Totales</CardTitle>
                    <Users className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{statsData.totalParticipants}</div>
                    <p className="text-xs text-muted-foreground">+{statsData.weeklyGrowth} esta semana</p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Recaudación Mensual</CardTitle>
                    <DollarSign className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">${statsData.monthlyRevenue.toLocaleString()}</div>
                    <p className="text-xs text-muted-foreground">+{statsData.revenueGrowth}% vs mes anterior</p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Costo por Predicción</CardTitle>
                    <Target className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">${statsData.predictionCost}</div>
                    <p className="text-xs text-muted-foreground">por fecha</p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Próximo Cierre</CardTitle>
                    <Clock className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{statsData.nextCloseTime}</div>
                    <p className="text-xs text-muted-foreground">{statsData.nextCloseRound}</p>
                  </CardContent>
                </Card>
              </div>

              <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
                <TabsList className="grid w-full grid-cols-4">
                  <TabsTrigger value="fechas">Fechas</TabsTrigger>
                  <TabsTrigger value="equipos">Equipos</TabsTrigger>
                  <TabsTrigger value="usuarios">Usuarios</TabsTrigger>
                  <TabsTrigger value="reportes">Reportes</TabsTrigger>
                </TabsList>

                <TabsContent value="fechas" className="space-y-6">
                  <div className="flex justify-between items-center">
                    <h2 className="text-2xl font-bold">Gestión de Fechas - {selectedTournamentInfo?.name}</h2>
                    <Link href={`/admin/fechas/crear?tournamentId=${selectedTournament}`}>
                      <Button>
                        <Plus className="h-4 w-4 mr-2" />
                        Nueva Fecha
                      </Button>
                    </Link>
                  </div>

                  {isLoadingRounds ? (
                    <div className="flex items-center justify-center py-8">
                      <div className="flex items-center gap-2 text-gray-600">
                        <Loader2 className="h-5 w-5 animate-spin" />
                        Cargando fechas del torneo...
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {roundsData.map((round) => (
                        <Card
                          key={round.id}
                          className={
                            round.status === "open"
                              ? "border-green-200 bg-green-50"
                              : round.status === "closed"
                                ? "border-gray-200 bg-gray-50"
                                : ""
                          }
                        >
                          <CardHeader>
                            <div className="flex justify-between items-center">
                              <div>
                                <CardTitle className="text-lg">
                                  {round.name} -{" "}
                                  {round.status === "open"
                                    ? "Abierta"
                                    : round.status === "scheduled"
                                      ? "Programada"
                                      : "Cerrada"}
                                </CardTitle>
                                <CardDescription>
                                  {round.matches} partidos •{" "}
                                  {round.status === "open"
                                    ? `Cierra: ${round.closeDate}`
                                    : round.status === "scheduled"
                                      ? `Inicia: ${round.startDate}`
                                      : `Finalizada: ${round.endDate}`}
                                </CardDescription>
                              </div>
                              <div className="flex items-center gap-2">
                                <Badge
                                  variant={
                                    round.status === "open"
                                      ? "default"
                                      : round.status === "scheduled"
                                        ? "outline"
                                        : "secondary"
                                  }
                                  className={round.status === "open" ? "bg-green-600" : ""}
                                >
                                  {round.status === "open"
                                    ? "Abierta"
                                    : round.status === "scheduled"
                                      ? "Programada"
                                      : "Cerrada"}
                                </Badge>
                                {(round.status === "open" || round.status === "scheduled") && (
                                  <Link
                                    href={`/admin/fechas/crear?edit=true&roundId=${round.id}&tournamentId=${selectedTournament}`}
                                  >
                                    <Button variant="outline" size="sm">
                                      <Edit className="h-4 w-4 mr-1" />
                                      Editar
                                    </Button>
                                  </Link>
                                )}
                                {round.status === "open" && (
                                  <Dialog open={isResultsModalOpen} onOpenChange={setIsResultsModalOpen}>
                                    <DialogTrigger asChild>
                                      <Button size="sm">
                                        <Upload className="h-4 w-4 mr-1" />
                                        Cargar Resultados
                                      </Button>
                                    </DialogTrigger>
                                    <DialogContent className="sm:max-w-[600px]">
                                      <DialogHeader>
                                        <DialogTitle>Cargar Resultados - {round.name}</DialogTitle>
                                        <DialogDescription>
                                          Ingresa los resultados de todos los partidos
                                        </DialogDescription>
                                      </DialogHeader>
                                      <div className="space-y-4 py-4">
                                        {[
                                          { home: "River Plate", away: "Boca Juniors", homeScore: "", awayScore: "" },
                                          {
                                            home: "Racing Club",
                                            away: "Independiente",
                                            homeScore: "2",
                                            awayScore: "0",
                                          },
                                          { home: "San Lorenzo", away: "Huracán", homeScore: "", awayScore: "" },
                                        ].map((match, index) => (
                                          <div
                                            key={index}
                                            className="grid grid-cols-7 gap-2 items-center p-3 border rounded"
                                          >
                                            <div className="col-span-2 text-right font-medium">{match.home}</div>
                                            <Input
                                              type="number"
                                              min="0"
                                              max="10"
                                              defaultValue={match.homeScore}
                                              placeholder="0"
                                              className="text-center"
                                            />
                                            <div className="text-center">-</div>
                                            <Input
                                              type="number"
                                              min="0"
                                              max="10"
                                              defaultValue={match.awayScore}
                                              placeholder="0"
                                              className="text-center"
                                            />
                                            <div className="col-span-2 font-medium">{match.away}</div>
                                          </div>
                                        ))}
                                      </div>
                                      <div className="flex gap-2">
                                        <Button className="flex-1">
                                          <Save className="h-4 w-4 mr-2" />
                                          Guardar Resultados
                                        </Button>
                                        <Button variant="destructive" disabled>
                                          Cerrar Fecha
                                        </Button>
                                      </div>
                                    </DialogContent>
                                  </Dialog>
                                )}
                                {round.status === "closed" && (
                                  <Button variant="outline" size="sm" disabled>
                                    <Eye className="h-4 w-4 mr-1" />
                                    Ver Resultados
                                  </Button>
                                )}
                              </div>
                            </div>
                          </CardHeader>
                          <CardContent>
                            <div className="text-sm text-gray-600">
                              {round.status === "open"
                                ? `${round.predictions} predicciones realizadas • Recaudado: $${round.revenue?.toLocaleString()}`
                                : round.status === "scheduled"
                                  ? `${round.predictions} predicciones • Se abre automáticamente`
                                  : `${round.predictions} predicciones • Distribuido: $${round.distributed?.toLocaleString()} • ${round.winners} ganadores`}
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  )}
                </TabsContent>

                <TabsContent value="equipos" className="space-y-6">
                  <div className="flex justify-between items-center">
                    <h2 className="text-2xl font-bold">Equipos - {selectedTournamentInfo?.name}</h2>
                    <Button>
                      <Plus className="h-4 w-4 mr-2" />
                      Agregar Equipo
                    </Button>
                  </div>

                  {isLoadingTeams ? (
                    <div className="flex items-center justify-center py-8">
                      <div className="flex items-center gap-2 text-gray-600">
                        <Loader2 className="h-5 w-5 animate-spin" />
                        Cargando equipos del torneo...
                      </div>
                    </div>
                  ) : (
                    <Card>
                      <CardHeader>
                        <CardTitle>Tabla de Posiciones</CardTitle>
                        <CardDescription>Ordenado por puntos</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="overflow-x-auto">
                          <table className="w-full">
                            <thead>
                              <tr className="border-b">
                                <th className="text-left p-2">Pos</th>
                                <th className="text-left p-2">Equipo</th>
                                <th className="text-center p-2">PJ</th>
                                <th className="text-center p-2">G</th>
                                <th className="text-center p-2">E</th>
                                <th className="text-center p-2">P</th>
                                <th className="text-center p-2">GF</th>
                                <th className="text-center p-2">GC</th>
                                <th className="text-center p-2">DG</th>
                                <th className="text-center p-2">Pts</th>
                                <th className="text-center p-2">Acciones</th>
                              </tr>
                            </thead>
                            <tbody>
                              {teamsData.map((team) => (
                                <tr key={team.pos} className="border-b hover:bg-gray-50">
                                  <td className="p-2 font-medium">{team.pos}</td>
                                  <td className="p-2">
                                    <div className="flex items-center gap-2">
                                      <img src={team.logo || "/placeholder.svg"} alt={team.name} className="w-6 h-6" />
                                      <span className="font-medium">{team.name}</span>
                                    </div>
                                  </td>
                                  <td className="text-center p-2">{team.pj}</td>
                                  <td className="text-center p-2">{team.g}</td>
                                  <td className="text-center p-2">{team.e}</td>
                                  <td className="text-center p-2">{team.p}</td>
                                  <td className="text-center p-2">{team.gf}</td>
                                  <td className="text-center p-2">{team.gc}</td>
                                  <td className="text-center p-2">{team.dg}</td>
                                  <td className="text-center p-2 font-bold">{team.pts}</td>
                                  <td className="text-center p-2">
                                    <Dialog open={isEditTeamModalOpen} onOpenChange={setIsEditTeamModalOpen}>
                                      <DialogTrigger asChild>
                                        <Button variant="outline" size="sm">
                                          <Edit className="h-4 w-4" />
                                        </Button>
                                      </DialogTrigger>
                                      <DialogContent>
                                        <DialogHeader>
                                          <DialogTitle>Editar Equipo</DialogTitle>
                                          <DialogDescription>Modifica la información del equipo</DialogDescription>
                                        </DialogHeader>
                                        <div className="grid gap-4 py-4">
                                          <div className="grid gap-2">
                                            <Label htmlFor="team-name">Nombre del Equipo</Label>
                                            <Input id="team-name" defaultValue={team.name} />
                                          </div>
                                          <div className="grid gap-2">
                                            <Label htmlFor="team-short">Nombre Corto</Label>
                                            <Input id="team-short" placeholder="RIV" />
                                          </div>
                                          <div className="grid gap-2">
                                            <Label htmlFor="team-city">Ciudad</Label>
                                            <Input id="team-city" placeholder="Buenos Aires" />
                                          </div>
                                          <div className="grid gap-2">
                                            <Label htmlFor="team-stadium">Estadio</Label>
                                            <Input id="team-stadium" placeholder="Estadio Monumental" />
                                          </div>
                                        </div>
                                        <div className="flex gap-2">
                                          <Button className="flex-1">Guardar Cambios</Button>
                                          <Button variant="outline" onClick={() => setIsEditTeamModalOpen(false)}>
                                            Cancelar
                                          </Button>
                                        </div>
                                      </DialogContent>
                                    </Dialog>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </CardContent>
                    </Card>
                  )}
                </TabsContent>

                <TabsContent value="usuarios" className="space-y-6">
                  <div className="flex justify-between items-center">
                    <h2 className="text-2xl font-bold">Usuarios - {selectedTournamentInfo?.name}</h2>
                  </div>

                  {isLoadingUsers ? (
                    <div className="flex items-center justify-center py-8">
                      <div className="flex items-center gap-2 text-gray-600">
                        <Loader2 className="h-5 w-5 animate-spin" />
                        Cargando usuarios del torneo...
                      </div>
                    </div>
                  ) : (
                    <Card>
                      <CardHeader>
                        <CardTitle>Participantes del Torneo</CardTitle>
                        <CardDescription>Ordenado por cantidad de predicciones realizadas</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-4">
                          {usersData.map((user, index) => (
                            <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                              <div>
                                <div className="font-medium">{user.name}</div>
                                <div className="text-sm text-gray-600">{user.email}</div>
                              </div>
                              <div className="flex items-center space-x-8 text-sm">
                                <div className="text-center">
                                  <div className="font-medium">{user.predictions}</div>
                                  <div className="text-gray-600">Predicciones</div>
                                </div>
                                <div className="text-center">
                                  <div className="font-medium text-green-600">{user.won}</div>
                                  <div className="text-gray-600">Ganadas</div>
                                </div>
                                <div className="text-center">
                                  <div className="font-medium">{user.accuracy}</div>
                                  <div className="text-gray-600">Precisión</div>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  )}
                </TabsContent>

                <TabsContent value="reportes" className="space-y-6">
                  <div className="flex justify-between items-center">
                    <h2 className="text-2xl font-bold">Reportes y Estadísticas</h2>
                    <Button variant="outline">
                      <BarChart3 className="h-4 w-4 mr-2" />
                      Exportar Datos
                    </Button>
                  </div>

                  {isLoadingReports ? (
                    <div className="flex items-center justify-center py-8">
                      <div className="flex items-center gap-2 text-gray-600">
                        <Loader2 className="h-5 w-5 animate-spin" />
                        Cargando reportes del torneo...
                      </div>
                    </div>
                  ) : (
                    <>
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
                            {reportsData.map((report, index) => (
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
                    </>
                  )}
                </TabsContent>
              </Tabs>
            </>
          )}
        </div>
      </div>
    </ProtectedRoute>
  )
}
