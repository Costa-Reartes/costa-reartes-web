"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Plus, Trophy, Users, Building, Shield, Eye } from "lucide-react"
import { format } from "date-fns"
import { es } from "date-fns/locale"
import Link from "next/link"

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
  const [activeTab, setActiveTab] = useState("leagues")
  const [leagues, setLeagues] = useState<League[]>([])
  const [tournaments, setTournaments] = useState<Tournament[]>([])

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
    setIsLeagueModalOpen(true)
  }

  const handleSaveLeague = () => {
    const newLeague: League = {
      ...leagueForm,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
      tournamentsCount: 0,
    }
    setLeagues((prev) => [...prev, newLeague])
    setIsLeagueModalOpen(false)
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
                          <Link href={`/superadmin/liga/${league.id}`}>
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
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      <Dialog open={isLeagueModalOpen} onOpenChange={setIsLeagueModalOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Nueva Liga</DialogTitle>
            <DialogDescription>Completa los datos para crear una nueva liga</DialogDescription>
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
              Crear Liga
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
