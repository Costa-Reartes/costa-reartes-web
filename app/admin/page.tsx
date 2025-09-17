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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
  Eye,
  BarChart3,
  Clock,
  Upload,
  Save,
  Loader2,
} from "lucide-react";
import { useState, useEffect } from "react";
import Link from "next/link";
import { NextCloseTimeCard } from "@/components/ui/next-close-time-card";

interface AdminTournament {
  id: string;
  tournamentName: string;
  leagueName: string;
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

enum RoundStatus {
  PENDING = "PENDING",
  COMPLETED = "COMPLETED",
  IN_PROGRESS = "IN_PROGRESS",
}
interface TournamentRound {
  id: string;
  name: string;
  status: RoundStatus;
  matches: number;
  predictions: number;
  closeDate?: string;
  revenue?: number;
  startDate?: string;
  endDate?: string;
  distributed?: number;
  winners?: number;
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
  totalCollected: number; // Total recaudado en el período
  totalDistributed: number; // Total entregado en premios
  platformCommission: number; // Comisión de la plataforma
  netBalance: number; // Balance neto (recaudado - distribuido)
  activeUsers: number; // Cantidad de usuarios activos
  avgPredictionsPerUser: number; // Promedio de predicciones por usuario
  retentionRate: number; // Tasa de retención %
  avgPredictionAccuracy: number; // Precisión promedio %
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

export default function AdminDashboard() {
  const [adminTournaments, setAdminTournaments] = useState<AdminTournament[]>(
    []
  );
  const [isLoadingPage, setIsLoadingPage] = useState(true);

  const [selectedTournament, setSelectedTournament] = useState<string>();
  const [isResultsModalOpen, setIsResultsModalOpen] = useState(false);
  const [isEditTeamModalOpen, setIsEditTeamModalOpen] = useState(false);

  const [isLoadingStats, setIsLoadingStats] = useState(false);
  const [isLoadingRounds, setIsLoadingRounds] = useState(false);
  const [isLoadingTeams, setIsLoadingTeams] = useState(false);
  const [isLoadingUsers, setIsLoadingUsers] = useState(false);
  const [isLoadingReports, setIsLoadingReports] = useState(false);

  const [statsData, setStatsData] = useState<TournamentStats>();
  const [roundsData, setRoundsData] = useState<TournamentRound[]>([]);
  const [teamsData, setTeamsData] = useState<TeamStanding[]>([]);
  const [usersData, setUsersData] = useState<UserLeaderboardEntry[]>([]);
  const [reportsSummary, setReportsSummary] =
    useState<TournamentReportSummary | null>(null);
  const [reportsRounds, setReportsRounds] = useState<TournamentRoundReport[]>(
    []
  );

  const [activeTab, setActiveTab] = useState("fechas");

  const selectedTournamentInfo = adminTournaments.find(
    (t) => t.id === selectedTournament
  );

  const fetchAdminTournaments = async () => {
    setIsLoadingPage(true);

    const tournamentsResponse = await fetch(
      "http://localhost:4000/tournament/admin",
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("auth_token")}`,
        },
      }
    );

    if (!tournamentsResponse.ok) throw new Error("Error al cargar torneos");

    const tournaments: AdminTournament[] = await tournamentsResponse.json();
    console.log("Fetched admin tournaments:", tournaments);

    setAdminTournaments(tournaments);

    if (tournaments.length > 0) {
      setSelectedTournament(tournaments[0].id);
    }

    setIsLoadingPage(false);
  };

  const fetchStats = async (tournamentId: string) => {
    setIsLoadingStats(true);

    const statsResponse = await fetch(
      `http://localhost:4000/tournament/${tournamentId}/stats`,
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("auth_token")}`,
        },
      }
    );
    const stats = await statsResponse.json();

    console.log("Fetched stats:", stats);

    setStatsData(stats);

    setIsLoadingStats(false);
  };

  const fetchRounds = async (tournamentId: string) => {
    if (roundsData && roundsData.length > 0) return; // Ya tiene data
    setIsLoadingRounds(true);

    const roundsResponse = await fetch(
      `http://localhost:4000/tournament/${tournamentId}/rounds`,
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
    setIsLoadingRounds(false);
  };

  const fetchTeams = async (tournamentId: string) => {
    if (teamsData && teamsData.length > 0) return; // Ya tiene data
    setIsLoadingTeams(true);
    const teamsResponse = await fetch(
      `http://localhost:4000/tournament/${tournamentId}/team-standings`,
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
    setIsLoadingTeams(false);
  };

  const fetchUsers = async (tournamentId: string) => {
    if (usersData && usersData.length > 0) return; // Ya tiene data
    setIsLoadingUsers(true);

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
    setIsLoadingUsers(false);
  };

  const fetchReports = async (tournamentId: string) => {
    if (reportsSummary && reportsRounds.length) return;
    setIsLoadingReports(true);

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
    setIsLoadingReports(false);
  };

  useEffect(() => {
    fetchAdminTournaments();
  }, []);

  useEffect(() => {
    if (selectedTournament) {
      setActiveTab("fechas");
      fetchStats(selectedTournament);
      // Reset data de otros tabs para forzar nuevo fetch
      setRoundsData([]);
      setTeamsData([]);
      setUsersData([]);
      setReportsSummary(null);
      setReportsRounds([]);
    }
  }, [selectedTournament]);

  useEffect(() => {
    if (!selectedTournament) return;

    switch (activeTab) {
      case "fechas":
        fetchRounds(selectedTournament);
        break;
      case "equipos":
        fetchTeams(selectedTournament);
        break;
      case "usuarios":
        fetchUsers(selectedTournament);
        break;
      case "reportes":
        fetchReports(selectedTournament);
        break;
    }
  }, [activeTab, selectedTournament]);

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
          {/* Welcome Section */}
          <div className="mb-8 flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                Panel de Administración
              </h1>
              <p className="text-gray-600">
                Gestiona tus torneos y supervisa la actividad
              </p>
            </div>
            <div className="flex items-center space-x-4">
              <Badge variant="secondary">Administrador</Badge>
            </div>
          </div>

          <div className="mb-8">
            <div className="flex items-center gap-4">
              <div className="flex-1 max-w-md">
                <Label
                  htmlFor="tournament-select"
                  className="text-sm font-medium text-gray-700 mb-2 block"
                >
                  Seleccionar Torneo
                </Label>
                <Select
                  value={selectedTournament}
                  onValueChange={setSelectedTournament}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecciona un torneo" />
                  </SelectTrigger>
                  <SelectContent>
                    {adminTournaments.map(
                      ({ id, tournamentName, leagueName }) => (
                        <SelectItem key={id} value={id}>
                          <div>
                            <div className="font-medium">{tournamentName}</div>
                            <div className="text-sm text-gray-500">
                              {leagueName}
                            </div>
                          </div>
                        </SelectItem>
                      )
                    )}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {isLoadingStats && (
              <div className="mt-4 flex items-center gap-2 text-sm text-gray-600">
                <Loader2 className="h-4 w-4 animate-spin" />
                Cargando estadísticas del torneo...
              </div>
            )}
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
                  />{" "}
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
                    <h2 className="text-2xl font-bold">
                      Gestión de Fechas -{" "}
                      {selectedTournamentInfo?.tournamentName}
                    </h2>
                    <Link
                      href={`/admin/fechas/crear?tournamentId=${selectedTournament}`}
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
                    <div className="space-y-4">
                      {roundsData.map((round) => (
                        <Card
                          key={round.id}
                          className={
                            round.status === RoundStatus.IN_PROGRESS
                              ? "border-green-200 bg-green-50"
                              : round.status === RoundStatus.COMPLETED
                              ? "border-gray-200 bg-gray-50"
                              : ""
                          }
                        >
                          <CardHeader>
                            <div className="flex justify-between items-center">
                              <div>
                                <CardTitle className="text-lg">
                                  {round.name} -{" "}
                                  {round.status === RoundStatus.IN_PROGRESS
                                    ? "Abierta"
                                    : round.status === RoundStatus.PENDING
                                    ? "Programada"
                                    : "Cerrada"}
                                </CardTitle>
                                <CardDescription>
                                  {round.matches} partidos •{" "}
                                  {round.status === RoundStatus.IN_PROGRESS
                                    ? `Cierra: ${round.closeDate}`
                                    : round.status === RoundStatus.PENDING
                                    ? `Inicia: ${round.startDate}`
                                    : `Finalizada: ${round.endDate}`}
                                </CardDescription>
                              </div>
                              <div className="flex items-center gap-2">
                                <Badge
                                  variant={
                                    round.status === RoundStatus.IN_PROGRESS
                                      ? "default"
                                      : round.status === RoundStatus.PENDING
                                      ? "outline"
                                      : "secondary"
                                  }
                                  className={
                                    round.status === RoundStatus.IN_PROGRESS
                                      ? "bg-green-600"
                                      : ""
                                  }
                                >
                                  {round.status === RoundStatus.IN_PROGRESS
                                    ? "Abierta"
                                    : round.status === RoundStatus.PENDING
                                    ? "Programada"
                                    : "Cerrada"}
                                </Badge>
                                {(round.status === RoundStatus.IN_PROGRESS ||
                                  round.status === RoundStatus.PENDING) && (
                                  <Link
                                    href={`/admin/fechas/crear?edit=true&roundId=${round.id}&tournamentId=${selectedTournament}`}
                                  >
                                    <Button variant="outline" size="sm">
                                      <Edit className="h-4 w-4 mr-1" />
                                      Editar
                                    </Button>
                                  </Link>
                                )}
                                {round.status === RoundStatus.IN_PROGRESS && (
                                  <Dialog
                                    open={isResultsModalOpen}
                                    onOpenChange={setIsResultsModalOpen}
                                  >
                                    <DialogTrigger asChild>
                                      <Button size="sm">
                                        <Upload className="h-4 w-4 mr-1" />
                                        Cargar Resultados
                                      </Button>
                                    </DialogTrigger>
                                    <DialogContent className="sm:max-w-[600px]">
                                      <DialogHeader>
                                        <DialogTitle>
                                          Cargar Resultados - {round.name}
                                        </DialogTitle>
                                        <DialogDescription>
                                          Ingresa los resultados de todos los
                                          partidos
                                        </DialogDescription>
                                      </DialogHeader>
                                      <div className="space-y-4 py-4">
                                        {[
                                          {
                                            home: "River Plate",
                                            away: "Boca Juniors",
                                            homeScore: "",
                                            awayScore: "",
                                          },
                                          {
                                            home: "Racing Club",
                                            away: "Independiente",
                                            homeScore: "2",
                                            awayScore: "0",
                                          },
                                          {
                                            home: "San Lorenzo",
                                            away: "Huracán",
                                            homeScore: "",
                                            awayScore: "",
                                          },
                                        ].map((match, index) => (
                                          <div
                                            key={index}
                                            className="grid grid-cols-7 gap-2 items-center p-3 border rounded"
                                          >
                                            <div className="col-span-2 text-right font-medium">
                                              {match.home}
                                            </div>
                                            <Input
                                              type="number"
                                              min="0"
                                              max="10"
                                              defaultValue={match.homeScore}
                                              placeholder="0"
                                              className="text-center"
                                            />
                                            <div className="text-center">-</div>
                                            <Input
                                              type="number"
                                              min="0"
                                              max="10"
                                              defaultValue={match.awayScore}
                                              placeholder="0"
                                              className="text-center"
                                            />
                                            <div className="col-span-2 font-medium">
                                              {match.away}
                                            </div>
                                          </div>
                                        ))}
                                      </div>
                                      <div className="flex gap-2">
                                        <Button className="flex-1">
                                          <Save className="h-4 w-4 mr-2" />
                                          Guardar Resultados
                                        </Button>
                                        <Button variant="destructive" disabled>
                                          Cerrar Fecha
                                        </Button>
                                      </div>
                                    </DialogContent>
                                  </Dialog>
                                )}
                                {round.status === RoundStatus.COMPLETED && (
                                  <Button variant="outline" size="sm" disabled>
                                    <Eye className="h-4 w-4 mr-1" />
                                    Ver Resultados
                                  </Button>
                                )}
                              </div>
                            </div>
                          </CardHeader>
                          <CardContent>
                            <div className="text-sm text-gray-600">
                              {round.status === RoundStatus.IN_PROGRESS
                                ? `${
                                    round.predictions
                                  } predicciones realizadas • Recaudado: $${round.revenue?.toLocaleString()}`
                                : round.status === RoundStatus.PENDING
                                ? `${round.predictions} predicciones • Se abre automáticamente`
                                : `${
                                    round.predictions
                                  } predicciones • Distribuido: $${round.distributed?.toLocaleString()} • ${
                                    round.winners
                                  } ganadores`}
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  )}
                </TabsContent>

                <TabsContent value="equipos" className="space-y-6">
                  <div className="flex justify-between items-center">
                    <h2 className="text-2xl font-bold">
                      Equipos - {selectedTournamentInfo?.tournamentName}
                    </h2>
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
                    <h2 className="text-2xl font-bold">
                      Usuarios - {selectedTournamentInfo?.tournamentName}
                    </h2>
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
                                        : report.status === RoundStatus.PENDING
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
                                      : report.status === RoundStatus.PENDING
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
