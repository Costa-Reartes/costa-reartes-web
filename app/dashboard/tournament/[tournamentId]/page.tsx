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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Users,
  DollarSign,
  Target,
  Clock,
  Loader2,
  ArrowLeft,
  ChevronUp,
  ChevronDown,
} from "lucide-react";
import { useState, useEffect } from "react";
import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { NextCloseTimeCard } from "@/components/ui/next-close-time-card";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@radix-ui/react-collapsible";
import { formatDistanceToNow } from "date-fns";
import { es } from "date-fns/locale";
import { api } from "@/lib/api";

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

enum PredictionPaymentStatus {
  PENDING = "PENDING",
  PAID = "PAID",
  CANCELLED = "CANCELLED",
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

interface TournamentInfo {
  id: string;
  tournamentName: string;
  leagueName: string;
}

interface MatchPredictionResult {
  match: string;
  prediction: string;
  result: string | null;
  points: number | null;
}

interface UserPrediction {
  id: string;
  predictionNumber: number;
  status: PredictionPaymentStatus;
  ranking: number;
  points: number | null;
  correctPredictions: number;
  exactPredictions: number;
  totalPredictions: number;
  matches: MatchPredictionResult[];
}

interface UserPredictions {
  round: string;
  status: string;
  closesAt: string;
  predictions: UserPrediction[];
}

export default function TournamentDashboard() {
  const params = useParams();
  const tournamentId = params.tournamentId as string;

  const [openRounds, setOpenRounds] = useState<{ [key: string]: boolean }>({});

  const [isLoadingPage, setIsLoadingPage] = useState(true);
  const [isLoadingStats, setIsLoadingStats] = useState(false);
  const [isLoadingRounds, setIsLoadingRounds] = useState(false);
  const [isLoadingTeams, setIsLoadingTeams] = useState(false);
  const [isLoadingUserPredictions, setIsLoadingUserPredictions] =
    useState(false);

  const [tournamentInfo, setTournamentInfo] = useState<TournamentInfo | null>(
    null,
  );
  const [statsData, setStatsData] = useState<TournamentStats>();
  const [roundsData, setRoundsData] = useState<Round[]>([]);
  const [teamsData, setTeamsData] = useState<TeamStanding[]>([]);
  const [userPredictionsData, setUserPredictionsData] = useState<
    UserPredictions[]
  >([]);

  const searchParams = useSearchParams();
  const router = useRouter();

  const validTabs = ["fechas", "predicciones", "equipos"];
  const tabParam = searchParams.get("tab");

  const initialTab = validTabs.includes(tabParam || "") ? tabParam! : "fechas";
  const [activeTab, setActiveTab] = useState(initialTab);

  useEffect(() => {
    const param = searchParams.get("tab");
    if (param && validTabs.includes(param) && param !== activeTab) {
      setActiveTab(param);
    } else if (param && !validTabs.includes(param)) {
      setActiveTab("fechas");
    }
  }, [searchParams, activeTab]);

  const fetchTournamentInfo = async () => {
    const data = await api.get<{
      id: string;
      name: string;
      league: { name: string };
    }>(`/tournament/${tournamentId}`);

    setTournamentInfo({
      id: data.id,
      tournamentName: data.name,
      leagueName: data.league.name,
    });
  };

  const fetchStats = async () => {
    setIsLoadingStats(true);

    const stats = await api.get<TournamentStats>(
      `/tournament/${tournamentId}/stats`,
    );

    setStatsData(stats);
    setIsLoadingStats(false);
  };

  const fetchRounds = async () => {
    if (roundsData && roundsData.length > 0) return;
    setIsLoadingRounds(true);

    const rounds = await api.get<Round[]>(`/round/tournament/${tournamentId}`);

    setRoundsData(rounds);
    setIsLoadingRounds(false);
  };

  const fetchTeams = async () => {
    if (teamsData && teamsData.length > 0) return;

    setIsLoadingTeams(true);
    const teams = await api.get<TeamStanding[]>(
      `/team/tournament/${tournamentId}/standings`,
    );

    setTeamsData(teams);
    setIsLoadingTeams(false);
  };

  const fetchUserPredictions = async () => {
    if (teamsData && teamsData.length > 0) return;

    setIsLoadingUserPredictions(true);
    const userPredictions = await api.get<UserPredictions[]>(
      `/tournament/${tournamentId}/user-predictions`,
    );

    setUserPredictionsData(userPredictions);
    setIsLoadingUserPredictions(false);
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
      case "predicciones":
        fetchUserPredictions();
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
          <div className="mb-8">
            <Link href="/dashboard">
              <Button variant="ghost" size="sm" className="mb-4">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Volver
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

          {/* Stats Section */}
          <div className="mb-8">
            {/* Desktop View */}
            <div className="hidden md:grid md:grid-cols-4 gap-6">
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

            {/* Mobile View - Collapsible */}
            <div className="md:hidden">
              <details className="bg-white border rounded-lg shadow-sm">
                <summary className="flex justify-between items-center px-4 py-3 cursor-pointer">
                  <span className="font-semibold text-gray-900">
                    Ver estadísticas
                  </span>
                  <ChevronDown className="h-5 w-5 text-gray-500 transition-transform group-open:rotate-180" />
                </summary>
                <div className="p-4 space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Card className="p-3">
                      <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium flex items-center gap-1">
                          <Users className="h-4 w-4 text-gray-500" />{" "}
                          Participantes
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="text-lg font-semibold">
                          {statsData?.totalParticipants}
                        </div>
                      </CardContent>
                    </Card>

                    <Card className="p-3">
                      <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium flex items-center gap-1">
                          <DollarSign className="h-4 w-4 text-gray-500" />{" "}
                          Recaudación
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="text-lg font-semibold">
                          ${statsData?.monthlyRevenue.toLocaleString()}
                        </div>
                      </CardContent>
                    </Card>

                    <Card className="p-3">
                      <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium flex items-center gap-1">
                          <Target className="h-4 w-4 text-gray-500" /> Costo
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="text-lg font-semibold">
                          ${statsData?.predictionCost}
                        </div>
                      </CardContent>
                    </Card>

                    <Card className="p-3">
                      <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium flex items-center gap-1">
                          <Clock className="h-4 w-4 text-gray-500" /> Cierre
                        </CardTitle>
                      </CardHeader>
                      <NextCloseTimeCard
                        nextCloseTime={statsData?.nextCloseTime}
                        nextCloseRoundName={statsData?.nextCloseRoundName}
                      />
                    </Card>
                  </div>
                </div>
              </details>
            </div>
          </div>

          <Tabs
            value={activeTab}
            onValueChange={(value) => {
              setActiveTab(value);

              const params = new URLSearchParams(window.location.search);

              params.set("tab", value);

              router.replace(`?${params.toString()}`, { scroll: false });
            }}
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
                                : "hover:bg-gray-50"
                        }`}
                      >
                        <CardHeader className="pb-2 sm:pb-4">
                          <div className="flex flex-col gap-1 sm:gap-2">
                            {/* Primera fila: título + badge */}
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <CardTitle className="text-base sm:text-lg font-semibold text-gray-900 leading-tight">
                                {round.name}
                              </CardTitle>

                              <Badge
                                variant={
                                  round.status === RoundStatus.IN_PROGRESS ||
                                  round.status === RoundStatus.PREDICTION_OPEN
                                    ? "default"
                                    : "outline"
                                }
                                className={`text-xs sm:text-sm ${
                                  round.status === RoundStatus.IN_PROGRESS
                                    ? "bg-blue-600 text-white"
                                    : round.status ===
                                        RoundStatus.PREDICTION_OPEN
                                      ? "bg-green-600 text-white"
                                      : round.status ===
                                          RoundStatus.PREDICTION_CLOSED
                                        ? "border-amber-500 text-amber-700"
                                        : "border-gray-300 text-gray-700"
                                }`}
                              >
                                {round.status === RoundStatus.IN_PROGRESS
                                  ? "En Curso"
                                  : round.status === RoundStatus.PREDICTION_OPEN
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

                            {/* Segunda fila: descripción */}
                            <CardDescription className="text-xs sm:text-sm text-gray-600 leading-snug">
                              {round.matches.length} partidos •{" "}
                              {round.status === RoundStatus.UPCOMING &&
                              round.predictionStartAt
                                ? `Abre: ${new Date(
                                    round.predictionStartAt,
                                  ).toLocaleDateString("es-AR", {
                                    day: "numeric",
                                    month: "short",
                                    hour: "2-digit",
                                    minute: "2-digit",
                                  })}`
                                : round.status === RoundStatus.PREDICTION_OPEN
                                  ? `Cierra: ${new Date(
                                      round.predictionCloseAt,
                                    ).toLocaleDateString("es-AR", {
                                      day: "numeric",
                                      month: "short",
                                      hour: "2-digit",
                                      minute: "2-digit",
                                    })}`
                                  : round.status ===
                                      RoundStatus.PREDICTION_CLOSED
                                    ? `Cerrado: ${new Date(
                                        round.predictionCloseAt,
                                      ).toLocaleDateString("es-AR", {
                                        day: "numeric",
                                        month: "short",
                                        hour: "2-digit",
                                        minute: "2-digit",
                                      })}`
                                    : round.status === RoundStatus.COMPLETED &&
                                        round.lastMatchAt
                                      ? `Finalizada: ${new Date(
                                          round.lastMatchAt,
                                        ).toLocaleDateString("es-AR", {
                                          day: "numeric",
                                          month: "short",
                                        })}`
                                      : round.status === RoundStatus.CLOSED &&
                                          round.lastMatchAt
                                        ? `Cerrada el: ${new Date(
                                            round.lastMatchAt,
                                          ).toLocaleDateString("es-AR", {
                                            day: "numeric",
                                            month: "short",
                                            hour: "2-digit",
                                            minute: "2-digit",
                                          })}`
                                        : ""}
                            </CardDescription>
                          </div>
                        </CardHeader>

                        <CardContent className="pt-1 sm:pt-2">
                          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center text-xs sm:text-sm text-gray-700 gap-1 sm:gap-0">
                            <span>
                              {round.predictions} predicciones{" "}
                              {round.status === RoundStatus.UPCOMING
                                ? "• Se abrirá automáticamente"
                                : round.status === RoundStatus.IN_PROGRESS ||
                                    round.status === RoundStatus.PREDICTION_OPEN
                                  ? `• Recaudado: $${round.revenue?.toLocaleString()}`
                                  : `• Distribuido: $${round.distributed?.toLocaleString()} • ${round.winners} ganadores`}
                            </span>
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
                {isLoadingUserPredictions ? (
                  <div className="flex items-center justify-center py-8 text-gray-600">
                    <Loader2 className="h-5 w-5 animate-spin mr-2" />
                    Cargando tus predicciones...
                  </div>
                ) : userPredictionsData && userPredictionsData.length > 0 ? (
                  userPredictionsData.map((round, index) => (
                    <Card key={index} className="overflow-hidden">
                      <Collapsible
                        open={openRounds[round.round] || false}
                        onOpenChange={() => toggleRound(round.round)}
                      >
                        {/* ===== HEADER ===== */}
                        <CollapsibleTrigger asChild>
                          <CardHeader className="cursor-pointer hover:bg-gray-50 transition-colors p-4 sm:p-5">
                            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                              {/* Left side: round info */}
                              <div className="flex items-center gap-2 flex-wrap">
                                <Clock className="h-4 w-4 text-gray-600 shrink-0" />
                                <CardTitle className="text-base sm:text-lg font-semibold text-gray-900">
                                  {round.round}
                                </CardTitle>
                                <Badge
                                  variant="secondary"
                                  className="text-xs sm:text-sm"
                                >
                                  {round.predictions.length} predicción
                                  {round.predictions.length !== 1 ? "es" : ""}
                                </Badge>
                                {openRounds[round.round] ? (
                                  <ChevronUp className="h-4 w-4 text-gray-500 shrink-0" />
                                ) : (
                                  <ChevronDown className="h-4 w-4 text-gray-500 shrink-0" />
                                )}
                              </div>

                              {/* Right side: time / points */}
                              <div className="flex items-center gap-2 text-xs sm:text-sm">
                                {round.status === "PREDICTION_OPEN" ? (
                                  <Badge
                                    variant="outline"
                                    className="text-orange-600 border-orange-600 whitespace-nowrap"
                                  >
                                    Cierra en{" "}
                                    {formatDistanceToNow(
                                      new Date(round.closesAt),
                                      {
                                        locale: es,
                                      },
                                    )}
                                  </Badge>
                                ) : (
                                  <Badge
                                    variant="outline"
                                    className="text-green-600 border-green-600 whitespace-nowrap"
                                  >
                                    +
                                    {round.predictions.reduce(
                                      (max, pred) =>
                                        max > pred.points! ? max : pred.points!,
                                      0,
                                    )}{" "}
                                    pts total
                                  </Badge>
                                )}
                              </div>
                            </div>
                          </CardHeader>
                        </CollapsibleTrigger>

                        {/* ===== CONTENT ===== */}
                        <CollapsibleContent>
                          <CardContent className="p-3 sm:p-5 space-y-4">
                            {round.predictions.map((prediction) => {
                              const isPaid =
                                prediction.status ===
                                PredictionPaymentStatus.PAID;
                              const isPending =
                                prediction.status ===
                                PredictionPaymentStatus.PENDING;
                              const isCancelled =
                                prediction.status ===
                                PredictionPaymentStatus.CANCELLED;

                              return (
                                <Collapsible
                                  key={prediction.id}
                                  open={openRounds[prediction.id] || false}
                                  onOpenChange={() =>
                                    setOpenRounds((prev) => ({
                                      ...prev,
                                      [prediction.id]: !prev[prediction.id],
                                    }))
                                  }
                                >
                                  <Card
                                    className={`border rounded-lg p-3 sm:p-4 space-y-3 transition-all ${
                                      isCancelled
                                        ? "bg-gray-100 border-gray-300 opacity-70"
                                        : isPending
                                          ? "bg-amber-50 border-amber-200"
                                          : "bg-white border-gray-200"
                                    }`}
                                  >
                                    {/* ===== HEADER DE PREDICCIÓN ===== */}
                                    <CollapsibleTrigger asChild>
                                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 cursor-pointer">
                                        <div className="flex flex-wrap items-center gap-1 sm:gap-2">
                                          <h4 className="font-semibold text-sm sm:text-base">
                                            #{prediction.predictionNumber}
                                          </h4>

                                          <div className="text-xs sm:text-sm text-gray-600">
                                            {prediction.correctPredictions}/
                                            {prediction.totalPredictions}{" "}
                                            correctas •{" "}
                                            {prediction.exactPredictions}{" "}
                                            exactas
                                          </div>

                                          {isPending && (
                                            <Badge
                                              variant="outline"
                                              className="text-amber-700 border-amber-400 bg-amber-100 text-[11px] sm:text-xs"
                                            >
                                              Pendiente de pago
                                            </Badge>
                                          )}
                                          {isCancelled && (
                                            <Badge
                                              variant="outline"
                                              className="text-gray-600 border-gray-400 bg-gray-200 text-[11px] sm:text-xs"
                                            >
                                              Cancelada
                                            </Badge>
                                          )}
                                        </div>

                                        <div className="flex items-center gap-2">
                                          {prediction.points !== null &&
                                            !isCancelled && (
                                              <Badge
                                                variant="outline"
                                                className="text-xs sm:text-sm text-green-600 border-green-600"
                                              >
                                                +{prediction.points} pts
                                              </Badge>
                                            )}
                                          {openRounds[prediction.id] ? (
                                            <ChevronUp className="h-4 w-4 text-gray-500" />
                                          ) : (
                                            <ChevronDown className="h-4 w-4 text-gray-500" />
                                          )}
                                        </div>
                                      </div>
                                    </CollapsibleTrigger>

                                    {/* ===== MENSAJES DE ESTADO ===== */}
                                    {isCancelled && (
                                      <p className="text-xs text-gray-500 italic">
                                        Esta predicción fue cancelada y no tiene
                                        validez.
                                      </p>
                                    )}
                                    {isPending && (
                                      <p className="text-xs text-amber-700 italic">
                                        El pago aún no fue confirmado.
                                      </p>
                                    )}

                                    {/* ===== LISTA DE PARTIDOS (COLLAPSIBLE) ===== */}
                                    <CollapsibleContent>
                                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3 mt-3">
                                        {prediction.matches.map(
                                          (match, matchIndex) => (
                                            <div
                                              key={matchIndex}
                                              className={`p-2 sm:p-3 border rounded-lg flex justify-between items-start transition-all ${
                                                isCancelled
                                                  ? "bg-gray-50 border-gray-200"
                                                  : isPending
                                                    ? "bg-amber-50 border-amber-100"
                                                    : "bg-gray-50 border-gray-200"
                                              }`}
                                            >
                                              <div className="space-y-0.5">
                                                <div className="font-medium text-sm sm:text-base">
                                                  {match.match}
                                                </div>
                                                <div
                                                  className={`text-xs sm:text-sm ${
                                                    isCancelled
                                                      ? "text-gray-500 line-through"
                                                      : "text-green-600"
                                                  }`}
                                                >
                                                  Tu predicción:{" "}
                                                  {match.prediction}
                                                </div>
                                                {match.result && (
                                                  <div className="text-xs sm:text-sm text-gray-600">
                                                    Resultado: {match.result}
                                                  </div>
                                                )}
                                              </div>

                                              {match.points !== null &&
                                                !isCancelled && (
                                                  <Badge
                                                    variant="outline"
                                                    className="text-[10px] sm:text-xs whitespace-nowrap text-green-600 border-green-600"
                                                  >
                                                    +{match.points} pts
                                                  </Badge>
                                                )}
                                            </div>
                                          ),
                                        )}
                                      </div>
                                    </CollapsibleContent>
                                  </Card>
                                </Collapsible>
                              );
                            })}
                          </CardContent>
                        </CollapsibleContent>
                      </Collapsible>
                    </Card>
                  ))
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    <p>No tenés predicciones aún en este torneo.</p>
                  </div>
                )}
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
                              <td className="p-2 align-top">
                                <div className="flex items-start gap-2 min-w-0 max-w-[160px] sm:max-w-none">
                                  <img
                                    src={team.teamLogoUrl || "/placeholder.svg"}
                                    alt={team.teamName}
                                    className="w-6 h-6 flex-shrink-0 mt-0.5"
                                  />
                                  <span className="font-medium text-sm text-gray-900 leading-tight whitespace-normal break-words">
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
