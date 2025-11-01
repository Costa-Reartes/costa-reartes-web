"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { AuthenticatedHeader } from "@/components/auth/authenticated-header"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { ArrowLeft, Users } from "lucide-react"
import Link from "next/link"
import { useParams, useRouter } from "next/navigation"

interface Team {
  id: string
  name: string
  tournamentId: string
  shortName: string
  logoUrl: string
  city: string
  foundedYear: number
  stadium: string
  isActive: boolean
}

interface TeamForm {
  name: string
  tournamentId: string
  shortName?: string
  logoUrl?: string
  city?: string
  foundedYear?: number
  stadium?: string
  isActive?: boolean
}

export default function EditTeamPage() {
  const params = useParams()
  const tournamentId = params.tournamentId as string
  const teamId = params.teamId as string
  const router = useRouter()

  const [teamForm, setTeamForm] = useState<TeamForm>({
    name: "",
    tournamentId,
    shortName: "",
    logoUrl: "",
    city: "",
    foundedYear: 1800,
    stadium: "",
  })

  const [isLoading, setIsLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    const fetchTeam = async () => {
      setIsLoading(true)
      const res = await fetch(`http://localhost:4000/team/${teamId}`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("auth_token")}`,
        },
      })
      const data: Team = await res.json()

      setTeamForm({
        name: data.name,
        tournamentId,
        shortName: data.shortName,
        logoUrl: data.logoUrl,
        city: data.city,
        foundedYear: 1800,
        stadium: data.stadium,
      })
      setIsLoading(false)
    }

    fetchTeam()
  }, [teamId])

  const handleSaveTeam = async () => {
    setIsSubmitting(true)

    await fetch(`http://localhost:4000/team/${teamId}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${localStorage.getItem("auth_token")}`,
      },
      body: JSON.stringify(teamForm),
    })

    setIsSubmitting(false)
    router.push(`/superadmin/torneo/${tournamentId}`)
  }

  if (isLoading) {
    return <div>Cargando...</div>
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <AuthenticatedHeader />

      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6">
          <Link href={`/superadmin/torneo/${tournamentId}/equipo/${teamId}`}>
            <Button variant="ghost" size="sm" className="mb-4">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Volver al Equipo
            </Button>
          </Link>
          <div className="flex items-center space-x-3">
            <Users className="h-10 w-10 text-blue-600" />
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                Editar Equipo
              </h1>
              <p className="text-gray-600">Modifica los datos del equipo</p>
            </div>
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Información del Equipo</CardTitle>
            <CardDescription>Actualiza los detalles del equipo</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">
                    Nombre del Equipo <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="name"
                    value={teamForm.name || ""}
                    onChange={(e) =>
                      setTeamForm((prev) => ({ ...prev, name: e.target.value }))
                    }
                    placeholder="Ej: Club Atlético Boca Juniors"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="shortName">Nombre Corto</Label>
                  <Input
                    id="shortName"
                    value={teamForm.shortName || ""}
                    onChange={(e) =>
                      setTeamForm((prev) => ({
                        ...prev,
                        shortName: e.target.value,
                      }))
                    }
                    placeholder="Ej: CABJ"
                  />
                </div>

                <div className="col-span-2 space-y-2">
                  <Label htmlFor="logoUrl">URL del Logo</Label>
                  <Input
                    id="logoUrl"
                    value={teamForm.logoUrl || ""}
                    onChange={(e) =>
                      setTeamForm((prev) => ({
                        ...prev,
                        logoUrl: e.target.value,
                      }))
                    }
                    placeholder="https://ejemplo.com/logo.jpg"
                  />
                  {teamForm.logoUrl && (
                    <div className="mt-2">
                      <p className="text-sm text-gray-500 mb-2">
                        Vista previa:
                      </p>
                      <img
                        src={teamForm.logoUrl || "/placeholder.svg"}
                        alt="Preview del logo"
                        className="h-16 w-16 rounded-full object-cover border-2 border-gray-200"
                        onError={(e) => {
                          e.currentTarget.src = "/placeholder.svg";
                        }}
                      />
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="city">Ciudad</Label>
                  <Input
                    id="city"
                    value={teamForm.city || ""}
                    onChange={(e) =>
                      setTeamForm((prev) => ({ ...prev, city: e.target.value }))
                    }
                    placeholder="Ej: Buenos Aires"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="foundedYear">Año de Fundación</Label>
                  <Input
                    id="foundedYear"
                    type="number"
                    min="1800"
                    max={new Date().getFullYear()}
                    value={teamForm.foundedYear || ""}
                    onChange={(e) =>
                      setTeamForm((prev) => ({
                        ...prev,
                        foundedYear: e.target.value
                          ? Number.parseInt(e.target.value)
                          : 0,
                      }))
                    }
                    placeholder="Ej: 1905"
                  />
                </div>

                <div className="col-span-2 space-y-2">
                  <Label htmlFor="stadium">Estadio</Label>
                  <Input
                    id="stadium"
                    value={teamForm.stadium || ""}
                    onChange={(e) =>
                      setTeamForm((prev) => ({
                        ...prev,
                        stadium: e.target.value,
                      }))
                    }
                    placeholder="Ej: La Bombonera"
                  />
                </div>
              </div>

              <div className="flex justify-end space-x-4">
                <Link
                  href={`/superadmin/torneo/${tournamentId}/equipo/${teamId}`}
                >
                  <Button type="button" variant="outline">
                    Cancelar
                  </Button>
                </Link>
                <Button
                  onClick={handleSaveTeam}
                  disabled={!teamForm.name || isSubmitting}
                >
                  {isSubmitting ? "Guardando..." : "Guardar Cambios"}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
