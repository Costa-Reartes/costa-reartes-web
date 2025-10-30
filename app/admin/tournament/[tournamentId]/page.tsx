"use client";

import { ProtectedRoute } from "@/components/auth/protected-route";
import { AuthenticatedHeader } from "@/components/auth/authenticated-header";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Plus,
  Users,
  DollarSign,
  Target,
  Edit,
  BarChart3,
  Clock,
  Loader2,
  ArrowLeft,
} from "lucide-react";
import { useState, useEffect } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { NextCloseTimeCard } from "@/components/ui/next-close-time-card";
import { Input } from "@/components/ui/input";

interface TournamentStats {
  totalParticipants: number;
  weeklyGrowth: number;
  monthlyRevenue: number;
  revenueGrowth: number;
  predictionCost: number;
  nextCloseTime?: string;
  nextCloseRoundName?: string;
}

enum RoundStatus {
  UPCOMING = "UPCOMING",
  COMPLETED = "COMPLETED",
  IN_PROGRESS = "IN_PROGRESS",
  PREDICTION_OPEN = "PREDICTION_OPEN",
  PREDICTION_CLOSED = "PREDICTION_CLOSED",
  CLOSED = "CLOSED",
}

interface Match {
  id: string;
  homeTeam: {
    id: string;
    name: string;
    logoUrl?: string;
  };
  awayTeam: {
    id: string;
    name: string;
    logoUrl?: string;
  };
  matchDate: Date;
  homeScore?: number;
  awayScore?: number;
}

interface Round {
  id: string;
  tournamentId: string;
  roundNumber: number;
  name: string;
  matches: Match[];
  predictions: number;
  revenue: number;
  distributed: number;
  winners: number;
  firstMatchAt?: Date;
  lastMatchAt?: Date;
  predictionStartAt?: Date;
  predictionCloseAt: Date;
  status: RoundStatus;
}

interface TeamStanding {
  position: number;
  teamName: string;
  teamLogoUrl: string;
  matchesPlayed: number;
  matchesWon: number;
  matchesDrawn: number;
  matchesLost: number;
  goalsFor: number;
  goalsAgainst: number;
  goalDifference: number;
  points: number;
}

interface UserLeaderboardEntry {
  fullName: string;
  emailAddress: string;
  totalPredictions: number;
  totalWins: number;
  predictionAccuracy: string;
}

interface TournamentReportSummary {
  totalCollected: number;
  totalDistributed: number;
  platformCommission: number;
  netBalance: number;
  activeUsers: number;
  avgPredictionsPerUser: number;
  retentionRate: number;
  avgPredictionAccuracy: number;
}

interface TournamentRoundReport {
  name: string;
  status: RoundStatus;
  collected: number;
  distributed: number;
  winners: number;
}

interface TournamentReport {
  summary: TournamentReportSummary;
  rounds: TournamentRoundReport[];
}

interface TournamentInfo {
  id: string;
  tournamentName: string;
  leagueName: string;
}

export default function TournamentAdminDashboard() {
  const params = useParams();
  const router = useRouter();
  const tournamentId = params.tournamentId as string;

  const [isLoadingPage, setIsLoadingPage] = useState(true);
  const [isEditTeamModalOpen, setIsEditTeamModalOpen] = useState(false);

  const [isLoadingStats, setIsLoadingStats] = useState(false);
  const [isLoadingRounds, setIsLoadingRounds] = useState(false);
  const [isLoadingTeams, setIsLoadingTeams] = useState(false);
  const [isLoadingUsers, setIsLoadingUsers] = useState(false);
  const [isLoadingReports, setIsLoadingReports] = useState(false);

  const [tournamentInfo, setTournamentInfo] = useState<TournamentInfo | null>(
    null
  );
  const [statsData, setStatsData] = useState<TournamentStats>();
  const [roundsData, setRoundsData] = useState<Round[]>([]);
  const [teamsData, setTeamsData] = useState<TeamStanding[]>([]);
  const [usersData, setUsersData] = useState<UserLeaderboardEntry[]>([]);
  const [reportsSummary, setReportsSummary] =
    useState<TournamentReportSummary | null>(null);
  const [reportsRounds, setReportsRounds] = useState<TournamentRoundReport[]>(
    []
  );

  const [activeTab, setActiveTab] = useState("fechas");

  const fetchTournamentInfo = async () => {
    try {
      const response = await fetch(
        `http://localhost:4000/tournament/${tournamentId}`,
        {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("auth_token")}`,
          },
        }
      );

      if (!response.ok)
        throw new Error("Error al cargar información del torneo");

      const data = await response.json();
      setTournamentInfo({
        id: data.id,
        tournamentName: data.name,
        leagueName: data.league.name,
      });
    } catch (error) {
      console.error("Error fetching tournament info:", error);
    }
  };

  const fetchStats = async () => {
    setIsLoadingStats(true);

    try {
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
    } catch (error) {
      console.error("Error fetching stats:", error);
    } finally {
      setIsLoadingStats(false);
    }
  };

  const fetchRounds = async () => {
    if (roundsData && roundsData.length > 0) return;
    setIsLoadingRounds(true);

    try {
      const roundsResponse = await fetch(
        `http://localhost:4000/round/tournament/${tournamentId}`,
        {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("auth_token")}`,
          },
        }
      );
      const rounds = await roundsResponse.json();
      console.log("Fetched rounds:", rounds);
      setRoundsData(rounds);
    } catch (error) {
      console.error("Error fetching rounds:", error);
    } finally {
      setIsLoadingRounds(false);
    }
  };

  const fetchTeams = async () => {
    if (teamsData && teamsData.length > 0) return;

    setIsLoadingTeams(true);
    try {
      const teamsResponse = await fetch(
        `http://localhost:4000/team/tournament/${tournamentId}/standings`,
        {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("auth_token")}`,
          },
        }
      );

      const teams = await teamsResponse.json();
      console.log("Fetched teams:", teams);
      setTeamsData(teams);
    } catch (error) {
      console.error("Error fetching teams:", error);
    } finally {
      setIsLoadingTeams(false);
    }
  };

  const fetchUsers = async () => {
    if (usersData && usersData.length > 0) return;
    setIsLoadingUsers(true);

    try {
      const usersResponse = await fetch(
        `http://localhost:4000/tournament/${tournamentId}/user-leaderboard`,
        {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("auth_token")}`,
          },
        }
      );
      const users = await usersResponse.json();
      console.log("Fetched users:", users);
      setUsersData(users);
    } catch (error) {
      console.error("Error fetching users:", error);
    } finally {
      setIsLoadingUsers(false);
    }
  };

  const fetchReports = async () => {
    if (reportsSummary && reportsRounds.length) return;
    setIsLoadingReports(true);

    try {
      const response = await fetch(
        `http://localhost:4000/tournament/${tournamentId}/reports`,
        {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("auth_token")}`,
          },
        }
      );

      if (!response.ok) throw new Error("Error al cargar reportes");

      const data: TournamentReport = await response.json();
      console.log("Fetched reports:", data);

      setReportsSummary(data.summary);
      setReportsRounds(data.rounds);
    } catch (error) {
      console.error("Error fetching reports:", error);
    } finally {
      setIsLoadingReports(false);
    }
  };

  useEffect(() => {
    const loadInitialData = async () => {
      setIsLoadingPage(true);
      await fetchTournamentInfo();
      await fetchStats();
      setIsLoadingPage(false);
    };

    loadInitialData();
  }, [tournamentId]);

  useEffect(() => {
    if (!tournamentId) return;

    switch (activeTab) {
      case "fechas":
        fetchRounds();
        break;
      case "equipos":
        fetchTeams();
        break;
      case "usuarios":
        fetchUsers();
        break;
      case "reportes":
        fetchReports();
        break;
    }
  }, [activeTab, tournamentId]);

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
    );
  }

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-gray-50">
        <AuthenticatedHeader />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Header with Back Button */}
          <div className="mb-8">
            <Link href="/admin">
              <Button variant="ghost" size="sm" className="mb-4">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Volver a Mis Torneos
              </Button>
            </Link>
            <div className="flex justify-between items-center">
              <div>
                <h1 className="text-3xl font-bold text-gray-900 mb-2">
                  {tournamentInfo?.tournamentName}
                </h1>
                <p className="text-gray-600">{tournamentInfo?.leagueName}</p>
              </div>
              <Badge variant="secondary">Administrador</Badge>
            </div>
          </div>

          {!isLoadingStats && (
            <>
              <div className="grid md:grid-cols-4 gap-6 mb-8">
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
                  />
                </Card>
              </div>

              <Tabs
                value={activeTab}
                onValueChange={setActiveTab}
                className="space-y-6"
              >
                <TabsList className="grid w-full grid-cols-4">
                  <TabsTrigger value="fechas">Fechas</TabsTrigger>
                  <TabsTrigger value="equipos">Equipos</TabsTrigger>
                  <TabsTrigger value="usuarios">Usuarios</TabsTrigger>
                  <TabsTrigger value="reportes">Reportes</TabsTrigger>
                </TabsList>

                <TabsContent value="fechas" className="space-y-6">
                  <div className="flex justify-between items-center">
                    <h2 className="text-2xl font-bold">Gestión de Fechas</h2>
                    <Link
                      href={`/admin/tournament/${tournamentId}/fecha/crear`}
                    >
                      <Button>
                        <Plus className="h-4 w-4 mr-2" />
                        Nueva Fecha
                      </Button>
                    </Link>
                  </div>

                  {isLoadingRounds ? (
                    <div className="flex items-center justify-center py-8">
                      <div className="flex items-center gap-2 text-gray-600">
                        <Loader2 className="h-5 w-5 animate-spin" />
                        Cargando fechas del torneo...
                      </div>
                    </div>
                  ) : (
                    <div>
                      {roundsData.map((round) => (
                        <Link
                          key={round.id}
                          href={`/admin/tournament/${tournamentId}/fecha/${round.id}`}
                          className="block mb-6 last:mb-0"
                        >
                          <Card
                            className={`cursor-pointer transition-all hover:shadow-md ${
                              round.status === RoundStatus.IN_PROGRESS
                                ? "border-blue-200 bg-blue-50 hover:bg-blue-100"
                                : round.status === RoundStatus.PREDICTION_OPEN
                                ? "border-green-200 bg-green-50 hover:bg-green-100"
                                : round.status === RoundStatus.PREDICTION_CLOSED
                                ? "border-amber-200 bg-amber-50 hover:bg-amber-100"
                                : round.status === RoundStatus.COMPLETED
                                ? "border-gray-200 bg-gray-50 hover:bg-gray-100"
                                : round.status === RoundStatus.CLOSED
                                ? "border-red-200 bg-red-50 hover:bg-red-100"
                                : "hover:bg-gray-50"
                            }`}
                          >
                            <CardHeader>
                              <div className="flex justify-between items-center">
                                <div>
                                  <CardTitle className="text-lg font-semibold text-gray-900">
                                    {round.name}
                                  </CardTitle>
                                  <CardDescription className="text-gray-600">
                                    {round.matches.length} partidos •{" "}
                                    {round.status === RoundStatus.UPCOMING &&
                                    round.predictionStartAt
                                      ? `Predicciones abren: ${new Date(
                                          round.predictionStartAt
                                        ).toLocaleDateString("es-AR", {
                                          day: "numeric",
                                          month: "long",
                                          year: "numeric",
                                          hour: "2-digit",
                                          minute: "2-digit",
                                        })}`
                                      : round.status ===
                                        RoundStatus.PREDICTION_OPEN
                                      ? `Cierre de predicciones: ${new Date(
                                          round.predictionCloseAt
                                        ).toLocaleDateString("es-AR", {
                                          day: "numeric",
                                          month: "long",
                                          year: "numeric",
                                          hour: "2-digit",
                                          minute: "2-digit",
                                        })}`
                                      : round.status ===
                                        RoundStatus.PREDICTION_CLOSED
                                      ? `Predicciones cerradas: ${new Date(
                                          round.predictionCloseAt
                                        ).toLocaleDateString("es-AR", {
                                          day: "numeric",
                                          month: "long",
                                          year: "numeric",
                                          hour: "2-digit",
                                          minute: "2-digit",
                                        })}`
                                      : round.status ===
                                          RoundStatus.IN_PROGRESS &&
                                        round.firstMatchAt
                                      ? `En curso: ${new Date(
                                          round.firstMatchAt
                                        ).toLocaleDateString("es-AR", {
                                          day: "numeric",
                                          month: "long",
                                          year: "numeric",
                                          hour: "2-digit",
                                          minute: "2-digit",
                                        })} - ${new Date(
                                          round.lastMatchAt!
                                        ).toLocaleDateString("es-AR", {
                                          day: "numeric",
                                          month: "long",
                                          year: "numeric",
                                          hour: "2-digit",
                                          minute: "2-digit",
                                        })}`
                                      : round.status ===
                                          RoundStatus.COMPLETED &&
                                        round.lastMatchAt
                                      ? `Finalizada: ${new Date(
                                          round.lastMatchAt
                                        ).toLocaleDateString("es-AR", {
                                          day: "numeric",
                                          month: "long",
                                          year: "numeric",
                                        })}`
                                      : round.status === RoundStatus.CLOSED &&
                                        round.lastMatchAt
                                      ? `Cerrada el: ${new Date(
                                          round.lastMatchAt
                                        ).toLocaleDateString("es-AR", {
                                          day: "numeric",
                                          month: "long",
                                          year: "numeric",
                                          hour: "2-digit",
                                          minute: "2-digit",
                                        })}`
                                      : ""}
                                  </CardDescription>
                                </div>

                                <Badge
                                  variant={
                                    round.status === RoundStatus.IN_PROGRESS
                                      ? "default"
                                      : round.status ===
                                        RoundStatus.PREDICTION_OPEN
                                      ? "default"
                                      : round.status ===
                                          RoundStatus.PREDICTION_CLOSED ||
                                        round.status === RoundStatus.UPCOMING
                                      ? "outline"
                                      : "secondary"
                                  }
                                  className={
                                    round.status === RoundStatus.IN_PROGRESS
                                      ? "bg-blue-600 text-white"
                                      : round.status ===
                                        RoundStatus.PREDICTION_OPEN
                                      ? "bg-green-600 text-white"
                                      : round.status ===
                                        RoundStatus.PREDICTION_CLOSED
                                      ? "border-amber-500 text-amber-700"
                                      : round.status === RoundStatus.CLOSED
                                      ? "bg-red-600 text-white"
                                      : ""
                                  }
                                >
                                  {round.status === RoundStatus.IN_PROGRESS
                                    ? "En Curso"
                                    : round.status ===
                                      RoundStatus.PREDICTION_OPEN
                                    ? "Predicciones Abiertas"
                                    : round.status ===
                                      RoundStatus.PREDICTION_CLOSED
                                    ? "Predicciones Cerradas"
                                    : round.status === RoundStatus.UPCOMING
                                    ? "Programada"
                                    : round.status === RoundStatus.CLOSED
                                    ? "Cerrada"
                                    : "Finalizada"}
                                </Badge>
                              </div>
                            </CardHeader>

                            <CardContent>
                              <div className="text-sm text-gray-600">
                                {round.status === RoundStatus.PREDICTION_OPEN ||
                                round.status ===
                                  RoundStatus.PREDICTION_CLOSED ||
                                round.status === RoundStatus.IN_PROGRESS
                                  ? `${
                                      round.predictions
                                    } predicciones realizadas • Recaudado: $${round.revenue?.toLocaleString()}`
                                  : round.status === RoundStatus.UPCOMING
                                  ? `${round.predictions} predicciones • Se abre automáticamente`
                                  : `${
                                      round.predictions
                                    } predicciones • Distribuido: $${round.distributed?.toLocaleString()} • ${
                                      round.winners
                                    } ganadores`}
                              </div>
                            </CardContent>
                          </Card>
                        </Link>
                      ))}
                    </div>
                  )}
                </TabsContent>

                <TabsContent value="equipos" className="space-y-6">
                  <div className="flex justify-between items-center">
                    <h2 className="text-2xl font-bold">Equipos</h2>
                    <Button>
                      <Plus className="h-4 w-4 mr-2" />
                      Agregar Equipo
                    </Button>
                  </div>

                  {isLoadingTeams ? (
                    <div className="flex items-center justify-center py-8">
                      <div className="flex items-center gap-2 text-gray-600">
                        <Loader2 className="h-5 w-5 animate-spin" />
                        Cargando equipos del torneo...
                      </div>
                    </div>
                  ) : (
                    <Card>
                      <CardHeader>
                        <CardTitle>Tabla de Posiciones</CardTitle>
                        <CardDescription>Ordenado por puntos</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="overflow-x-auto">
                          <table className="w-full">
                            <thead>
                              <tr className="border-b">
                                <th className="text-left p-2">Pos</th>
                                <th className="text-left p-2">Equipo</th>
                                <th className="text-center p-2">PJ</th>
                                <th className="text-center p-2">G</th>
                                <th className="text-center p-2">E</th>
                                <th className="text-center p-2">P</th>
                                <th className="text-center p-2">GF</th>
                                <th className="text-center p-2">GC</th>
                                <th className="text-center p-2">DG</th>
                                <th className="text-center p-2">Pts</th>
                                <th className="text-center p-2">Acciones</th>
                              </tr>
                            </thead>
                            <tbody>
                              {teamsData.map((team) => (
                                <tr
                                  key={team.position}
                                  className="border-b hover:bg-gray-50"
                                >
                                  <td className="p-2 font-medium">
                                    {team.position}
                                  </td>
                                  <td className="p-2">
                                    <div className="flex items-center gap-2">
                                      <img
                                        src={
                                          team.teamLogoUrl || "/placeholder.svg"
                                        }
                                        alt={team.teamName}
                                        className="w-6 h-6"
                                      />
                                      <span className="font-medium">
                                        {team.teamName}
                                      </span>
                                    </div>
                                  </td>
                                  <td className="text-center p-2">
                                    {team.matchesPlayed}
                                  </td>
                                  <td className="text-center p-2">
                                    {team.matchesWon}
                                  </td>
                                  <td className="text-center p-2">
                                    {team.matchesDrawn}
                                  </td>
                                  <td className="text-center p-2">
                                    {team.matchesLost}
                                  </td>
                                  <td className="text-center p-2">
                                    {team.goalsFor}
                                  </td>
                                  <td className="text-center p-2">
                                    {team.goalsAgainst}
                                  </td>
                                  <td className="text-center p-2">
                                    {team.goalDifference}
                                  </td>
                                  <td className="text-center p-2 font-bold">
                                    {team.points}
                                  </td>
                                  <td className="text-center p-2">
                                    <Dialog
                                      open={isEditTeamModalOpen}
                                      onOpenChange={setIsEditTeamModalOpen}
                                    >
                                      <DialogTrigger asChild>
                                        <Button variant="outline" size="sm">
                                          <Edit className="h-4 w-4" />
                                        </Button>
                                      </DialogTrigger>
                                      <DialogContent>
                                        <DialogHeader>
                                          <DialogTitle>
                                            Editar Equipo
                                          </DialogTitle>
                                          <DialogDescription>
                                            Modifica la información del equipo
                                          </DialogDescription>
                                        </DialogHeader>
                                        <div className="grid gap-4 py-4">
                                          <div className="grid gap-2">
                                            <Label htmlFor="team-name">
                                              Nombre del Equipo
                                            </Label>
                                            <Input
                                              id="team-name"
                                              defaultValue={team.teamName}
                                            />
                                          </div>
                                          <div className="grid gap-2">
                                            <Label htmlFor="team-short">
                                              Nombre Corto
                                            </Label>
                                            <Input
                                              id="team-short"
                                              placeholder="RIV"
                                            />
                                          </div>
                                          <div className="grid gap-2">
                                            <Label htmlFor="team-city">
                                              Ciudad
                                            </Label>
                                            <Input
                                              id="team-city"
                                              placeholder="Buenos Aires"
                                            />
                                          </div>
                                          <div className="grid gap-2">
                                            <Label htmlFor="team-stadium">
                                              Estadio
                                            </Label>
                                            <Input
                                              id="team-stadium"
                                              placeholder="Estadio Monumental"
                                            />
                                          </div>
                                        </div>
                                        <div className="flex gap-2">
                                          <Button className="flex-1">
                                            Guardar Cambios
                                          </Button>
                                          <Button
                                            variant="outline"
                                            onClick={() =>
                                              setIsEditTeamModalOpen(false)
                                            }
                                          >
                                            Cancelar
                                          </Button>
                                        </div>
                                      </DialogContent>
                                    </Dialog>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </CardContent>
                    </Card>
                  )}
                </TabsContent>

                <TabsContent value="usuarios" className="space-y-6">
                  <div className="flex justify-between items-center">
                    <h2 className="text-2xl font-bold">Usuarios</h2>
                  </div>

                  {isLoadingUsers ? (
                    <div className="flex items-center justify-center py-8">
                      <div className="flex items-center gap-2 text-gray-600">
                        <Loader2 className="h-5 w-5 animate-spin" />
                        Cargando usuarios del torneo...
                      </div>
                    </div>
                  ) : (
                    <Card>
                      <CardHeader>
                        <CardTitle>Participantes del Torneo</CardTitle>
                        <CardDescription>
                          Ordenado por cantidad de predicciones realizadas
                        </CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-4">
                          {usersData.map((user, index) => (
                            <div
                              key={index}
                              className="flex items-center justify-between p-4 border rounded-lg"
                            >
                              <div>
                                <div className="font-medium">
                                  {user.fullName}
                                </div>
                                <div className="text-sm text-gray-600">
                                  {user.emailAddress}
                                </div>
                              </div>
                              <div className="flex items-center space-x-8 text-sm">
                                <div className="text-center">
                                  <div className="font-medium">
                                    {user.totalPredictions}
                                  </div>
                                  <div className="text-gray-600">
                                    Predicciones
                                  </div>
                                </div>
                                <div className="text-center">
                                  <div className="font-medium text-green-600">
                                    {user.totalWins}
                                  </div>
                                  <div className="text-gray-600">Ganadas</div>
                                </div>
                                <div className="text-center">
                                  <div className="font-medium">
                                    {user.predictionAccuracy}
                                  </div>
                                  <div className="text-gray-600">Precisión</div>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  )}
                </TabsContent>

                <TabsContent value="reportes" className="space-y-6">
                  <div className="flex justify-between items-center">
                    <h2 className="text-2xl font-bold">
                      Reportes y Estadísticas
                    </h2>
                    <Button variant="outline">
                      <BarChart3 className="h-4 w-4 mr-2" />
                      Exportar Datos
                    </Button>
                  </div>

                  {isLoadingReports ? (
                    <div className="flex items-center justify-center py-8">
                      <div className="flex items-center gap-2 text-gray-600">
                        <Loader2 className="h-5 w-5 animate-spin" />
                        Cargando reportes del torneo...
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="grid md:grid-cols-2 gap-6">
                        <Card>
                          <CardHeader>
                            <CardTitle>Resumen Financiero</CardTitle>
                            <CardDescription>Últimos 30 días</CardDescription>
                          </CardHeader>
                          <CardContent className="space-y-4">
                            <div className="flex justify-between">
                              <span>Total recaudado:</span>
                              <span className="font-medium">
                                ${reportsSummary?.totalCollected}
                              </span>
                            </div>
                            <div className="flex justify-between">
                              <span>Premios entregados:</span>
                              <span className="font-medium">
                                ${reportsSummary?.totalDistributed}
                              </span>
                            </div>
                            <div className="flex justify-between">
                              <span>Comisión plataforma (20%):</span>
                              <span className="font-medium">
                                ${reportsSummary?.platformCommission}
                              </span>
                            </div>
                            <div className="border-t pt-2">
                              <div className="flex justify-between font-bold">
                                <span>Balance neto:</span>
                                <span className="text-green-600">
                                  +${reportsSummary?.netBalance}
                                </span>
                              </div>
                            </div>
                          </CardContent>
                        </Card>

                        <Card>
                          <CardHeader>
                            <CardTitle>Métricas de Participación</CardTitle>
                            <CardDescription>
                              Actividad de usuarios
                            </CardDescription>
                          </CardHeader>
                          <CardContent className="space-y-4">
                            <div className="flex justify-between">
                              <span>Usuarios activos:</span>
                              <span className="font-medium">
                                {reportsSummary?.activeUsers}
                              </span>
                            </div>
                            <div className="flex justify-between">
                              <span>Predicciones promedio por usuario:</span>
                              <span className="font-medium">
                                {reportsSummary?.avgPredictionsPerUser}
                              </span>
                            </div>
                            <div className="flex justify-between">
                              <span>Tasa de retención:</span>
                              <span className="font-medium">
                                {reportsSummary?.retentionRate}%
                              </span>
                            </div>
                            <div className="flex justify-between">
                              <span>Precisión promedio:</span>
                              <span className="font-medium">
                                {reportsSummary?.avgPredictionAccuracy}%
                              </span>
                            </div>
                          </CardContent>
                        </Card>
                      </div>

                      <Card>
                        <CardHeader>
                          <CardTitle>Transparencia de Premios</CardTitle>
                          <CardDescription>
                            Distribución pública de ganancias por fecha
                          </CardDescription>
                        </CardHeader>
                        <CardContent>
                          <div className="space-y-4">
                            {reportsRounds.map((report, index) => (
                              <div
                                key={index}
                                className="flex items-center justify-between p-4 border rounded-lg"
                              >
                                <div>
                                  <div className="font-medium">
                                    {report.name}
                                  </div>
                                  <Badge
                                    variant={
                                      report.status === RoundStatus.IN_PROGRESS
                                        ? "default"
                                        : report.status === RoundStatus.UPCOMING
                                        ? "outline"
                                        : "secondary"
                                    }
                                    className={
                                      report.status === RoundStatus.IN_PROGRESS
                                        ? "bg-green-600"
                                        : ""
                                    }
                                  >
                                    {report.status === RoundStatus.IN_PROGRESS
                                      ? "Abierta"
                                      : report.status === RoundStatus.UPCOMING
                                      ? "Programada"
                                      : "Cerrada"}
                                  </Badge>
                                </div>
                                <div className="flex items-center space-x-6 text-sm">
                                  <div className="text-center">
                                    <div className="font-medium">
                                      {report.collected}
                                    </div>
                                    <div className="text-gray-600">
                                      Recaudado
                                    </div>
                                  </div>
                                  <div className="text-center">
                                    <div className="font-medium text-green-600">
                                      {report.distributed}
                                    </div>
                                    <div className="text-gray-600">
                                      Distribuido
                                    </div>
                                  </div>
                                  <div className="text-center">
                                    <div className="font-medium">
                                      {report.winners}
                                    </div>
                                    <div className="text-gray-600">
                                      Ganadores
                                    </div>
                                  </div>
                                  <Button variant="outline" size="sm">
                                    Ver Detalle
                                  </Button>
                                </div>
                              </div>
                            ))}
                          </div>
                        </CardContent>
                      </Card>
                    </>
                  )}
                </TabsContent>
              </Tabs>
            </>
          )}
        </div>
      </div>
    </ProtectedRoute>
  );
}
