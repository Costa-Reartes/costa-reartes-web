"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Plus, Trophy, Users, Building, Shield } from "lucide-react"
import { format } from "date-fns"
import { es } from "date-fns/locale"
import Link from "next/link"
import { useRouter } from "next/navigation"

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

export default function SuperAdminPage() {
  const router = useRouter()
  const [activeTab, setActiveTab] = useState("leagues")
  const [leagues, setLeagues] = useState<League[]>([])
  const [tournaments, setTournaments] = useState<Tournament[]>([])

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
  }, [])

  const handleLeagueClick = (leagueId: string) => {
    router.push(`/superadmin/liga/${leagueId}`)
  }

  const handleTournamentClick = (tournamentId: string) => {
    router.push(`/superadmin/torneo/${tournamentId}`)
  }

  const totalParticipants = tournaments.reduce((sum, t) => sum + t.participantsCount, 0)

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
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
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
              <CardTitle className="text-sm font-medium">Total Participantes</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalParticipants}</div>
              <p className="text-xs text-muted-foreground">En todos los torneos</p>
            </CardContent>
          </Card>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="leagues">Ligas</TabsTrigger>
            <TabsTrigger value="tournaments">Torneos</TabsTrigger>
          </TabsList>

          <TabsContent value="leagues" className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold">Gestión de Ligas</h2>
              <Link href="/superadmin/liga/crear">
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  Nueva Liga
                </Button>
              </Link>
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
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {leagues.map((league) => (
                      <TableRow
                        key={league.id}
                        className="cursor-pointer hover:bg-gray-50"
                        onClick={() => handleLeagueClick(league.id)}
                      >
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
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="tournaments" className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold">Vista de Torneos</h2>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Torneos Registrados</CardTitle>
                <CardDescription>Vista general de todos los torneos del sistema</CardDescription>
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
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {tournaments.map((tournament) => (
                      <TableRow
                        key={tournament.id}
                        className="cursor-pointer hover:bg-gray-50"
                        onClick={() => handleTournamentClick(tournament.id)}
                      >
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
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
