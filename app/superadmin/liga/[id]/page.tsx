"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { AuthenticatedHeader } from "@/components/auth/authenticated-header";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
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
import {
  ArrowLeft,
  Edit,
  Plus,
  Trash2,
  Trophy,
  Users,
  DollarSign,
} from "lucide-react";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";

// Mock data types
interface League {
  id: string;
  name: string;
  description?: string;
  logoUrl?: string;
  website?: string;
  contactEmail?: string;
  contactPhone?: string;
  address?: string;
  region?: string;
  country?: string;
  isActive: boolean;
  createdAt: string;
  tournamentsCount: number;
  totalParticipants: number;
  totalRevenue: number;
}

enum TournamentStatus {
  UPCOMING = "UPCOMING",
  ACTIVE = "ACTIVE",
  FINISHED = "FINISHED",
}

interface User {
  id: string;
  name: string;
  email: string;
  avatarUrl?: string;
}
export interface Tournament {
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
  startDate?: string; // ISO
  status: TournamentStatus;
  createdAt: string;
  currentParticipants: number;
  teams_count: number;
  admins: User[];
}

export default function LeagueDetailPage() {
  const params = useParams();
  const leagueId = params.id as string;
  const router = useRouter();

  const [league, setLeague] = useState<League | null>(null);
  const [tournaments, setTournaments] = useState<Tournament[]>([]);

  useEffect(() => {
    const fetchLeagues = async () => {
      const res = await fetch(`http://localhost:4000/league/${leagueId}`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("auth_token")}`,
        },
      });
      const data: League = await res.json();
      setLeague(data);
    };

    fetchLeagues();

    const fetchTournamentsByLeague = async () => {
      const res = await fetch(
        `http://localhost:4000/tournament/league/${leagueId}`,
        {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("auth_token")}`,
          },
        }
      );
      const data: Tournament[] = await res.json();
      setTournaments(data);
    };

    fetchTournamentsByLeague();
  }, [leagueId]);

  const handleEditLeague = () => {
    router.push(`/superadmin/liga/${leagueId}/editar`);
  };

  const handleDeleteLeague = () => {
    const fetchDeleteLeague = async () => {
      const res = await fetch(`http://localhost:4000/league/${leagueId}`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("auth_token")}`,
        },
      });
    };

    fetchDeleteLeague();
    router.push(`/superadmin`);
  };

  const handleCreateTournament = () => {
    router.push(`/superadmin/liga/${leagueId}/torneo/crear`);
  };

  const handleTournamentClick = (tournamentId: string) => {
    router.push(`/superadmin/torneo/${tournamentId}`);
  };

  if (!league) {
    return <div>Cargando...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <AuthenticatedHeader />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <Link href="/superadmin">
            <Button variant="ghost" size="sm" className="mb-4">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Volver a SuperAdmin
            </Button>
          </Link>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <img
                src={league.logoUrl || "/placeholder.svg"}
                alt={league.name}
                className="h-12 w-12 rounded-full object-cover"
              />
              <div>
                <h1 className="text-3xl font-bold text-gray-900">
                  {league.name}
                </h1>
                <p className="text-gray-600">
                  {league.description || `${league.region}, ${league.country}`}
                </p>
              </div>
            </div>
            <Badge
              variant={league.isActive ? "default" : "secondary"}
              className="text-sm px-3 py-1"
            >
              {league.isActive ? "Activa" : "Inactiva"}
            </Badge>
          </div>
        </div>

        {/* League Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Torneos</CardTitle>
              <Trophy className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {league.tournamentsCount}
              </div>
              <p className="text-xs text-muted-foreground">
                {
                  tournaments.filter(
                    (t) => t.status === TournamentStatus.ACTIVE
                  ).length
                }{" "}
                activos
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Participantes
              </CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {league.totalParticipants}
              </div>
              <p className="text-xs text-muted-foreground">
                En todos los torneos
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Recaudación Total
              </CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                ${league.totalRevenue.toLocaleString()}
              </div>
              <p className="text-xs text-muted-foreground">Histórico</p>
            </CardContent>
          </Card>
        </div>

        <div className="flex justify-end space-x-4 mb-6">
          <Button variant="outline" onClick={handleEditLeague}>
            <Edit className="h-4 w-4 mr-2" />
            Editar Liga
          </Button>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="outline">
                <Trash2 className="h-4 w-4 mr-2" />
                Eliminar Liga
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>¿Eliminar liga?</AlertDialogTitle>
                <AlertDialogDescription>
                  Esta acción desactivará la liga "{league.name}". Los torneos
                  existentes no se verán afectados.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancelar</AlertDialogCancel>
                <AlertDialogAction onClick={handleDeleteLeague}>
                  Eliminar
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>

        {/* Tournaments Section */}
        <Card>
          <CardHeader>
            <div className="flex justify-between items-center">
              <div>
                <CardTitle>Torneos de la Liga</CardTitle>
                <CardDescription>
                  Gestiona los torneos de esta liga
                </CardDescription>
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
                        <div className="text-sm text-gray-500">
                          ${tournament.predictionCost} por predicción
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>{tournament.sport.name}</TableCell>
                    <TableCell>{tournament.currentParticipants}</TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          tournament.status === TournamentStatus.ACTIVE
                            ? "default"
                            : tournament.status === TournamentStatus.UPCOMING
                            ? "secondary"
                            : tournament.status === TournamentStatus.FINISHED
                            ? "outline"
                            : "destructive"
                        }
                      >
                        {tournament.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {tournament.startDate
                        ? format(new Date(tournament.startDate), "dd/MM/yyyy", {
                            locale: es,
                          })
                        : "N/A"}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
