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
  Clock,
  Loader2,
  ArrowLeft,
  ChevronUp,
  ChevronDown,
} from "lucide-react";
import { useState, useEffect } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { NextCloseTimeCard } from "@/components/ui/next-close-time-card";
import { Input } from "@/components/ui/input";
import { BuyTicketsModal } from "@/components/tickets/buy-tickets-modal";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@radix-ui/react-collapsible";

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

export default function TournamentDashboard() {
  const params = useParams();
  const tournamentId = params.tournamentId as string;

  const [openRounds, setOpenRounds] = useState<{ [key: string]: boolean }>({
    "Fecha 15": true,
  });

  const [isLoadingPage, setIsLoadingPage] = useState(true);
  const [isEditTeamModalOpen, setIsEditTeamModalOpen] = useState(false);

  const [isLoadingStats, setIsLoadingStats] = useState(false);
  const [isLoadingRounds, setIsLoadingRounds] = useState(false);
  const [isLoadingTeams, setIsLoadingTeams] = useState(false);

  const [tournamentInfo, setTournamentInfo] = useState<TournamentInfo | null>(
    null
  );
  const [statsData, setStatsData] = useState<TournamentStats>();
  const [roundsData, setRoundsData] = useState<Round[]>([]);
  const [teamsData, setTeamsData] = useState<TeamStanding[]>([]);
  const [usersData, setUsersData] = useState<UserLeaderboardEntry[]>([]);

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

  const getPredictionsByRound = () => {
    return [
      {
        round: "Fecha 15",
        status: "pending",
        closesIn: "2 horas",
        predictions: [
          {
            id: "pred_1",
            predictionNumber: 1,
            status: "pending",
            ranking: null,
            points: null,
            prize: null,
            correctPredictions: 0,
            exactPredictions: 0,
            totalPredictions: 3,
            matches: [
              {
                match: "River vs Boca",
                prediction: "River 2-1",
                result: null,
                points: null,
              },
              {
                match: "Racing vs Independiente",
                prediction: "Empate 1-1",
                result: null,
                points: null,
              },
              {
                match: "San Lorenzo vs Estudiantes",
                prediction: "San Lorenzo 1-0",
                result: null,
                points: null,
              },
            ],
          },
        ],
      },
      {
        round: "Fecha 14",
        status: "completed",
        predictions: [
          {
            id: "pred_3",
            predictionNumber: 1,
            status: "completed",
            points: 7,
            prize: "$105",
            ranking: 3,
            correctPredictions: 2,
            exactPredictions: 2,
            totalPredictions: 3,
            matches: [
              {
                match: "Barcelona vs Real Madrid",
                prediction: "Barcelona 2-1",
                result: "Barcelona 2-1",
                points: 3,
              },
              {
                match: "Atlético vs Valencia",
                prediction: "Atlético 1-0",
                result: "Atlético 2-0",
                points: 1,
              },
              {
                match: "Sevilla vs Betis",
                prediction: "Sevilla 2-0",
                result: "Sevilla 2-0",
                points: 3,
              },
            ],
          },
        ],
      },
    ];
  };

  const toggleRound = (roundName: string) => {
    setOpenRounds((prev) => ({
      ...prev,
      [roundName]: !prev[roundName],
    }));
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
    }
  }, [activeTab, tournamentId]);

  if (isLoadingPage) {
    return (
      <ProtectedRoute>
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
          <div className="flex flex-col items-center gap-4 text-gray-600">
            <Loader2 className="h-8 w-8 animate-spin" />
            <p>Cargando torneo</p>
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
          {/* <div className="mb-8">
            <div className="flex justify-between items-start">
              <div className="flex-1">
                <h1 className="text-3xl font-bold text-gray-900 mb-2">
                  {tournamentInfo?.tournamentName}
                </h1>
                <p className="text-gray-600 mb-6">
                  {tournamentInfo?.leagueName}
                </p>

                <div className="flex items-center space-x-4">
                  <BuyTicketsModal tournament={selectedTournament}>
                    <Button className="flex items-center space-x-2">
                      <Ticket className="h-4 w-4" />
                      <span>Comprar Tickets</span>
                      <Badge variant="secondary" className="ml-2">
                        {selectedTournament.tickets_available} Disponibles
                      </Badge>
                    </Button>
                  </BuyTicketsModal>
                </div>
              </div>
            </div>
          </div> */}

          <div className="mb-8">
            <Link href="/dashboard">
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
            </div>
          </div>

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
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="fechas">Fechas</TabsTrigger>
              <TabsTrigger value="predicciones">Predicciones</TabsTrigger>
              <TabsTrigger value="equipos">Equipos</TabsTrigger>
            </TabsList>

            <TabsContent value="fechas" className="space-y-6">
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
                      href={`/dashboard/tournament/${tournamentId}/round/${round.id}`}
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
                                  : round.status === RoundStatus.PREDICTION_OPEN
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
                                  : round.status === RoundStatus.IN_PROGRESS &&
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
                                  : round.status === RoundStatus.COMPLETED &&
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
                                  : round.status === RoundStatus.PREDICTION_OPEN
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
                                  : round.status === RoundStatus.PREDICTION_OPEN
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
                                : round.status === RoundStatus.PREDICTION_OPEN
                                ? "Predicciones Abiertas"
                                : round.status === RoundStatus.PREDICTION_CLOSED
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
                            round.status === RoundStatus.PREDICTION_CLOSED ||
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

            <TabsContent value="predicciones" className="space-y-6">
              <div className="space-y-4">
                {getPredictionsByRound().map((round, index) => (
                  <Card key={index}>
                    <Collapsible
                      open={openRounds[round.round] || false}
                      onOpenChange={() => toggleRound(round.round)}
                    >
                      <CollapsibleTrigger asChild>
                        <CardHeader className="cursor-pointer hover:bg-gray-50">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <Clock className="h-5 w-5" />
                              <CardTitle>{round.round}</CardTitle>
                              <Badge variant="secondary" className="ml-2">
                                {round.predictions.length} predicción
                                {round.predictions.length !== 1 ? "es" : ""}
                              </Badge>
                              {openRounds[round.round] ? (
                                <ChevronUp className="h-4 w-4" />
                              ) : (
                                <ChevronDown className="h-4 w-4" />
                              )}
                            </div>
                            <div className="flex items-center gap-2">
                              {round.status === "pending" ? (
                                <Badge
                                  variant="outline"
                                  className="text-orange-600 border-orange-600"
                                >
                                  Cierra en {round.closesIn}
                                </Badge>
                              ) : (
                                <>
                                  <Badge
                                    variant="outline"
                                    className="text-green-600 border-green-600"
                                  >
                                    +
                                    {round.predictions.reduce(
                                      (sum, pred) => sum + (pred.points || 0),
                                      0
                                    )}{" "}
                                    pts total
                                  </Badge>
                                  <Badge
                                    variant="outline"
                                    className="text-blue-600 border-blue-600"
                                  >
                                    $
                                    {round.predictions.reduce(
                                      (sum, pred) =>
                                        sum +
                                        Number.parseFloat(
                                          pred.prize?.replace("$", "") || "0"
                                        ),
                                      0
                                    )}{" "}
                                    total
                                  </Badge>
                                </>
                              )}
                            </div>
                          </div>
                        </CardHeader>
                      </CollapsibleTrigger>
                      <CollapsibleContent>
                        <CardContent>
                          <div className="space-y-6">
                            {round.predictions.map((prediction) => (
                              <div
                                key={prediction.id}
                                className="border rounded-lg p-4 bg-gray-50"
                              >
                                <div className="flex items-center justify-between mb-4">
                                  <div className="flex items-center gap-2">
                                    <h4 className="font-semibold">
                                      Predicción #{prediction.predictionNumber}
                                    </h4>
                                    {prediction.status === "completed" && (
                                      <div className="text-sm text-gray-600">
                                        {prediction.correctPredictions}/
                                        {prediction.totalPredictions} correctas
                                        • {prediction.exactPredictions} exactas
                                      </div>
                                    )}
                                  </div>
                                  {prediction.status === "completed" && (
                                    <div className="flex items-center gap-2">
                                      <Badge
                                        variant="outline"
                                        className="text-green-600 border-green-600"
                                      >
                                        +{prediction.points} pts
                                      </Badge>
                                      <Badge
                                        variant="outline"
                                        className="text-purple-600 border-purple-600"
                                      >
                                        #{prediction.ranking}
                                      </Badge>
                                      <Badge
                                        variant="outline"
                                        className="text-blue-600 border-blue-600"
                                      >
                                        {prediction.prize}
                                      </Badge>
                                    </div>
                                  )}
                                </div>
                                <div className="space-y-3">
                                  {prediction.matches.map(
                                    (match, matchIndex) => (
                                      <div
                                        key={matchIndex}
                                        className="flex items-center justify-between p-3 border rounded-lg bg-white"
                                      >
                                        <div>
                                          <div className="font-medium">
                                            {match.match}
                                          </div>
                                          <div className="text-sm text-green-600">
                                            Tu predicción: {match.prediction}
                                          </div>
                                          {match.result && (
                                            <div className="text-sm text-gray-600">
                                              Resultado: {match.result}
                                            </div>
                                          )}
                                        </div>
                                        {match.points !== undefined &&
                                          match.points !== null && (
                                            <Badge
                                              variant="outline"
                                              className="text-green-600 border-green-600"
                                            >
                                              +{match.points} pts
                                            </Badge>
                                          )}
                                      </div>
                                    )
                                  )}
                                </div>
                              </div>
                            ))}
                          </div>
                        </CardContent>
                      </CollapsibleContent>
                    </Collapsible>
                  </Card>
                ))}
                {/* {selectedTournament.total_predictions === 0 && (
                  <div className="text-center py-8 text-gray-500">
                    <p>No tienes predicciones en este torneo aún</p>
                    <p className="text-sm">
                      ¡Compra tickets para empezar a participar!
                    </p>
                  </div>
                )} */}
              </div>
            </TabsContent>

            <TabsContent value="equipos" className="space-y-6">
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
                                    src={team.teamLogoUrl || "/placeholder.svg"}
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
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </CardContent>
                </Card>
              )}
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </ProtectedRoute>
  );
}
