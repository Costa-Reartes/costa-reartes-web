"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { ArrowLeft, Edit, Plus, Trash2, Trophy, Users, DollarSign, Calendar } from "lucide-react"
import { format } from "date-fns"
import { es } from "date-fns/locale"
import Link from "next/link"
import { useParams, useRouter } from "next/navigation"

// Mock data types
interface Tournament {
  id: string
  leagueId: string
  leagueName: string
  sportId: string
  sportName: string
  name: string
  description?: string
  predictionCost: number
  commissionPercentage: number
  maxParticipants?: number
  startDate: string
  endDate?: string
  statusId: string
  statusName: string
  isActive: boolean
  createdAt: string
  participantsCount: number
  teamsCount: number
  totalRevenue: number
  admins: string[]
}

interface Team {
  id: string
  name: string
  tournamentId: string
  shortName?: string
  logoUrl?: string
  city?: string
  foundedYear?: number
  stadium?: string
  isActive: boolean
  createdAt: string
}

export default function TournamentDetailPage() {
  const params = useParams()
  const tournamentId = params.id as string
  const router = useRouter()

  const [tournament, setTournament] = useState<Tournament | null>(null)
  const [teams, setTeams] = useState<Team[]>([])

  // Team form state
  const [teamForm, setTeamForm] = useState({
    id: "",
    name: "",
    tournamentId: "",
    shortName: "",
    logoUrl: "",
    city: "",
    foundedYear: undefined as number | undefined,
    stadium: "",
    isActive: true,
  })
  const [isTeamModalOpen, setIsTeamModalOpen] = useState(false)
  const [isEditingTeam, setIsEditingTeam] = useState(false)

  // Load mock data
  useEffect(() => {
    // Mock tournament data
    setTournament({
      id: tournamentId,
      leagueId: "1",
      leagueName: "Liga Deportiva del Sur",
      sportId: "1",
      sportName: "Fútbol",
      name: "Fútbol Masculino Primera División",
      description: "Torneo principal de fútbol masculino",
      predictionCost: 100,
      commissionPercentage: 10,
      maxParticipants: 500,
      startDate: "2024-03-01",
      endDate: "2024-06-30",
      statusId: "3",
      statusName: "Activo",
      isActive: true,
      createdAt: "2024-02-15",
      participantsCount: 156,
      teamsCount: 12,
      totalRevenue: 15600,
      admins: ["admin1@example.com", "admin2@example.com"],
    })

    // Mock teams for this tournament
    setTeams([
      {
        id: "1",
        name: "Club Atlético Central",
        tournamentId: tournamentId,
        shortName: "CAC",
        logoUrl: "/club-central.jpg",
        city: "Buenos Aires",
        foundedYear: 1920,
        stadium: "Estadio Central",
        isActive: true,
        createdAt: "2024-02-20",
      },
      {
        id: "2",
        name: "Deportivo Norte",
        tournamentId: tournamentId,
        shortName: "DN",
        logoUrl: "/deportivo-norte.jpg",
        city: "Córdoba",
        foundedYear: 1935,
        stadium: "Estadio Norte",
        isActive: true,
        createdAt: "2024-02-21",
      },
    ])
  }, [tournamentId])

  // Team handlers
  const handleCreateTeam = () => {
    setTeamForm({
      id: "",
      name: "",
      tournamentId: tournamentId,
      shortName: "",
      logoUrl: "",
      city: "",
      foundedYear: undefined,
      stadium: "",
      isActive: true,
    })
    setIsEditingTeam(false)
    setIsTeamModalOpen(true)
  }

  const handleEditTeam = (team: Team) => {
    setTeamForm({
      id: team.id,
      name: team.name,
      tournamentId: team.tournamentId,
      shortName: team.shortName || "",
      logoUrl: team.logoUrl || "",
      city: team.city || "",
      foundedYear: team.foundedYear,
      stadium: team.stadium || "",
      isActive: team.isActive,
    })
    setIsEditingTeam(true)
    setIsTeamModalOpen(true)
  }

  const handleSaveTeam = () => {
    if (isEditingTeam) {
      setTeams((prev) => prev.map((team) => (team.id === teamForm.id ? { ...team, ...teamForm } : team)))
    } else {
      const newTeam: Team = {
        ...teamForm,
        id: Date.now().toString(),
        createdAt: new Date().toISOString(),
      }
      setTeams((prev) => [...prev, newTeam])
    }
    setIsTeamModalOpen(false)
  }

  const handleDeleteTeam = (id: string) => {
    setTeams((prev) => prev.filter((team) => team.id !== id))
  }

  // Tournament handlers
  const handleEditTournament = () => {
    router.push(`/superadmin/torneo/${tournamentId}/editar`)
  }

  const handleDeleteTournament = async () => {
    // Simulate API call to delete tournament
    console.log("[v0] Deleting tournament:", tournamentId)
    // Redirect to league page after deletion
    if (tournament) {
      router.push(`/superadmin/liga/${tournament.leagueId}`)
    }
  }

  if (!tournament) {
    return <div>Cargando...</div>
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4">
              <Link href={`/superadmin/liga/${tournament.leagueId}`}>
                <Button variant="ghost" size="sm">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Volver a Liga
                </Button>
              </Link>
              <div className="flex items-center space-x-2">
                <Trophy className="h-8 w-8 text-green-600" />
                <div>
                  <span className="text-2xl font-bold text-gray-900">{tournament.name}</span>
                  <p className="text-sm text-gray-500">{tournament.leagueName}</p>
                </div>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <Badge
                variant={
                  tournament.statusName === "Activo"
                    ? "default"
                    : tournament.statusName === "Programado"
                      ? "secondary"
                      : tournament.statusName === "Finalizado"
                        ? "outline"
                        : "destructive"
                }
              >
                {tournament.statusName}
              </Badge>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Tournament Stats Cards - same as admin dashboard */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Participantes Totales</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{tournament.participantsCount}</div>
              <p className="text-xs text-muted-foreground">
                {tournament.maxParticipants && `de ${tournament.maxParticipants} máximo`}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Recaudación Total</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">${tournament.totalRevenue.toLocaleString()}</div>
              <p className="text-xs text-muted-foreground">Histórico del torneo</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Costo por Predicción</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">${tournament.predictionCost}</div>
              <p className="text-xs text-muted-foreground">{tournament.commissionPercentage}% comisión</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Período</CardTitle>
              <Calendar className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-sm font-bold">
                {format(new Date(tournament.startDate), "dd/MM/yyyy", { locale: es })}
              </div>
              <p className="text-xs text-muted-foreground">
                {tournament.endDate
                  ? `hasta ${format(new Date(tournament.endDate), "dd/MM/yyyy", { locale: es })}`
                  : "Sin fecha fin"}
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Edit and Delete Tournament Buttons */}
        <div className="flex justify-end space-x-4 mb-6">
          <Button variant="outline" onClick={handleEditTournament}>
            <Edit className="h-4 w-4 mr-2" />
            Editar Torneo
          </Button>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="outline">
                <Trash2 className="h-4 w-4 mr-2" />
                Eliminar Torneo
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>¿Eliminar torneo?</AlertDialogTitle>
                <AlertDialogDescription>
                  Esta acción no se puede deshacer. Se eliminará permanentemente el torneo "{tournament.name}" y todos
                  sus datos asociados.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancelar</AlertDialogCancel>
                <AlertDialogAction onClick={handleDeleteTournament}>Eliminar</AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>

        {/* Teams Section */}
        <Card>
          <CardHeader>
            <div className="flex justify-between items-center">
              <div>
                <CardTitle>Equipos del Torneo</CardTitle>
                <CardDescription>Gestiona los equipos participantes</CardDescription>
              </div>
              <Button onClick={handleCreateTeam}>
                <Plus className="h-4 w-4 mr-2" />
                Nuevo Equipo
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Equipo</TableHead>
                  <TableHead>Ciudad</TableHead>
                  <TableHead>Fundado</TableHead>
                  <TableHead>Estadio</TableHead>
                  <TableHead>Estado</TableHead>
                  <TableHead>Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {teams.map((team) => (
                  <TableRow key={team.id}>
                    <TableCell>
                      <div className="flex items-center space-x-3">
                        <img
                          src={team.logoUrl || "/placeholder.svg"}
                          alt={team.name}
                          className="h-8 w-8 rounded-full object-cover"
                        />
                        <div>
                          <div className="font-medium">{team.name}</div>
                          <div className="text-sm text-gray-500">{team.shortName}</div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>{team.city}</TableCell>
                    <TableCell>{team.foundedYear}</TableCell>
                    <TableCell>{team.stadium}</TableCell>
                    <TableCell>
                      <Badge variant={team.isActive ? "default" : "secondary"}>
                        {team.isActive ? "Activo" : "Inactivo"}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-2">
                        <Button variant="outline" size="sm" onClick={() => handleEditTeam(team)}>
                          <Edit className="h-4 w-4" />
                        </Button>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button variant="outline" size="sm">
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>¿Eliminar equipo?</AlertDialogTitle>
                              <AlertDialogDescription>
                                Esta acción no se puede deshacer. Se eliminará permanentemente el equipo "{team.name}".
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancelar</AlertDialogCancel>
                              <AlertDialogAction onClick={() => handleDeleteTeam(team.id)}>Eliminar</AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>

      {/* Team Modal */}
      <Dialog open={isTeamModalOpen} onOpenChange={setIsTeamModalOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{isEditingTeam ? "Editar Equipo" : "Nuevo Equipo"}</DialogTitle>
            <DialogDescription>
              {isEditingTeam ? "Modifica los datos del equipo" : "Completa los datos para crear un nuevo equipo"}
            </DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="team-name">Nombre *</Label>
              <Input
                id="team-name"
                value={teamForm.name}
                onChange={(e) => setTeamForm((prev) => ({ ...prev, name: e.target.value }))}
                placeholder="Nombre del equipo"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="team-short-name">Nombre Corto</Label>
              <Input
                id="team-short-name"
                value={teamForm.shortName}
                onChange={(e) => setTeamForm((prev) => ({ ...prev, shortName: e.target.value }))}
                placeholder="Ej: CAB"
              />
            </div>
            <div className="col-span-2 space-y-2">
              <Label htmlFor="team-logo">URL del Logo</Label>
              <Input
                id="team-logo"
                value={teamForm.logoUrl}
                onChange={(e) => setTeamForm((prev) => ({ ...prev, logoUrl: e.target.value }))}
                placeholder="https://ejemplo.com/logo.jpg"
              />
              {teamForm.logoUrl && (
                <div className="mt-2">
                  <img
                    src={teamForm.logoUrl || "/placeholder.svg"}
                    alt="Preview del logo"
                    className="h-12 w-12 rounded-full object-cover"
                    onError={(e) => {
                      e.currentTarget.src = "/placeholder.svg"
                    }}
                  />
                </div>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="team-city">Ciudad</Label>
              <Input
                id="team-city"
                value={teamForm.city}
                onChange={(e) => setTeamForm((prev) => ({ ...prev, city: e.target.value }))}
                placeholder="Ciudad"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="team-founded">Año de Fundación</Label>
              <Input
                id="team-founded"
                type="number"
                min="1800"
                max={new Date().getFullYear()}
                value={teamForm.foundedYear || ""}
                onChange={(e) =>
                  setTeamForm((prev) => ({
                    ...prev,
                    foundedYear: e.target.value ? Number.parseInt(e.target.value) : undefined,
                  }))
                }
                placeholder="1920"
              />
            </div>
            <div className="col-span-2 space-y-2">
              <Label htmlFor="team-stadium">Estadio</Label>
              <Input
                id="team-stadium"
                value={teamForm.stadium}
                onChange={(e) => setTeamForm((prev) => ({ ...prev, stadium: e.target.value }))}
                placeholder="Nombre del estadio"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsTeamModalOpen(false)}>
              Cancelar
            </Button>
            <Button onClick={handleSaveTeam} disabled={!teamForm.name}>
              {isEditingTeam ? "Guardar Cambios" : "Crear Equipo"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
