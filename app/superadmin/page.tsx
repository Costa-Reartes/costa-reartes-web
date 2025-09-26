"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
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
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Calendar } from "@/components/ui/calendar"
import {
  CalendarIcon,
  ChevronsUpDown,
  Edit,
  Plus,
  Search,
  Trash2,
  Trophy,
  Users,
  Building,
  Shield,
  Globe,
} from "lucide-react"
import { format } from "date-fns"
import { es } from "date-fns/locale"
import { cn } from "@/lib/utils"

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

interface Team {
  id: string
  name: string
  tournamentId: string
  tournamentName: string
  shortName?: string
  logoUrl?: string
  city?: string
  foundedYear?: number
  stadium?: string
  isActive: boolean
  createdAt: string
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

export default function SuperAdminPage() {
  const [activeTab, setActiveTab] = useState("leagues")
  const [leagues, setLeagues] = useState<League[]>([])
  const [tournaments, setTournaments] = useState<Tournament[]>([])
  const [teams, setTeams] = useState<Team[]>([])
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
  const [isEditingLeague, setIsEditingLeague] = useState(false)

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
  const [isEditingTournament, setIsEditingTournament] = useState(false)
  const [adminSearch, setAdminSearch] = useState("")
  const [adminSearchResults, setAdminSearchResults] = useState<User[]>([])
  const [isAdminSearchOpen, setIsAdminSearchOpen] = useState(false)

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
    // Mock leagues
    setLeagues([
      {
        id: "1",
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
      },
      {
        id: "2",
        name: "Liga Regional Norte",
        description: "Liga regional del norte",
        logoUrl: "/liga-norte.jpg",
        website: "https://liganorte.com",
        contactEmail: "contacto@liganorte.com",
        contactPhone: "+54 11 8765-4321",
        address: "Calle Norte 456",
        region: "Norte",
        country: "Argentina",
        isActive: true,
        createdAt: "2024-02-01",
        tournamentsCount: 3,
      },
    ])

    // Mock tournaments
    setTournaments([
      {
        id: "1",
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
        admins: ["admin1@example.com", "admin2@example.com"],
      },
      {
        id: "2",
        leagueId: "2",
        leagueName: "Liga Regional Norte",
        sportId: "3",
        sportName: "Vóley",
        name: "Vóley Femenino Segunda División",
        description: "Torneo de vóley femenino",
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

    // Mock teams
    setTeams([
      {
        id: "1",
        name: "Club Atlético Central",
        tournamentId: "1",
        tournamentName: "Fútbol Masculino Primera División",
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
        tournamentId: "1",
        tournamentName: "Fútbol Masculino Primera División",
        shortName: "DN",
        logoUrl: "/deportivo-norte.jpg",
        city: "Córdoba",
        foundedYear: 1935,
        stadium: "Estadio Norte",
        isActive: true,
        createdAt: "2024-02-21",
      },
    ])
  }, [])

  // Mock admin search
  const searchAdmins = async (query: string) => {
    if (query.length < 2) {
      setAdminSearchResults([])
      return
    }

    // Mock search results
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
  const handleCreateLeague = () => {
    setLeagueForm({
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
    setIsEditingLeague(false)
    setIsLeagueModalOpen(true)
  }

  const handleEditLeague = (league: League) => {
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
    setIsEditingLeague(true)
    setIsLeagueModalOpen(true)
  }

  const handleSaveLeague = () => {
    if (isEditingLeague) {
      setLeagues((prev) => prev.map((league) => (league.id === leagueForm.id ? { ...league, ...leagueForm } : league)))
    } else {
      const newLeague: League = {
        ...leagueForm,
        id: Date.now().toString(),
        createdAt: new Date().toISOString(),
        tournamentsCount: 0,
      }
      setLeagues((prev) => [...prev, newLeague])
    }
    setIsLeagueModalOpen(false)
  }

  const handleDeleteLeague = (id: string) => {
    setLeagues((prev) => prev.filter((league) => league.id !== id))
  }

  // Tournament handlers
  const handleCreateTournament = () => {
    setTournamentForm({
      id: "",
      leagueId: "",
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
    setIsEditingTournament(false)
    setIsTournamentModalOpen(true)
  }

  const handleEditTournament = (tournament: Tournament) => {
    setTournamentForm({
      id: tournament.id,
      leagueId: tournament.leagueId,
      sportId: tournament.sportId,
      name: tournament.name,
      description: tournament.description || "",
      predictionCost: tournament.predictionCost,
      commissionPercentage: tournament.commissionPercentage,
      maxParticipants: tournament.maxParticipants,
      startDate: new Date(tournament.startDate),
      endDate: tournament.endDate ? new Date(tournament.endDate) : undefined,
      statusId: tournament.statusId,
      isActive: tournament.isActive,
      admins: tournament.admins,
    })
    setIsEditingTournament(true)
    setIsTournamentModalOpen(true)
  }

  const handleSaveTournament = () => {
    if (isEditingTournament) {
      setTournaments((prev) =>
        prev.map((tournament) =>
          tournament.id === tournamentForm.id
            ? {
                ...tournament,
                ...tournamentForm,
                startDate: tournamentForm.startDate?.toISOString() || "",
                endDate: tournamentForm.endDate?.toISOString(),
                leagueName: leagues.find((l) => l.id === tournamentForm.leagueId)?.name || "",
                sportName: sports.find((s) => s.id === tournamentForm.sportId)?.name || "",
                statusName: statuses.find((s) => s.id === tournamentForm.statusId)?.name || "",
              }
            : tournament,
        ),
      )
    } else {
      const newTournament: Tournament = {
        ...tournamentForm,
        id: Date.now().toString(),
        startDate: tournamentForm.startDate?.toISOString() || "",
        endDate: tournamentForm.endDate?.toISOString(),
        leagueName: leagues.find((l) => l.id === tournamentForm.leagueId)?.name || "",
        sportName: sports.find((s) => s.id === tournamentForm.sportId)?.name || "",
        statusName: statuses.find((s) => s.id === tournamentForm.statusId)?.name || "",
        createdAt: new Date().toISOString(),
        participantsCount: 0,
        teamsCount: 0,
      }
      setTournaments((prev) => [...prev, newTournament])
    }
    setIsTournamentModalOpen(false)
  }

  const handleDeleteTournament = (id: string) => {
    setTournaments((prev) => prev.filter((tournament) => tournament.id !== id))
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

  // Team handlers
  const handleCreateTeam = () => {
    setTeamForm({
      id: "",
      name: "",
      tournamentId: "",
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
      setTeams((prev) =>
        prev.map((team) =>
          team.id === teamForm.id
            ? {
                ...team,
                ...teamForm,
                tournamentName: tournaments.find((t) => t.id === teamForm.tournamentId)?.name || "",
              }
            : team,
        ),
      )
    } else {
      const newTeam: Team = {
        ...teamForm,
        id: Date.now().toString(),
        tournamentName: tournaments.find((t) => t.id === teamForm.tournamentId)?.name || "",
        createdAt: new Date().toISOString(),
      }
      setTeams((prev) => [...prev, newTeam])
    }
    setIsTeamModalOpen(false)
  }

  const handleDeleteTeam = (id: string) => {
    setTeams((prev) => prev.filter((team) => team.id !== id))
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-2">
              <Shield className="h-8 w-8 text-red-600" />
              <span className="text-2xl font-bold text-gray-900">SuperAdmin</span>
            </div>
            <div className="flex items-center space-x-4">
              <Badge variant="secondary" className="bg-red-100 text-red-800">
                Administrador Principal
              </Badge>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Ligas</CardTitle>
              <Building className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{leagues.length}</div>
              <p className="text-xs text-muted-foreground">{leagues.filter((l) => l.isActive).length} activas</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Torneos</CardTitle>
              <Trophy className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{tournaments.length}</div>
              <p className="text-xs text-muted-foreground">
                {tournaments.filter((t) => t.statusId === "3").length} activos
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Equipos</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{teams.length}</div>
              <p className="text-xs text-muted-foreground">{teams.filter((t) => t.isActive).length} activos</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Participantes</CardTitle>
              <Globe className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{tournaments.reduce((sum, t) => sum + t.participantsCount, 0)}</div>
              <p className="text-xs text-muted-foreground">En todos los torneos</p>
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="leagues">Ligas</TabsTrigger>
            <TabsTrigger value="tournaments">Torneos</TabsTrigger>
            <TabsTrigger value="teams">Equipos</TabsTrigger>
          </TabsList>

          {/* Leagues Tab */}
          <TabsContent value="leagues" className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold">Gestión de Ligas</h2>
              <Button onClick={handleCreateLeague}>
                <Plus className="h-4 w-4 mr-2" />
                Nueva Liga
              </Button>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Ligas Registradas</CardTitle>
                <CardDescription>Administra todas las ligas deportivas del sistema</CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Liga</TableHead>
                      <TableHead>Región</TableHead>
                      <TableHead>Torneos</TableHead>
                      <TableHead>Estado</TableHead>
                      <TableHead>Creada</TableHead>
                      <TableHead>Acciones</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {leagues.map((league) => (
                      <TableRow key={league.id}>
                        <TableCell>
                          <div className="flex items-center space-x-3">
                            <img
                              src={league.logoUrl || "/placeholder.svg"}
                              alt={league.name}
                              className="h-8 w-8 rounded-full"
                            />
                            <div>
                              <div className="font-medium">{league.name}</div>
                              <div className="text-sm text-gray-500">{league.description}</div>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          {league.region}, {league.country}
                        </TableCell>
                        <TableCell>{league.tournamentsCount}</TableCell>
                        <TableCell>
                          <Badge variant={league.isActive ? "default" : "secondary"}>
                            {league.isActive ? "Activa" : "Inactiva"}
                          </Badge>
                        </TableCell>
                        <TableCell>{format(new Date(league.createdAt), "dd/MM/yyyy", { locale: es })}</TableCell>
                        <TableCell>
                          <div className="flex items-center space-x-2">
                            <Button variant="outline" size="sm" onClick={() => handleEditLeague(league)}>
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
                                  <AlertDialogTitle>¿Eliminar liga?</AlertDialogTitle>
                                  <AlertDialogDescription>
                                    Esta acción no se puede deshacer. Se eliminará permanentemente la liga "
                                    {league.name}".
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>Cancelar</AlertDialogCancel>
                                  <AlertDialogAction onClick={() => handleDeleteLeague(league.id)}>
                                    Eliminar
                                  </AlertDialogAction>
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
          </TabsContent>

          {/* Tournaments Tab */}
          <TabsContent value="tournaments" className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold">Gestión de Torneos</h2>
              <Button onClick={handleCreateTournament}>
                <Plus className="h-4 w-4 mr-2" />
                Nuevo Torneo
              </Button>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Torneos Registrados</CardTitle>
                <CardDescription>Administra todos los torneos del sistema</CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Torneo</TableHead>
                      <TableHead>Liga</TableHead>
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
                        <TableCell>{tournament.leagueName}</TableCell>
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
                          <div className="flex items-center space-x-2">
                            <Button variant="outline" size="sm" onClick={() => handleEditTournament(tournament)}>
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
                                  <AlertDialogTitle>¿Eliminar torneo?</AlertDialogTitle>
                                  <AlertDialogDescription>
                                    Esta acción no se puede deshacer. Se eliminará permanentemente el torneo "
                                    {tournament.name}".
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>Cancelar</AlertDialogCancel>
                                  <AlertDialogAction onClick={() => handleDeleteTournament(tournament.id)}>
                                    Eliminar
                                  </AlertDialogAction>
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
          </TabsContent>

          {/* Teams Tab */}
          <TabsContent value="teams" className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold">Gestión de Equipos</h2>
              <Button onClick={handleCreateTeam}>
                <Plus className="h-4 w-4 mr-2" />
                Nuevo Equipo
              </Button>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Equipos Registrados</CardTitle>
                <CardDescription>Administra todos los equipos por torneo</CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Equipo</TableHead>
                      <TableHead>Torneo</TableHead>
                      <TableHead>Ciudad</TableHead>
                      <TableHead>Fundado</TableHead>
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
                              className="h-8 w-8 rounded-full"
                            />
                            <div>
                              <div className="font-medium">{team.name}</div>
                              <div className="text-sm text-gray-500">{team.shortName}</div>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>{team.tournamentName}</TableCell>
                        <TableCell>{team.city}</TableCell>
                        <TableCell>{team.foundedYear}</TableCell>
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
                                    Esta acción no se puede deshacer. Se eliminará permanentemente el equipo "
                                    {team.name}".
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>Cancelar</AlertDialogCancel>
                                  <AlertDialogAction onClick={() => handleDeleteTeam(team.id)}>
                                    Eliminar
                                  </AlertDialogAction>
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
          </TabsContent>
        </Tabs>
      </div>

      {/* League Modal */}
      <Dialog open={isLeagueModalOpen} onOpenChange={setIsLeagueModalOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{isEditingLeague ? "Editar Liga" : "Nueva Liga"}</DialogTitle>
            <DialogDescription>
              {isEditingLeague ? "Modifica los datos de la liga" : "Completa los datos para crear una nueva liga"}
            </DialogDescription>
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
            <div className="col-span-2 space-y-2">
              <Label htmlFor="league-description">Descripción</Label>
              <Textarea
                id="league-description"
                value={leagueForm.description}
                onChange={(e) => setLeagueForm((prev) => ({ ...prev, description: e.target.value }))}
                placeholder="Descripción de la liga"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="league-website">Sitio Web</Label>
              <Input
                id="league-website"
                value={leagueForm.website}
                onChange={(e) => setLeagueForm((prev) => ({ ...prev, website: e.target.value }))}
                placeholder="https://..."
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="league-email">Email de Contacto</Label>
              <Input
                id="league-email"
                type="email"
                value={leagueForm.contactEmail}
                onChange={(e) => setLeagueForm((prev) => ({ ...prev, contactEmail: e.target.value }))}
                placeholder="contacto@liga.com"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="league-phone">Teléfono</Label>
              <Input
                id="league-phone"
                value={leagueForm.contactPhone}
                onChange={(e) => setLeagueForm((prev) => ({ ...prev, contactPhone: e.target.value }))}
                placeholder="+54 11 1234-5678"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="league-country">País</Label>
              <Input
                id="league-country"
                value={leagueForm.country}
                onChange={(e) => setLeagueForm((prev) => ({ ...prev, country: e.target.value }))}
                placeholder="País"
              />
            </div>
            <div className="col-span-2 space-y-2">
              <Label htmlFor="league-address">Dirección</Label>
              <Input
                id="league-address"
                value={leagueForm.address}
                onChange={(e) => setLeagueForm((prev) => ({ ...prev, address: e.target.value }))}
                placeholder="Dirección completa"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsLeagueModalOpen(false)}>
              Cancelar
            </Button>
            <Button onClick={handleSaveLeague} disabled={!leagueForm.name}>
              {isEditingLeague ? "Guardar Cambios" : "Crear Liga"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Tournament Modal */}
      <Dialog open={isTournamentModalOpen} onOpenChange={setIsTournamentModalOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{isEditingTournament ? "Editar Torneo" : "Nuevo Torneo"}</DialogTitle>
            <DialogDescription>
              {isEditingTournament ? "Modifica los datos del torneo" : "Completa los datos para crear un nuevo torneo"}
            </DialogDescription>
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
              <Label htmlFor="tournament-league">Liga *</Label>
              <Select
                value={tournamentForm.leagueId}
                onValueChange={(value) => setTournamentForm((prev) => ({ ...prev, leagueId: value }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Seleccionar liga" />
                </SelectTrigger>
                <SelectContent>
                  {leagues
                    .filter((l) => l.isActive)
                    .map((league) => (
                      <SelectItem key={league.id} value={league.id}>
                        {league.name}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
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
            <div className="space-y-2">
              <Label htmlFor="tournament-status">Estado *</Label>
              <Select
                value={tournamentForm.statusId}
                onValueChange={(value) => setTournamentForm((prev) => ({ ...prev, statusId: value }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Seleccionar estado" />
                </SelectTrigger>
                <SelectContent>
                  {statuses.map((status) => (
                    <SelectItem key={status.id} value={status.id}>
                      {status.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="col-span-2 space-y-2">
              <Label htmlFor="tournament-description">Descripción</Label>
              <Textarea
                id="tournament-description"
                value={tournamentForm.description}
                onChange={(e) => setTournamentForm((prev) => ({ ...prev, description: e.target.value }))}
                placeholder="Descripción del torneo"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="tournament-cost">Costo por Predicción *</Label>
              <Input
                id="tournament-cost"
                type="number"
                min="0"
                step="0.01"
                value={tournamentForm.predictionCost}
                onChange={(e) =>
                  setTournamentForm((prev) => ({ ...prev, predictionCost: Number.parseFloat(e.target.value) || 0 }))
                }
                placeholder="0.00"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="tournament-commission">Comisión (%)</Label>
              <Input
                id="tournament-commission"
                type="number"
                min="0"
                max="100"
                step="0.1"
                value={tournamentForm.commissionPercentage}
                onChange={(e) =>
                  setTournamentForm((prev) => ({
                    ...prev,
                    commissionPercentage: Number.parseFloat(e.target.value) || 0,
                  }))
                }
                placeholder="0.0"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="tournament-max-participants">Máximo Participantes</Label>
              <Input
                id="tournament-max-participants"
                type="number"
                min="1"
                value={tournamentForm.maxParticipants || ""}
                onChange={(e) =>
                  setTournamentForm((prev) => ({
                    ...prev,
                    maxParticipants: e.target.value ? Number.parseInt(e.target.value) : undefined,
                  }))
                }
                placeholder="Sin límite"
              />
            </div>
            <div className="space-y-2">
              <Label>Fecha de Inicio *</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full justify-start text-left font-normal",
                      !tournamentForm.startDate && "text-muted-foreground",
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {tournamentForm.startDate
                      ? format(tournamentForm.startDate, "PPP", { locale: es })
                      : "Seleccionar fecha"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar
                    mode="single"
                    selected={tournamentForm.startDate}
                    onSelect={(date) => setTournamentForm((prev) => ({ ...prev, startDate: date }))}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>
            <div className="space-y-2">
              <Label>Fecha de Fin</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full justify-start text-left font-normal",
                      !tournamentForm.endDate && "text-muted-foreground",
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {tournamentForm.endDate
                      ? format(tournamentForm.endDate, "PPP", { locale: es })
                      : "Seleccionar fecha"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar
                    mode="single"
                    selected={tournamentForm.endDate}
                    onSelect={(date) => setTournamentForm((prev) => ({ ...prev, endDate: date }))}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>
            <div className="col-span-2 space-y-2">
              <Label>Administradores</Label>
              <div className="space-y-2">
                <Popover open={isAdminSearchOpen} onOpenChange={setIsAdminSearchOpen}>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      role="combobox"
                      aria-expanded={isAdminSearchOpen}
                      className="w-full justify-between bg-transparent"
                    >
                      <Search className="mr-2 h-4 w-4" />
                      Buscar usuario por email o nombre...
                      <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-full p-0">
                    <Command>
                      <CommandInput
                        placeholder="Buscar usuario..."
                        value={adminSearch}
                        onValueChange={(value) => {
                          setAdminSearch(value)
                          searchAdmins(value)
                        }}
                      />
                      <CommandList>
                        <CommandEmpty>No se encontraron usuarios.</CommandEmpty>
                        <CommandGroup>
                          {adminSearchResults.map((user) => (
                            <CommandItem key={user.id} value={user.email} onSelect={() => handleAddAdmin(user)}>
                              <div className="flex items-center space-x-2">
                                <img
                                  src={user.avatar || "/placeholder.svg"}
                                  alt={user.name}
                                  className="h-6 w-6 rounded-full"
                                />
                                <div>
                                  <div className="font-medium">{user.name}</div>
                                  <div className="text-sm text-gray-500">{user.email}</div>
                                </div>
                              </div>
                            </CommandItem>
                          ))}
                        </CommandGroup>
                      </CommandList>
                    </Command>
                  </PopoverContent>
                </Popover>
                {tournamentForm.admins.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {tournamentForm.admins.map((email) => (
                      <Badge key={email} variant="secondary" className="flex items-center gap-1">
                        {email}
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-4 w-4 p-0 hover:bg-transparent"
                          onClick={() => handleRemoveAdmin(email)}
                        >
                          ×
                        </Button>
                      </Badge>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsTournamentModalOpen(false)}>
              Cancelar
            </Button>
            <Button
              onClick={handleSaveTournament}
              disabled={
                !tournamentForm.name ||
                !tournamentForm.leagueId ||
                !tournamentForm.sportId ||
                !tournamentForm.statusId ||
                !tournamentForm.startDate
              }
            >
              {isEditingTournament ? "Guardar Cambios" : "Crear Torneo"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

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
              <Label htmlFor="team-tournament">Torneo *</Label>
              <Select
                value={teamForm.tournamentId}
                onValueChange={(value) => setTeamForm((prev) => ({ ...prev, tournamentId: value }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Seleccionar torneo" />
                </SelectTrigger>
                <SelectContent>
                  {tournaments
                    .filter((t) => t.isActive)
                    .map((tournament) => (
                      <SelectItem key={tournament.id} value={tournament.id}>
                        {tournament.name} - {tournament.leagueName}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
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
            <Button onClick={handleSaveTeam} disabled={!teamForm.name || !teamForm.tournamentId}>
              {isEditingTeam ? "Guardar Cambios" : "Crear Equipo"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
