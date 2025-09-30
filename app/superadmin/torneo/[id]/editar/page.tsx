"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { ArrowLeft, X, Search, Loader2 } from "lucide-react"
import Link from "next/link"
import { useParams, useRouter } from "next/navigation"

interface Sport {
  id: string
  name: string
}

interface League {
  id: string
  name: string
}

interface User {
  id: string
  name: string
  email: string
  avatar?: string
}

interface Tournament {
  id: string;
  name: string;
  league: {
    id: string;
    name: string;
  };
  sport: {
    id: string;
    name: string;
  };
  description?: string;
  predictionCost: number;
  commissionPercentage: number;
  startDate: string; // ISO
  endDate?: string; // ISO
  status: {
    id: string;
    name: string;
  };
  isActive: boolean;
  createdAt: string;
  currentParticipants: number;
  teams_count: number;
  admins: string[];
}

export default function EditTournamentPage() {
  const params = useParams()
  const tournamentId = params.id as string
  const router = useRouter()

  const [isLoading, setIsLoading] = useState(true)
  const [sports, setSports] = useState<Sport[]>([])
  const [leagues, setLeagues] = useState<League[]>([])
  const [searchEmail, setSearchEmail] = useState("")
  const [searchResults, setSearchResults] = useState<User[]>([])
  const [isSearching, setIsSearching] = useState(false)

  const [formData, setFormData] = useState({
    leagueId: "",
    sportId: "",
    name: "",
    description: "",
    predictionCost: 0,
    commissionPercentage: 0,
    startDate: "",
    endDate: "",
    adminIds: [] as string[],
  })

  const [selectedAdmins, setSelectedAdmins] = useState<User[]>([])

  // Mock fetch tournament data
  useEffect(() => {
    const fetchTournament = async () => {
      setIsLoading(true)
      // Simulate API call
      setTimeout(() => {
        const mockTournament: Tournament = {
          id: tournamentId,
          name: "Fútbol Masculino Primera División",
          league: {
            id: "1",
            name: "Liga Deportiva del Sur",
          },
          sport: {
            id: "1",
            name: "Fútbol",
          },
          description: "Torneo principal de fútbol masculino",
          predictionCost: 100,
          commissionPercentage: 10,
          startDate: "2024-03-01",
          endDate: "2024-06-30",
          status: {
            id: "3",
            name: "Activo",
          },
          isActive: true,
          createdAt: "2024-02-15",
          currentParticipants: 156,
          teams_count: 12,
          admins: ["admin1@example.com", "admin2@example.com"],
        }

        setFormData({
          leagueId: mockTournament.league.id,
          sportId: mockTournament.sport.id,
          name: mockTournament.name,
          description: mockTournament.description || "",
          predictionCost: mockTournament.predictionCost,
          commissionPercentage: mockTournament.commissionPercentage,
          startDate: mockTournament.startDate,
          endDate: mockTournament.endDate || "",
          adminIds: mockTournament.admins,
        })

        // Mock admin users
        const mockAdmins: User[] = [
          {
            id: "1",
            name: "Admin Uno",
            email: "admin1@example.com",
            avatar: "/juan.jpg",
          },
          {
            id: "2",
            name: "Admin Dos",
            email: "admin2@example.com",
            avatar: "/portrait-thoughtful-woman.png",
          },
        ]
        setSelectedAdmins(mockAdmins)

        setIsLoading(false)
      }, 1000)
    }

    fetchTournament()
  }, [tournamentId])

  // Mock fetch sports and leagues
  useEffect(() => {
    setSports([
      { id: "1", name: "Fútbol" },
      { id: "2", name: "Básquet" },
      { id: "3", name: "Vóley" },
      { id: "4", name: "Tenis" },
    ])

    setLeagues([
      { id: "1", name: "Liga Deportiva del Sur" },
      { id: "2", name: "Liga Deportiva del Norte" },
      { id: "3", name: "Liga Nacional" },
    ])
  }, [])

  // Mock search users by email
  const handleSearchUser = async () => {
    if (!searchEmail.trim()) return

    setIsSearching(true)
    // Simulate API call
    setTimeout(() => {
      const mockUsers: User[] = [
        {
          id: "1",
          name: "Juan Pérez",
          email: "juan@example.com",
          avatar: "/juan.jpg",
        },
        {
          id: "2",
          name: "María García",
          email: "maria@example.com",
          avatar: "/portrait-thoughtful-woman.png",
        },
        {
          id: "3",
          name: "Carlos López",
          email: "carlos@example.com",
          avatar: "/portrait-carlos.png",
        },
      ]

      const results = mockUsers.filter(
        (user) =>
          user.email.toLowerCase().includes(searchEmail.toLowerCase()) ||
          user.name.toLowerCase().includes(searchEmail.toLowerCase()),
      )

      setSearchResults(results)
      setIsSearching(false)
    }, 500)
  }

  const handleSelectAdmin = (user: User) => {
    if (!selectedAdmins.find((admin) => admin.id === user.id)) {
      setSelectedAdmins([...selectedAdmins, user])
      setFormData({
        ...formData,
        adminIds: [...formData.adminIds, user.id],
      })
    }
    setSearchEmail("")
    setSearchResults([])
  }

  const handleRemoveAdmin = (userId: string) => {
    setSelectedAdmins(selectedAdmins.filter((admin) => admin.id !== userId))
    setFormData({
      ...formData,
      adminIds: formData.adminIds.filter((id) => id !== userId),
    })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    // Simulate API call
    console.log("[v0] Updating tournament with data:", formData)

    // Redirect back to tournament page
    router.push(`/superadmin/torneo/${tournamentId}`)
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="flex items-center space-x-2">
          <Loader2 className="h-6 w-6 animate-spin" />
          <span>Cargando datos del torneo...</span>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4">
              <Link href={`/superadmin/torneo/${tournamentId}`}>
                <Button variant="ghost" size="sm">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Volver al Torneo
                </Button>
              </Link>
              <span className="text-2xl font-bold text-gray-900">Editar Torneo</span>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Card>
          <CardHeader>
            <CardTitle>Información del Torneo</CardTitle>
            <CardDescription>Modifica los datos del torneo</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Basic Info */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Nombre del Torneo *</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Ej: Fútbol Masculino Primera División"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="league">Liga *</Label>
                  <Select
                    value={formData.leagueId}
                    onValueChange={(value) => setFormData({ ...formData, leagueId: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Seleccionar liga" />
                    </SelectTrigger>
                    <SelectContent>
                      {leagues.map((league) => (
                        <SelectItem key={league.id} value={league.id}>
                          {league.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="sport">Deporte *</Label>
                <Select
                  value={formData.sportId}
                  onValueChange={(value) => setFormData({ ...formData, sportId: value })}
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
                <Label htmlFor="description">Descripción</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Descripción del torneo"
                  rows={3}
                />
              </div>

              {/* Financial Info */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="predictionCost">Costo por Predicción *</Label>
                  <Input
                    id="predictionCost"
                    type="number"
                    min="0"
                    step="0.01"
                    value={formData.predictionCost}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        predictionCost: Number.parseFloat(e.target.value) || 0,
                      })
                    }
                    placeholder="100"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="commission">Porcentaje de Comisión *</Label>
                  <Input
                    id="commission"
                    type="number"
                    min="0"
                    max="100"
                    step="0.1"
                    value={formData.commissionPercentage}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        commissionPercentage: Number.parseFloat(e.target.value) || 0,
                      })
                    }
                    placeholder="10"
                    required
                  />
                </div>
              </div>

              {/* Dates */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="startDate">Fecha de Inicio *</Label>
                  <Input
                    id="startDate"
                    type="date"
                    value={formData.startDate}
                    onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="endDate">Fecha de Fin</Label>
                  <Input
                    id="endDate"
                    type="date"
                    value={formData.endDate}
                    onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                    min={formData.startDate}
                  />
                </div>
              </div>

              {/* Admin Selection */}
              <div className="space-y-2">
                <Label>Administradores del Torneo</Label>
                <div className="flex space-x-2">
                  <div className="flex-1 relative">
                    <Input
                      value={searchEmail}
                      onChange={(e) => setSearchEmail(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault()
                          handleSearchUser()
                        }
                      }}
                      placeholder="Buscar por email o nombre"
                    />
                    {searchResults.length > 0 && (
                      <div className="absolute z-10 w-full mt-1 bg-white border rounded-md shadow-lg max-h-60 overflow-auto">
                        {searchResults.map((user) => (
                          <div
                            key={user.id}
                            className="p-3 hover:bg-gray-50 cursor-pointer flex items-center space-x-3"
                            onClick={() => handleSelectAdmin(user)}
                          >
                            <img
                              src={user.avatar || "/placeholder.svg"}
                              alt={user.name}
                              className="h-8 w-8 rounded-full"
                            />
                            <div>
                              <div className="font-medium">{user.name}</div>
                              <div className="text-sm text-gray-500">{user.email}</div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                  <Button type="button" onClick={handleSearchUser} disabled={isSearching}>
                    <Search className="h-4 w-4" />
                  </Button>
                </div>

                {/* Selected Admins */}
                {selectedAdmins.length > 0 && (
                  <div className="mt-4 space-y-2">
                    <Label>Administradores seleccionados:</Label>
                    <div className="flex flex-wrap gap-2">
                      {selectedAdmins.map((admin) => (
                        <Badge key={admin.id} variant="secondary" className="flex items-center space-x-2 px-3 py-1">
                          <img
                            src={admin.avatar || "/placeholder.svg"}
                            alt={admin.name}
                            className="h-5 w-5 rounded-full"
                          />
                          <span>{admin.email}</span>
                          <button
                            type="button"
                            onClick={() => handleRemoveAdmin(admin.id)}
                            className="ml-2 hover:text-red-600"
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Submit Buttons */}
              <div className="flex justify-end space-x-4 pt-4">
                <Link href={`/superadmin/torneo/${tournamentId}`}>
                  <Button type="button" variant="outline">
                    Cancelar
                  </Button>
                </Link>
                <Button type="submit" disabled={!formData.name}>
                  Guardar Cambios
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
