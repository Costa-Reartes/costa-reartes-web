"use client"

import { ProtectedRoute } from "@/components/auth/protected-route"
import { AuthenticatedHeader } from "@/components/auth/authenticated-header"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Loader2, Trophy } from "lucide-react"
import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"

interface AdminTournament {
  id: string
  tournamentName: string
  leagueName: string
  status: string
  currentParticipants: number
}

export default function AdminDashboard() {
  const router = useRouter()
  const [adminTournaments, setAdminTournaments] = useState<AdminTournament[]>([])
  const [isLoadingPage, setIsLoadingPage] = useState(true)

  const fetchAdminTournaments = async () => {
    setIsLoadingPage(true)

    try {
      const tournamentsResponse = await fetch("http://localhost:4000/tournament/admin", {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("auth_token")}`,
        },
      })

      if (!tournamentsResponse.ok) throw new Error("Error al cargar torneos")

      const tournaments: AdminTournament[] = await tournamentsResponse.json()
      console.log("Fetched admin tournaments:", tournaments)

      setAdminTournaments(tournaments)
    } catch (error) {
      console.error("Error fetching tournaments:", error)
    } finally {
      setIsLoadingPage(false)
    }
  }

  useEffect(() => {
    fetchAdminTournaments()
  }, [])

  const handleTournamentClick = (tournamentId: string) => {
    router.push(`/admin/tournament/${tournamentId}`)
  }

  if (isLoadingPage) {
    return (
      <ProtectedRoute>
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
          <div className="flex flex-col items-center gap-4 text-gray-600">
            <Loader2 className="h-8 w-8 animate-spin" />
            <p>Cargando panel de administración...</p>
          </div>
        </div>
      </ProtectedRoute>
    )
  }

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-gray-50">
        <AuthenticatedHeader />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Welcome Section */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Panel de Administración</h1>
            <p className="text-gray-600">Selecciona un torneo para gestionar</p>
          </div>

          {/* Tournaments Grid */}
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {adminTournaments.length === 0 ? (
              <div className="col-span-full text-center py-12">
                <Trophy className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600">No tienes torneos asignados</p>
              </div>
            ) : (
              adminTournaments.map((tournament) => (
                <Card
                  key={tournament.id}
                  className="cursor-pointer transition-all hover:shadow-lg hover:scale-105"
                  onClick={() => handleTournamentClick(tournament.id)}
                >
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <CardTitle className="text-lg font-semibold text-gray-900 mb-1">
                          {tournament.tournamentName}
                        </CardTitle>
                        <CardDescription className="text-gray-600">{tournament.leagueName}</CardDescription>
                      </div>
                      <Badge
                        variant={
                          tournament.status === "ACTIVE"
                            ? "default"
                            : tournament.status === "UPCOMING"
                              ? "secondary"
                              : "outline"
                        }
                      >
                        {tournament.status === "ACTIVE"
                          ? "Activo"
                          : tournament.status === "UPCOMING"
                            ? "Próximo"
                            : "Finalizado"}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center text-sm text-gray-600">
                      <Trophy className="h-4 w-4 mr-2" />
                      {tournament.currentParticipants} participantes
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </div>
      </div>
    </ProtectedRoute>
  )
}
