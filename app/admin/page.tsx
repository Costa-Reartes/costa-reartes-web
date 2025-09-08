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
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Calendar } from "@/components/ui/calendar"
import {
  Plus,
  Settings,
  Users,
  DollarSign,
  Target,
  Edit,
  Eye,
  BarChart3,
  Clock,
  Upload,
  Save,
  Trash2,
  CalendarIcon,
} from "lucide-react"
import { useState } from "react"
import { format } from "date-fns"
import { es } from "date-fns/locale"
import { ne } from "drizzle-orm"

type Match = {
  id: number
  homeTeam: string
  awayTeam: string
  date: Date
  datePopoverOpen: boolean
  hasResult?: boolean
}

type Round = {
  id: number
  matches: Match[]
}

export default function AdminDashboard() {
  const [selectedTournament, setSelectedTournament] = useState("torneo-1")
  const [isEditDateModalOpen, setIsEditDateModalOpen] = useState(false)
  const [isNewDateModalOpen, setIsNewDateModalOpen] = useState(false)
  const [isResultsModalOpen, setIsResultsModalOpen] = useState(false)
  const [isEditTeamModalOpen, setIsEditTeamModalOpen] = useState(false)

  const [matches, setMatches] = useState<Match[]>([{ id: 1, homeTeam: "", awayTeam: "", date: new Date, datePopoverOpen: false }])
  const [editingRound, setEditingRound] = useState<Round>()
  const [predictionCloseDate, setPredictionCloseDate] = useState<Date>()
  const [closeDatePopoverOpen, setCloseDatePopoverOpen] = useState(false)

  const adminTournaments = [
    { id: "torneo-1", name: "Fútbol Primera División", league: "Liga Deportiva del Sur" },
    { id: "torneo-2", name: "Básquet Liga A", league: "Liga Metropolitana" },
    { id: "torneo-3", name: "Vóley Femenino", league: "Liga Regional Norte" },
  ]

  const allTeams = [
    { id: "river", name: "River Plate" },
    { id: "boca", name: "Boca Juniors" },
    { id: "racing", name: "Racing Club" },
    { id: "independiente", name: "Independiente" },
    { id: "san-lorenzo", name: "San Lorenzo" },
    { id: "huracan", name: "Huracán" },
    { id: "estudiantes", name: "Estudiantes" },
    { id: "gimnasia", name: "Gimnasia" },
  ]

  const openRound: Round = {
    id: 15,
    matches: [
      {
        id: 1, homeTeam: "River Plate", awayTeam: "Boca Juniors", hasResult: false,
        date: new Date("2024-01-20T18:00:00"),
        datePopoverOpen: false
      },
      {
        id: 2, homeTeam: "Racing Club", awayTeam: "Independiente", hasResult: true,
        date: new Date("2024-01-21T20:00:00"),
        datePopoverOpen: false
      },
      {
        id: 3, homeTeam: "San Lorenzo", awayTeam: "Huracán", hasResult: false,
        date: new Date("2024-01-22T18:00:00"),
        datePopoverOpen: false
      },
    ],
  }

  const getAvailableTeams = (currentMatchId: number | null) => {
    const usedTeams = matches
      .filter((match) => match.id !== currentMatchId)
      .flatMap((match) => [match.homeTeam, match.awayTeam])
      .filter((team) => team !== "")

    return allTeams.filter((team) => !usedTeams.includes(team.id))
  }

  const addMatch = () => {
    const newId = Math.max(...matches.map((m) => m.id)) + 1
    setMatches([...matches, { id: newId, homeTeam: "", awayTeam: "", date: new Date(), datePopoverOpen: false }])
  }

  const removeMatch = (matchId:number) => {
    setMatches(matches.filter((match) => match.id !== matchId))
  }

  const updateMatch = (matchId: number, field: string, value: string | boolean | Date) => {
    setMatches(matches.map((match) => (match.id === matchId ? { ...match, [field]: value } : match)))
  }

  const canAddMatch = () => {
    const availableTeams = getAvailableTeams(null)
    return availableTeams.length >= 2
  }

  const isMatchComplete = (match: Match) => {
    return match.homeTeam && match.awayTeam && match.date
  }

  const canEnableAddButton = () => {
    return matches.every((match) => isMatchComplete(match))
  }

  const calculateMaxCloseDate = () => {
    const matchDates = matches.map((match) => match.date.getTime())

    if (matchDates.length === 0) return new Date()

    const earliestMatch = new Date(Math.min(...matchDates))
    const maxCloseDate = new Date(earliestMatch)
    maxCloseDate.setDate(maxCloseDate.getDate() - 1)
    maxCloseDate.setHours(23, 59, 59, 999)

    return maxCloseDate
  }

  const openEditModal = (roundData:Round) => {
    setEditingRound(roundData)
    if (roundData) {
      setMatches(
        roundData.matches.map((match, index) => ({
          id: index + 1,
          homeTeam: match.homeTeam,
          awayTeam: match.awayTeam,
          date: match.date || null,
          datePopoverOpen: false,
          hasResult: match.hasResult || false,
        })),
      )
    }
    setIsEditDateModalOpen(true)
  }

  const resetModal = () => {
    setMatches([{ id: 1, homeTeam: "", awayTeam: "", date: new Date(), datePopoverOpen: false }])
    setEditingRound(undefined)
    setPredictionCloseDate(undefined)
  }

  const selectedTournamentData = adminTournaments.find((t) => t.id === selectedTournament)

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
              <Button variant="outline" size="sm">
                <Settings className="h-4 w-4 mr-2" />
                Configuración
              </Button>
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
          </div>

          <div className="grid md:grid-cols-4 gap-6 mb-8">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Participantes Totales</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">156</div>
                <p className="text-xs text-muted-foreground">+8 esta semana</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Recaudación Mensual</CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">$25,400</div>
                <p className="text-xs text-muted-foreground">+15% vs mes anterior</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Costo por Predicción</CardTitle>
                <Target className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">$50</div>
                <p className="text-xs text-muted-foreground">por fecha</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Próximo Cierre</CardTitle>
                <Clock className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">2d 14h</div>
                <p className="text-xs text-muted-foreground">Fecha 16</p>
              </CardContent>
            </Card>
          </div>

          <Tabs defaultValue="fechas" className="space-y-6">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="fechas">Fechas</TabsTrigger>
              <TabsTrigger value="equipos">Equipos</TabsTrigger>
              <TabsTrigger value="usuarios">Usuarios</TabsTrigger>
              <TabsTrigger value="reportes">Reportes</TabsTrigger>
            </TabsList>

            <TabsContent value="fechas" className="space-y-6">
              <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold">Gestión de Fechas - {selectedTournamentData?.name}</h2>
                <Dialog
                  open={isNewDateModalOpen}
                  onOpenChange={(open) => {
                    setIsNewDateModalOpen(open)
                    if (!open) resetModal()
                  }}
                >
                  <DialogTrigger asChild>
                    <Button>
                      <Plus className="h-4 w-4 mr-2" />
                      Nueva Fecha
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-[800px] max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                      <DialogTitle>
                        {editingRound ? `Editar Fecha ${editingRound.id}` : "Crear Nueva Fecha"}
                      </DialogTitle>
                      <DialogDescription>
                        {editingRound
                          ? "Modifica los enfrentamientos de la fecha"
                          : "Configura los enfrentamientos para la próxima fecha"}
                      </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-6 py-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="grid gap-2">
                          <Label htmlFor="round-number">Número de Fecha</Label>
                          <Input id="round-number" type="number" placeholder="16" />
                        </div>
                        <div className="grid gap-2">
                          <Label htmlFor="round-name">Nombre (opcional)</Label>
                          <Input id="round-name" placeholder="Ej: Fecha 16" />
                        </div>
                      </div>

                      <div className="grid gap-2">
                        <Label>Cierre de predicciones</Label>
                        <Popover open={closeDatePopoverOpen} onOpenChange={setCloseDatePopoverOpen}>
                          <PopoverTrigger asChild>
                            <Button variant="outline" className="justify-start text-left font-normal bg-transparent">
                              <CalendarIcon className="mr-2 h-4 w-4" />
                              {predictionCloseDate ? (
                                format(predictionCloseDate, "PPP 'a las' HH:mm", { locale: es })
                              ) : (
                                <span>Seleccionar fecha y hora</span>
                              )}
                            </Button>
                          </PopoverTrigger>
                          <PopoverContent className="w-auto p-0" align="start">
                            <Calendar
                              mode="single"
                              selected={predictionCloseDate}
                              onSelect={(date) => {
                                if (date) {
                                  const maxDate = calculateMaxCloseDate()
                                  if (maxDate && date > maxDate) {
                                    alert(
                                      `La fecha de cierre no puede ser posterior al ${format(maxDate, "PPP 'a las' HH:mm", { locale: es })}`,
                                    )
                                    return
                                  }
                                  setPredictionCloseDate(date)
                                  setCloseDatePopoverOpen(false)
                                }
                              }}
                              disabled={(date) => {
                                const maxDate = calculateMaxCloseDate()
                                return maxDate ? date > maxDate : false
                              }}
                              initialFocus
                            />
                          </PopoverContent>
                        </Popover>
                        {calculateMaxCloseDate() && (
                          <p className="text-xs text-gray-600">
                            Máximo: {format(calculateMaxCloseDate(), "PPP 'a las' HH:mm", { locale: es })}
                          </p>
                        )}
                      </div>

                      <div className="space-y-4">
                        <Label>Enfrentamientos</Label>
                        {matches.map((match, index) => (
                          <div key={match.id} className="grid grid-cols-8 gap-2 items-center p-3 border rounded-lg">
                            <Select
                              value={match.homeTeam}
                              onValueChange={(value) => updateMatch(match.id, "homeTeam", value)}
                              disabled={editingRound && match.hasResult}
                            >
                              <SelectTrigger>
                                <SelectValue placeholder="Equipo Local" />
                              </SelectTrigger>
                              <SelectContent>
                                {getAvailableTeams(match.id)
                                  .concat(
                                    match.homeTeam
                                      ? [allTeams.find((t) => t.id === match.homeTeam)].filter(
                                          (team): team is { id: string; name: string } => team !== undefined
                                        )
                                      : []
                                  )
                                  .map((team) => (
                                    <SelectItem key={team.id} value={team.id}>
                                      {team.name}
                                    </SelectItem>
                                  ))}
                              </SelectContent>
                            </Select>

                            <span className="text-center text-sm font-medium">vs</span>

                            <Select
                              value={match.awayTeam}
                              onValueChange={(value) => updateMatch(match.id, "awayTeam", value)}
                              disabled={editingRound && match.hasResult}
                            >
                              <SelectTrigger>
                                <SelectValue placeholder="Equipo Visitante" />
                              </SelectTrigger>
                              <SelectContent>
                                {getAvailableTeams(match.id)
                                  .concat(
                                    match.awayTeam
                                      ? [allTeams.find((t) => t.id === match.awayTeam)].filter(
                                          (team): team is { id: string; name: string } => team !== undefined
                                        )
                                      : []
                                  )
                                  .filter(Boolean)
                                  .filter((team) => team.id !== match.homeTeam)
                                  .map((team) => (
                                    <SelectItem key={team.id} value={team.id}>
                                      {team.name}
                                    </SelectItem>
                                  ))}
                              </SelectContent>
                            </Select>

                            <div className="col-span-2">
                              <Popover
                                open={match.datePopoverOpen}
                                onOpenChange={(open) => updateMatch(match.id, "datePopoverOpen", open)}
                              >
                                <PopoverTrigger asChild>
                                  <Button
                                    variant="outline"
                                    className="w-full justify-start text-left font-normal bg-transparent"
                                    disabled={editingRound && match.hasResult}
                                  >
                                    <CalendarIcon className="mr-2 h-4 w-4" />
                                    {match.date ? (
                                      format(new Date(match.date), "dd/MM/yyyy", { locale: es })
                                    ) : (
                                      <span>Fecha</span>
                                    )}
                                  </Button>
                                </PopoverTrigger>
                                <PopoverContent className="w-auto p-0" align="start">
                                  <Calendar
                                    mode="single"
                                    selected={match.date ? new Date(match.date) : undefined}
                                    onSelect={(date) => {
                                      if (date) {
                                        updateMatch(match.id, "date", date.toISOString())
                                      }
                                      updateMatch(match.id, "datePopoverOpen", false)
                                    }}
                                    disabled={(date) => date < new Date()}
                                    initialFocus
                                  />
                                </PopoverContent>
                              </Popover>
                            </div>

                            <Input type="time" className="col-span-1" disabled={editingRound && match.hasResult} />

                            {matches.length > 1 && (
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => removeMatch(match.id)}
                                disabled={editingRound && match.hasResult}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            )}

                            {editingRound && match.hasResult && (
                              <div className="col-span-1 text-xs text-green-600 font-medium">Con resultado</div>
                            )}
                          </div>
                        ))}

                        <Button
                          variant="outline"
                          size="sm"
                          onClick={addMatch}
                          disabled={!canEnableAddButton() || !canAddMatch()}
                        >
                          <Plus className="h-4 w-4 mr-2" />
                          Agregar Partido
                        </Button>

                        {!canAddMatch() && (
                          <p className="text-xs text-red-600">
                            No hay suficientes equipos disponibles para agregar más partidos
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button className="flex-1">{editingRound ? "Guardar Cambios" : "Crear Fecha"}</Button>
                      <Button
                        variant="outline"
                        onClick={() => {
                          editingRound ? setIsEditDateModalOpen(false) : setIsNewDateModalOpen(false)
                          resetModal()
                        }}
                      >
                        Cancelar
                      </Button>
                    </div>
                  </DialogContent>
                </Dialog>

                <Dialog
                  open={isEditDateModalOpen}
                  onOpenChange={(open) => {
                    setIsEditDateModalOpen(open)
                    if (!open) resetModal()
                  }}
                >
                  <DialogContent className="sm:max-w-[800px] max-h-[90vh] overflow-y-auto">
                    {/* Same content as new date modal but with editing logic */}
                  </DialogContent>
                </Dialog>
              </div>

              <div className="space-y-4">
                {/* Fecha Abierta */}
                <Card className="border-green-200 bg-green-50">
                  <CardHeader>
                    <div className="flex justify-between items-center">
                      <div>
                        <CardTitle className="text-lg">Fecha 15 - Abierta</CardTitle>
                        <CardDescription>3 partidos • Cierra: 20/01/2024 18:00</CardDescription>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant="default" className="bg-green-600">
                          Abierta
                        </Badge>
                        <Button variant="outline" size="sm" onClick={() => openEditModal(openRound)}>
                          <Edit className="h-4 w-4 mr-1" />
                          Editar
                        </Button>
                        <Dialog open={isResultsModalOpen} onOpenChange={setIsResultsModalOpen}>
                          <DialogTrigger asChild>
                            <Button size="sm">
                              <Upload className="h-4 w-4 mr-1" />
                              Cargar Resultados
                            </Button>
                          </DialogTrigger>
                          <DialogContent className="sm:max-w-[600px]">
                            <DialogHeader>
                              <DialogTitle>Cargar Resultados - Fecha 15</DialogTitle>
                              <DialogDescription>Ingresa los resultados de todos los partidos</DialogDescription>
                            </DialogHeader>
                            <div className="space-y-4 py-4">
                              {[
                                { home: "River Plate", away: "Boca Juniors", homeScore: "", awayScore: "" },
                                { home: "Racing Club", away: "Independiente", homeScore: "2", awayScore: "0" },
                                { home: "San Lorenzo", away: "Huracán", homeScore: "", awayScore: "" },
                              ].map((match, index) => (
                                <div key={index} className="grid grid-cols-7 gap-2 items-center p-3 border rounded">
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
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="text-sm text-gray-600">45 predicciones realizadas • Recaudado: $2,250</div>
                  </CardContent>
                </Card>

                {/* Fechas Programadas */}
                <Card>
                  <CardHeader>
                    <div className="flex justify-between items-center">
                      <div>
                        <CardTitle className="text-lg">Fecha 16 - Programada</CardTitle>
                        <CardDescription>3 partidos • Inicia: 25/01/2024 20:00</CardDescription>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant="outline">Programada</Badge>
                        <Button variant="outline" size="sm" onClick={() => openEditModal({ id: 16, matches: [] })}>
                          <Edit className="h-4 w-4 mr-1" />
                          Editar
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="text-sm text-gray-600">0 predicciones • Se abre automáticamente</div>
                  </CardContent>
                </Card>

                {/* Fechas Cerradas */}
                <Card className="border-gray-200 bg-gray-50">
                  <CardHeader>
                    <div className="flex justify-between items-center">
                      <div>
                        <CardTitle className="text-lg">Fecha 14 - Cerrada</CardTitle>
                        <CardDescription>3 partidos • Finalizada: 15/01/2024</CardDescription>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant="secondary">Cerrada</Badge>
                        <Button variant="outline" size="sm" disabled>
                          <Eye className="h-4 w-4 mr-1" />
                          Ver Resultados
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="text-sm text-gray-600">156 predicciones • Distribuido: $6,240 • 12 ganadores</div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="equipos" className="space-y-6">
              <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold">Equipos - {selectedTournamentData?.name}</h2>
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  Agregar Equipo
                </Button>
              </div>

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
                        {[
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
                        ].map((team) => (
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
            </TabsContent>

            <TabsContent value="usuarios" className="space-y-6">
              <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold">Usuarios - {selectedTournamentData?.name}</h2>
              </div>

              <Card>
                <CardHeader>
                  <CardTitle>Participantes del Torneo</CardTitle>
                  <CardDescription>Ordenado por cantidad de predicciones realizadas</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {[
                      { name: "Carlos Mendez", email: "carlos@email.com", predictions: 67, won: 42, accuracy: "63%" },
                      { name: "Ana Rodriguez", email: "ana@email.com", predictions: 54, won: 38, accuracy: "70%" },
                      { name: "Miguel Torres", email: "miguel@email.com", predictions: 48, won: 28, accuracy: "58%" },
                      { name: "Laura Gonzalez", email: "laura@email.com", predictions: 45, won: 31, accuracy: "69%" },
                      { name: "Roberto Silva", email: "roberto@email.com", predictions: 42, won: 25, accuracy: "60%" },
                    ].map((user, index) => (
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
