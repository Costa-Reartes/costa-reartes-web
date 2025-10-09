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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  ArrowLeft,
  Edit,
  Plus,
  Trash2,
  Trophy,
  Users,
  DollarSign,
  Calendar,
  Clock,
  Target,
} from "lucide-react";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { NextCloseTimeCard } from "@/components/ui/next-close-time-card";

// Mock data types
interface User {
  id: string;
  name: string;
  email: string;
  avatarUrl?: string;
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
  admins: User[];
}

interface TournamentStats {
  totalParticipants: number;
  weeklyGrowth: number;
  monthlyRevenue: number;
  revenueGrowth: number;
  predictionCost: number;
  nextCloseTime?: string;
  nextCloseRoundName?: string;
}

interface Team {
  id: string;
  name: string;
  tournamentId: string;
  shortName: string;
  logoUrl: string;
  city: string;
  foundedYear: number;
  stadium: string;
  isActive: boolean;
}

export default function TournamentDetailPage() {
  const params = useParams();
  const tournamentId = params.tournamentId as string;
  const router = useRouter();

  const [isLoading, setIsLoading] = useState(true);
  const [statsData, setStatsData] = useState<TournamentStats>();

  const [tournament, setTournament] = useState<Tournament | null>(null);
  const [teams, setTeams] = useState<Team[]>([]);

  useEffect(() => {
    setIsLoading(true);

    const fetchTournament = async () => {
      const res = await fetch(
        `http://localhost:4000/tournament/${tournamentId}`,
        {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("auth_token")}`,
          },
        }
      );
      const data: Tournament = await res.json();
      setTournament(data);
    };

    const fetchStats = async () => {
      const statsResponse = await fetch(
        `http://localhost:4000/tournament/${tournamentId}/stats`,
        {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("auth_token")}`,
          },
        }
      );
      const stats: TournamentStats = await statsResponse.json();

      setStatsData(stats);
    };

    const fetchTeams = async () => {
      const res = await fetch(
        `http://localhost:4000/team/tournament/${tournamentId}`,
        {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("auth_token")}`,
          },
        }
      );
      const data: Team[] = await res.json();
      setTeams(data);
    };

    fetchTournament();
    fetchStats();
    fetchTeams();

    setIsLoading(false);
  }, [tournamentId]);

  const handleEditTournament = () => {
    router.push(`/superadmin/torneo/${tournamentId}/editar`);
  };

  const handleDeleteTournament = async () => {
    await fetch(`http://localhost:4000/tournament/${tournamentId}`, {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${localStorage.getItem("auth_token")}`,
      },
    });

    if (tournament) {
      router.push(`/superadmin/liga/${tournament.league.id}`);
    }
  };

  const handleTeamClick = (teamId: string) => {
    router.push(`/superadmin/torneo/${tournamentId}/equipo/${teamId}`);
  };

  if (!tournament) {
    return <div>Cargando...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4">
              <Link href={`/superadmin/liga/${tournament.league.id}`}>
                <Button variant="ghost" size="sm">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Volver a Liga
                </Button>
              </Link>
              <div className="flex items-center space-x-2">
                <Trophy className="h-8 w-8 text-green-600" />
                <div>
                  <span className="text-2xl font-bold text-gray-900">
                    {tournament.name}
                  </span>
                  <p className="text-sm text-gray-500">
                    {tournament.league.name}
                  </p>
                </div>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <Badge
                variant={
                  tournament.status.name === "ACTIVE"
                    ? "default"
                    : tournament.status.name === "UPCOMING"
                    ? "secondary"
                    : tournament.status.name === "FINISHED"
                    ? "outline"
                    : "destructive"
                }
              >
                {tournament.status.name}
              </Badge>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Tournament Stats Cards - same as admin dashboard */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
           <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">
                      Participantes Totales
                    </CardTitle>
                    <Users className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">
                      {statsData?.totalParticipants}
                    </div>
                    <p className="text-xs text-muted-foreground">
                      +{statsData?.weeklyGrowth} esta semana
                    </p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">
                      Recaudación Mensual
                    </CardTitle>
                    <DollarSign className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">
                      ${statsData?.monthlyRevenue.toLocaleString()}
                    </div>
                    <p className="text-xs text-muted-foreground">
                      +{statsData?.revenueGrowth}% vs mes anterior
                    </p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">
                      Costo por Predicción
                    </CardTitle>
                    <Target className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">
                      ${statsData?.predictionCost}
                    </div>
                    <p className="text-xs text-muted-foreground">por fecha</p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">
                      Próximo Cierre
                    </CardTitle>
                    <Clock className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <NextCloseTimeCard
                    nextCloseTime={statsData?.nextCloseTime}
                    nextCloseRoundName={statsData?.nextCloseRoundName}
                  />{" "}
                </Card>
        </div>

        {/* Edit and Delete Tournament Buttons */}
        <div className="flex justify-end space-x-4 mb-6">
          <Button variant="outline" onClick={handleEditTournament}>
            <Edit className="h-4 w-4 mr-2" />
            Editar Torneo
          </Button>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="outline">
                <Trash2 className="h-4 w-4 mr-2" />
                Eliminar Torneo
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>¿Eliminar torneo?</AlertDialogTitle>
                <AlertDialogDescription>
                  Esta acción no se puede deshacer. Se eliminará permanentemente
                  el torneo "{tournament.name}" y todos sus datos asociados.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancelar</AlertDialogCancel>
                <AlertDialogAction onClick={handleDeleteTournament}>
                  Eliminar
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>

        {/* Teams Section */}
        <Card>
          <CardHeader>
            <div className="flex justify-between items-center">
              <div>
                <CardTitle>Equipos del Torneo</CardTitle>
                <CardDescription>
                  Gestiona los equipos participantes
                </CardDescription>
              </div>
              <Link href={`/superadmin/torneo/${tournamentId}/equipo/crear`}>
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  Nuevo Equipo
                </Button>
              </Link>
            </div>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Equipo</TableHead>
                  <TableHead>Ciudad</TableHead>
                  <TableHead>Fundado</TableHead>
                  <TableHead>Estadio</TableHead>
                  <TableHead>Estado</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {teams.map((team) => (
                  <TableRow
                    key={team.id}
                    onClick={() => handleTeamClick(team.id)}
                    className="cursor-pointer hover:bg-gray-50"
                  >
                    <TableCell>
                      <div className="flex items-center space-x-3">
                        <img
                          src={team.logoUrl || "/placeholder.svg"}
                          alt={team.name}
                          className="h-8 w-8 rounded-full object-cover"
                        />
                        <div>
                          <div className="font-medium">{team.name}</div>
                          <div className="text-sm text-gray-500">
                            {team.shortName}
                          </div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>{team.city}</TableCell>
                    <TableCell>{team.foundedYear}</TableCell>
                    <TableCell>{team.stadium}</TableCell>
                    <TableCell>
                      <Badge variant={team.isActive ? "default" : "secondary"}>
                        {team.isActive ? "Activo" : "Inactivo"}
                      </Badge>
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
