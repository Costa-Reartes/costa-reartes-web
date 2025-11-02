"use client";

import type React from "react";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ArrowLeft, Users } from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { AuthenticatedHeader } from "@/components/auth/authenticated-header";

interface TeamForm {
  name: string;
  tournamentId: string;
  shortName: string;
  logoUrl: string;
  city: string;
  foundedYear: number;
  stadium: string;
}

export default function CreateTeamPage() {
  const params = useParams();
  const tournamentId = params.tournamentId as string;
  const router = useRouter();

  const [teamForm, setTeamForm] = useState<TeamForm>({
    name: "",
    tournamentId,
    shortName: "",
    logoUrl: "",
    city: "",
    foundedYear: 1800,
    stadium: "",
  });

  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSaveTeam = async () => {
    setIsSubmitting(true);

    await fetch("http://localhost:4000/team", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${localStorage.getItem("auth_token")}`,
      },
      body: JSON.stringify(teamForm),
    });

    setIsSubmitting(false);
    router.push(`/superadmin/torneo/${tournamentId}`);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <AuthenticatedHeader />

      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6">
          <Link href={`/superadmin/torneo/${tournamentId}`}>
            <Button variant="ghost" size="sm" className="mb-4">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Volver al Torneo
            </Button>
          </Link>
          <div className="flex items-center space-x-3">
            <Users className="h-10 w-10 text-blue-600" />
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                Crear Nuevo Equipo
              </h1>
              <p className="text-gray-600">
                Completa los datos para crear un nuevo equipo en el torneo
              </p>
            </div>
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Crear Nuevo Equipo</CardTitle>
            <CardDescription>
              Completa los datos para crear un nuevo equipo en el torneo
            </CardDescription>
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
                    value={teamForm.name}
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
                    value={teamForm.shortName}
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
                    value={teamForm.logoUrl}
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
                    value={teamForm.city}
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
                    value={teamForm.stadium}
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
                <Link href={`/superadmin/torneo/${tournamentId}`}>
                  <Button type="button" variant="outline">
                    Cancelar
                  </Button>
                </Link>
                <Button
                  onClick={handleSaveTeam}
                  disabled={!teamForm.name || isSubmitting}
                >
                  {isSubmitting ? "Creando..." : "Crear Equipo"}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
