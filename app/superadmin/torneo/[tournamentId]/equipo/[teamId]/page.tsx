"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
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
} from "@/components/ui/alert-dialog";
import { ArrowLeft, Edit, Trash2 } from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";

interface Team {
  name: string;
  id: string;
  tournamentId: string;
  shortName: string;
  logoUrl: string;
  city: string;
  foundedYear: number;
  stadium: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export default function TeamDetailPage() {
  const params = useParams();
  const tournamentId = params.tournamentId as string;
  const teamId = params.teamId as string;
  const router = useRouter();

  const [team, setTeam] = useState<Team | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchTeam = async () => {
      setIsLoading(true);
      const res = await fetch(`http://localhost:4000/team/${teamId}`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("auth_token")}`,
        },
      });
      const data: Team = await res.json();

      setTeam(data);
      setIsLoading(false);
    };

    fetchTeam();
  }, [teamId, tournamentId]);

  const handleDeleteTeam = async () => {
    await fetch(`http://localhost:4000/team/${teamId}`, {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${localStorage.getItem("auth_token")}`,
      },
    });
    router.push(`/superadmin/torneo/${tournamentId}`);
  };

  if (isLoading) {
    return <div>Cargando...</div>;
  }

  if (!team) {
    return <div>Equipo no encontrado</div>;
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
              <div className="flex items-center space-x-3">
                <img
                  src={team.logoUrl || "/placeholder.svg"}
                  alt={team.name}
                  className="h-12 w-12 rounded-full object-cover border-2 border-gray-200"
                />
                <div>
                  <span className="text-2xl font-bold text-gray-900">
                    {team.name}
                  </span>
                  <p className="text-sm text-gray-500">{team.shortName}</p>
                </div>
              </div>
            </div>
            <Badge variant={team.isActive ? "default" : "secondary"}>
              {team.isActive ? "Activo" : "Inactivo"}
            </Badge>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Action Buttons */}
        <div className="flex justify-end space-x-4 mb-6">
          <Link
            href={`/superadmin/torneo/${tournamentId}/equipo/${teamId}/editar`}
          >
            <Button variant="outline">
              <Edit className="h-4 w-4 mr-2" />
              Editar Equipo
            </Button>
          </Link>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="outline">
                <Trash2 className="h-4 w-4 mr-2" />
                Eliminar Equipo
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>¿Eliminar equipo?</AlertDialogTitle>
                <AlertDialogDescription>
                  Esta acción no se puede deshacer. Se eliminará permanentemente
                  el equipo "{team.name}" y todos sus datos asociados.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancelar</AlertDialogCancel>
                <AlertDialogAction onClick={handleDeleteTeam}>
                  Eliminar
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>

        {/* Team Information */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Información General</CardTitle>
              <CardDescription>Datos básicos del equipo</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="text-sm font-medium text-gray-500">
                  Nombre Completo
                </p>
                <p className="text-lg font-semibold">{team.name}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-500">
                  Nombre Corto
                </p>
                <p className="text-lg font-semibold">{team.shortName}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-500">Ciudad</p>
                <p className="text-lg font-semibold">{team.city}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-500">
                  Año de Fundación
                </p>
                <p className="text-lg font-semibold">{team.foundedYear}</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Detalles Adicionales</CardTitle>
              <CardDescription>Información complementaria</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="text-sm font-medium text-gray-500">Estadio</p>
                <p className="text-lg font-semibold">{team.stadium}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-500">Estado</p>
                <Badge variant={team.isActive ? "default" : "secondary"}>
                  {team.isActive ? "Activo" : "Inactivo"}
                </Badge>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-500 mb-2">Logo</p>
                <img
                  src={team.logoUrl || "/placeholder.svg"}
                  alt={team.name}
                  className="h-20 w-20 rounded-full object-cover border-2 border-gray-200"
                />
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
