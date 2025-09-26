"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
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
import { ArrowLeft, Edit, Plus, Trash2, Trophy, Users, Building, DollarSign, Eye } from "lucide-react"
import { format } from "date-fns"
import { es } from "date-fns/locale"
import Link from "next/link"
import { useParams } from "next/navigation"

// Mock data types
interface League {
  id: string
  name: string
  description?: string
  logoUrl?: string
  website?: string
  contactEmail?: string
  contactPhone?: string
  address?: string
  region?: string
  country?: string
  isActive: boolean
  createdAt: string
  tournamentsCount: number
  totalParticipants: number
  totalRevenue: number
}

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
  admins: string[]
}

interface User {
  id: string
  name: string
  email: string
  avatar?: string
}

interface Sport {
  id: string
  name: string
}

interface TournamentStatus {
  id: string
  name: string
  color: string
}

export default function LeagueDetailPage() {
  const params = useParams()
  const leagueId = params.id as string

  const [league, setLeague] = useState<League | null>(null)
  const [tournaments, setTournaments] = useState<Tournament[]>([])
  const [sports] = useState<Sport[]>([
    { id: "1", name: "Fútbol" },
    { id: "2", name: "Básquet" },
    { id: "3", name: "Vóley" },
    { id: "4", name: "Tenis" },
  ])
  const [statuses] = useState<TournamentStatus[]>([
    { id: "1", name: "Borrador", color: "gray" },
    { id: "2", name: "Programado", color: "blue" },
    { id: "3", name: "Activo", color: "green" },
    { id: "4", name: "Finalizado", color: "purple" },
    { id: "5", name: "Cancelado", color: "red" },
  ])

  // League form state
  const [leagueForm, setLeagueForm] = useState({
    id: "",
    name: "",
    description: "",
    logoUrl: "",
    website: "",
    contactEmail: "",
    contactPhone: "",
    address: "",
    region: "",
    country: "",
    isActive: true,
  })
  const [isLeagueModalOpen, setIsLeagueModalOpen] = useState(false)

  // Tournament form state
  const [tournamentForm, setTournamentForm] = useState({
    id: "",
    leagueId: "",
    sportId: "",
    name: "",
    description: "",
    predictionCost: 0,
    commissionPercentage: 0,
    maxParticipants: undefined as number | undefined,
    startDate: undefined as Date | undefined,
    endDate: undefined as Date | undefined,
    statusId: "",
    isActive: true,
    admins: [] as string[],
  })
  const [isTournamentModalOpen, setIsTournamentModalOpen] = useState(false)
  const [adminSearch, setAdminSearch] = useState("")
  const [adminSearchResults, setAdminSearchResults] = useState<User[]>([])
  const [isAdminSearchOpen, setIsAdminSearchOpen] = useState(false)

  // Load mock data
  useEffect(() => {
    // Mock league data
    setLeague({
      id: leagueId,
      name: "Liga Deportiva del Sur",
      description: "Liga regional del sur del país",
      logoUrl: "/liga-sur.jpg",
      website: "https://ligasur.com",
      contactEmail: "info@ligasur.com",
      contactPhone: "+54 11 1234-5678",
      address: "Av. Principal 123",
      region: "Sur",
      country: "Argentina",
      isActive: true,
      createdAt: "2024-01-15",
      tournamentsCount: 5,
      totalParticipants: 245,
      totalRevenue: 24500,
    })

    // Mock tournaments for this league
    setTournaments([
      {
        id: "1",
        leagueId: leagueId,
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
        admins: ["admin1@example.com", "admin2@example.com"],
      },
      {
        id: "2",
        leagueId: leagueId,
        leagueName: "Liga Deportiva del Sur",
        sportId: "2",
        sportName: "Básquet",
        name: "Básquet Femenino Primera División",
        description: "Torneo principal de básquet femenino",
        predictionCost: 75,
        commissionPercentage: 8,
        maxParticipants: 200,
        startDate: "2024-04-01",
        endDate: "2024-07-31",
        statusId: "2",
        statusName: "Programado",
        isActive: true,
        createdAt: "2024-03-01",
        participantsCount: 89,
        teamsCount: 8,
        admins: ["admin3@example.com"],
      },
    ])
  }, [leagueId])

  // Mock admin search
  const searchAdmins = async (query: string) => {
    if (query.length < 2) {
      setAdminSearchResults([])
      return
    }

    const mockUsers: User[] = [
      { id: "1", name: "Juan Pérez", email: "juan.perez@example.com", avatar: "/juan.jpg" },
      { id: "2", name: "María García", email: "maria.garcia@example.com", avatar: "/portrait-thoughtful-woman.png" },
      { id: "3", name: "Carlos López", email: "carlos.lopez@example.com", avatar: "/portrait-carlos.png" },
      { id: "4", name: "Ana Martínez", email: "ana.martinez@example.com", avatar: "/ana-abstract-geometric.png" },
    ]

    const filtered = mockUsers.filter(
      (user) =>
        user.name.toLowerCase().includes(query.toLowerCase()) || user.email.toLowerCase().includes(query.toLowerCase()),
    )

    setAdminSearchResults(filtered)
  }

  // League handlers
  const handleEditLeague = () => {
    if (league) {
      setLeagueForm({
        id: league.id,
        name: league.name,
        description: league.description || "",
        logoUrl: league.logoUrl || "",
        website: league.website || "",
        contactEmail: league.contactEmail || "",
        contactPhone: league.contactPhone || "",
        address: league.address || "",
        region: league.region || "",
        country: league.country || "",
        isActive: league.isActive,
      })
      setIsLeagueModalOpen(true)
    }
  }

  const handleSaveLeague = () => {
    if (league) {
      setLeague({ ...league, ...leagueForm })
    }
    setIsLeagueModalOpen(false)
  }

  const handleDeleteLeague = () => {
    // Soft delete - set isActive to false
    if (league) {
      setLeague({ ...league, isActive: false })
    }
  }

  // Tournament handlers
  const handleCreateTournament = () => {
    setTournamentForm({
      id: "",
      leagueId: leagueId,
      sportId: "",
      name: "",
      description: "",
      predictionCost: 0,
      commissionPercentage: 0,
      maxParticipants: undefined,
      startDate: undefined,
      endDate: undefined,
      statusId: "",
      isActive: true,
      admins: [],
    })
    setIsTournamentModalOpen(true)
  }

  const handleSaveTournament = () => {
    const newTournament: Tournament = {
      ...tournamentForm,
      id: Date.now().toString(),
      startDate: tournamentForm.startDate?.toISOString() || "",
      endDate: tournamentForm.endDate?.toISOString(),
      leagueName: league?.name || "",
      sportName: sports.find((s) => s.id === tournamentForm.sportId)?.name || "",
      statusName: statuses.find((s) => s.id === tournamentForm.statusId)?.name || "",
      createdAt: new Date().toISOString(),
      participantsCount: 0,
      teamsCount: 0,
    }
    setTournaments((prev) => [...prev, newTournament])
    setIsTournamentModalOpen(false)
  }

  const handleAddAdmin = (user: User) => {
    if (!tournamentForm.admins.includes(user.email)) {
      setTournamentForm((prev) => ({
        ...prev,
        admins: [...prev.admins, user.email],
      }))
    }
    setAdminSearch("")
    setAdminSearchResults([])
    setIsAdminSearchOpen(false)
  }

  const handleRemoveAdmin = (email: string) => {
    setTournamentForm((prev) => ({
      ...prev,
      admins: prev.admins.filter((admin) => admin !== email),
    }))
  }

  if (!league) {
    return <div>Cargando...</div>
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4">
              <Link href="/superadmin">
                <Button variant="ghost" size="sm">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Volver
                </Button>
              </Link>
              <div className="flex items-center space-x-2">
                <Building className="h-8 w-8 text-blue-600" />
                <span className="text-2xl font-bold text-gray-900">{league.name}</span>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <Badge variant={league.isActive ? "default" : "secondary"}>
                {league.isActive ? "Activa" : "Inactiva"}
              </Badge>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* League Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Torneos</CardTitle>
              <Trophy className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{league.tournamentsCount}</div>
              <p className="text-xs text-muted-foreground">
                {tournaments.filter((t) => t.statusId === "3").length} activos
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Participantes</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{league.totalParticipants}</div>
              <p className="text-xs text-muted-foreground">En todos los torneos</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Recaudación Total</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">${league.totalRevenue.toLocaleString()}</div>
              <p className="text-xs text-muted-foreground">Histórico</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Acciones</CardTitle>
              <Edit className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="flex space-x-2">
                <Button variant="outline" size="sm" onClick={handleEditLeague}>
                  <Edit className="h-4 w-4 mr-1" />
                  Editar
                </Button>
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="outline" size="sm">
                      <Trash2 className="h-4 w-4 mr-1" />
                      Eliminar
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>¿Eliminar liga?</AlertDialogTitle>
                      <AlertDialogDescription>
                        Esta acción desactivará la liga "{league.name}". Los torneos existentes no se verán afectados.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancelar</AlertDialogCancel>
                      <AlertDialogAction onClick={handleDeleteLeague}>Eliminar</AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Tournaments Section */}
        <Card>
          <CardHeader>
            <div className="flex justify-between items-center">
              <div>
                <CardTitle>Torneos de la Liga</CardTitle>
                <CardDescription>Gestiona los torneos de esta liga</CardDescription>
              </div>
              <Button onClick={handleCreateTournament}>
                <Plus className="h-4 w-4 mr-2" />
                Nuevo Torneo
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Torneo</TableHead>
                  <TableHead>Deporte</TableHead>
                  <TableHead>Participantes</TableHead>
                  <TableHead>Estado</TableHead>
                  <TableHead>Fecha Inicio</TableHead>
                  <TableHead>Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {tournaments.map((tournament) => (
                  <TableRow key={tournament.id}>
                    <TableCell>
                      <div>
                        <div className="font-medium">{tournament.name}</div>
                        <div className="text-sm text-gray-500">${tournament.predictionCost} por predicción</div>
                      </div>
                    </TableCell>
                    <TableCell>{tournament.sportName}</TableCell>
                    <TableCell>
                      {tournament.participantsCount}
                      {tournament.maxParticipants && ` / ${tournament.maxParticipants}`}
                    </TableCell>
                    <TableCell>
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
                    </TableCell>
                    <TableCell>{format(new Date(tournament.startDate), "dd/MM/yyyy", { locale: es })}</TableCell>
                    <TableCell>
                      <Link href={`/superadmin/torneo/${tournament.id}`}>
                        <Button variant="outline" size="sm">
                          <Eye className="h-4 w-4 mr-1" />
                          Administrar
                        </Button>
                      </Link>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>

      {/* League Edit Modal */}
      <Dialog open={isLeagueModalOpen} onOpenChange={setIsLeagueModalOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Editar Liga</DialogTitle>
            <DialogDescription>Modifica los datos de la liga</DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="league-name">Nombre *</Label>
              <Input
                id="league-name"
                value={leagueForm.name}
                onChange={(e) => setLeagueForm((prev) => ({ ...prev, name: e.target.value }))}
                placeholder="Nombre de la liga"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="league-region">Región</Label>
              <Input
                id="league-region"
                value={leagueForm.region}
                onChange={(e) => setLeagueForm((prev) => ({ ...prev, region: e.target.value }))}
                placeholder="Región"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsLeagueModalOpen(false)}>
              Cancelar
            </Button>
            <Button onClick={handleSaveLeague} disabled={!leagueForm.name}>
              Guardar Cambios
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Tournament Modal */}
      <Dialog open={isTournamentModalOpen} onOpenChange={setIsTournamentModalOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Nuevo Torneo</DialogTitle>
            <DialogDescription>Completa los datos para crear un nuevo torneo en esta liga</DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="tournament-name">Nombre *</Label>
              <Input
                id="tournament-name"
                value={tournamentForm.name}
                onChange={(e) => setTournamentForm((prev) => ({ ...prev, name: e.target.value }))}
                placeholder="Nombre del torneo"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="tournament-sport">Deporte *</Label>
              <Select
                value={tournamentForm.sportId}
                onValueChange={(value) => setTournamentForm((prev) => ({ ...prev, sportId: value }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Seleccionar deporte" />
                </SelectTrigger>
                <SelectContent>
                  {sports.map((sport) => (
                    <SelectItem key={sport.id} value={sport.id}>
                      {sport.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsTournamentModalOpen(false)}>
              Cancelar
            </Button>
            <Button
              onClick={handleSaveTournament}
              disabled={
                !tournamentForm.name || !tournamentForm.sportId || !tournamentForm.statusId || !tournamentForm.startDate
              }
            >
              Crear Torneo
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
