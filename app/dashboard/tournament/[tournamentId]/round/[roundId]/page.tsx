"use client";

import { ProtectedRoute } from "@/components/auth/protected-route";
import { AuthenticatedHeader } from "@/components/auth/authenticated-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Loader2, CalendarIcon, Zap } from "lucide-react";
import { useState, useEffect } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { api } from "@/lib/api";

enum RoundStatus {
  UPCOMING = "UPCOMING",
  PREDICTION_OPEN = "PREDICTION_OPEN",
  PREDICTION_CLOSED = "PREDICTION_CLOSED",
  IN_PROGRESS = "IN_PROGRESS",
  COMPLETED = "COMPLETED",
  CLOSED = "CLOSED",
}

interface Match {
  id: string;
  homeTeam: { id: string; name: string; logoUrl?: string };
  awayTeam: { id: string; name: string; logoUrl?: string };
  matchDate: Date;
  homeScore?: number;
  awayScore?: number;
  finished: boolean;
}

interface RoundDetail {
  id: string;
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

export default function FechaDetailPage() {
  const params = useParams();
  const roundId = params.roundId as string;
  const tournamentId = params.tournamentId as string;
  const router = useRouter();

  const [isLoading, setIsLoading] = useState(true);
  const [roundData, setRoundData] = useState<RoundDetail | null>(null);

  useEffect(() => {
    if (roundId) {
      fetchRoundDetail();
    }
  }, [roundId]);

  const fetchRoundDetail = async () => {
    setIsLoading(true);
    const data = await api.get<RoundDetail>(`/round/${roundId}`);

    setRoundData(data);

    setIsLoading(false);
  };

  if (isLoading) {
    return (
      <ProtectedRoute>
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
          <div className="flex flex-col items-center gap-4 text-gray-600">
            <Loader2 className="h-8 w-8 animate-spin" />
            <p>Cargando detalles de la fecha...</p>
          </div>
        </div>
      </ProtectedRoute>
    );
  }

  if (!roundData) {
    return (
      <ProtectedRoute>
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
          <div className="text-center">
            <p className="text-gray-600">Fecha no encontrada</p>
            <Link href={`/dashboard/tournament/${tournamentId}`}>
              <Button className="mt-4">Volver</Button>
            </Link>
          </div>
        </div>
      </ProtectedRoute>
    );
  }

  const allMatchesHaveResults = roundData.matches.every(
    (m) =>
      m.homeScore !== null &&
      m.homeScore !== undefined &&
      m.awayScore !== null &&
      m.awayScore !== undefined,
  );

  const canCloseRound =
    roundData.status === RoundStatus.COMPLETED && allMatchesHaveResults;

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-gray-50">
        <AuthenticatedHeader />

        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Back button */}
          <div className="mb-4">
            <Link href={`/dashboard/tournament/${tournamentId}`}>
              <Button
                variant="ghost"
                size="sm"
                className="flex items-center gap-2"
              >
                <ArrowLeft className="h-4 w-4" />
                Volver
              </Button>
            </Link>
          </div>

          {/* Header info */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
            {/* Left side: title + status */}
            <div className="flex flex-col">
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-1 sm:mb-2">
                {roundData.name}
              </h1>

              <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                <Badge
                  className={`text-xs sm:text-sm px-2 py-0.5 ${
                    roundData.status === RoundStatus.PREDICTION_OPEN
                      ? "bg-green-600 text-white"
                      : roundData.status === RoundStatus.IN_PROGRESS
                        ? "border border-blue-600 text-blue-700"
                        : roundData.status === RoundStatus.PREDICTION_CLOSED
                          ? "bg-yellow-100 text-yellow-800 border border-yellow-300"
                          : roundData.status === RoundStatus.CLOSED
                            ? "bg-red-600 text-white"
                            : "bg-gray-200 text-gray-700"
                  }`}
                >
                  {roundData.status === RoundStatus.PREDICTION_OPEN
                    ? "Abierta para Predicciones"
                    : roundData.status === RoundStatus.PREDICTION_CLOSED
                      ? "Predicciones Cerradas"
                      : roundData.status === RoundStatus.IN_PROGRESS
                        ? "Partidos en Curso"
                        : roundData.status === RoundStatus.COMPLETED
                          ? "Finalizada"
                          : roundData.status === RoundStatus.CLOSED
                            ? "Cerrada"
                            : "Programada"}
                </Badge>

                <span className="text-sm text-gray-600 whitespace-nowrap">
                  {roundData.matches.length} partidos
                </span>
              </div>
            </div>

            {/* Right side: action button */}
            <div className="w-full sm:w-auto">
              <Button
                className="w-full sm:w-auto flex items-center justify-center gap-2"
                disabled={roundData.status !== RoundStatus.PREDICTION_OPEN}
                onClick={() =>
                  router.push(
                    `/dashboard/tournament/${tournamentId}/round/${roundData.id}/prediction`,
                  )
                }
              >
                <Zap className="h-4 w-4" />
                Hacer Predicción
              </Button>
            </div>
          </div>

          {/* Partidos */}
          <Card>
            <CardHeader>
              <CardTitle className="text-xl font-semibold">
                Partidos de la Fecha
              </CardTitle>
            </CardHeader>

            <CardContent>
              <div className="flex flex-col gap-4">
                {roundData.matches.map((match) => {
                  const matchDate = new Date(match.matchDate);
                  const now = new Date();

                  const hasStarted = now >= matchDate;
                  const isFinished = match.finished;
                  const hasScores =
                    match.homeScore !== null &&
                    match.homeScore !== undefined &&
                    match.awayScore !== null &&
                    match.awayScore !== undefined;

                  const displayHome = hasScores
                    ? match.homeScore
                    : hasStarted
                      ? 0
                      : null;
                  const displayAway = hasScores
                    ? match.awayScore
                    : hasStarted
                      ? 0
                      : null;

                  let matchLabel = "";
                  if (!hasStarted) matchLabel = "Programado";
                  else if (hasStarted && !isFinished) matchLabel = "En curso";
                  else if (isFinished) matchLabel = "Finalizado";

                  return (
                    <div
                      key={match.id}
                      className={`rounded-xl border p-4 hover:shadow-sm transition-all bg-white ${
                        isFinished ? "opacity-90" : ""
                      }`}
                    >
                      {/* --- MOBILE LAYOUT --- */}
                      <div className="flex flex-col items-center text-center gap-2 sm:hidden">
                        {/* Línea de equipos con “vs” */}
                        <div className="flex items-center justify-center gap-2 flex-wrap">
                          <div className="flex items-center gap-1">
                            <img
                              src={match.homeTeam.logoUrl || "/placeholder.svg"}
                              alt={match.homeTeam.name}
                              className="w-7 h-7 rounded-md"
                            />
                            <span className="font-medium text-gray-900 text-sm">
                              {match.homeTeam.name}
                            </span>
                          </div>

                          <span className="text-gray-500 text-sm font-medium">
                            vs
                          </span>

                          <div className="flex items-center gap-1">
                            <span className="font-medium text-gray-900 text-sm">
                              {match.awayTeam.name}
                            </span>
                            <img
                              src={match.awayTeam.logoUrl || "/placeholder.svg"}
                              alt={match.awayTeam.name}
                              className="w-7 h-7 rounded-md"
                            />
                          </div>
                        </div>

                        {/* Resultado */}
                        {displayHome !== null && displayAway !== null && (
                          <div className="flex items-center justify-center gap-3 mt-1 px-3 py-1.5 bg-gray-50 rounded-lg">
                            <span className="text-lg font-bold">
                              {displayHome}
                            </span>
                            <span className="text-gray-400 font-medium">-</span>
                            <span className="text-lg font-bold">
                              {displayAway}
                            </span>
                          </div>
                        )}

                        {/* Estado y fecha */}
                        <div className="flex flex-col items-center mt-1 text-xs">
                          {matchLabel === "Programado" ? (
                            <>
                              <span className="text-gray-500 font-medium">
                                Programado
                              </span>
                              <span className="text-[11px] text-gray-400">
                                {matchDate.toLocaleDateString("es-AR", {
                                  day: "numeric",
                                  month: "short",
                                  hour: "2-digit",
                                  minute: "2-digit",
                                })}
                              </span>
                            </>
                          ) : matchLabel === "En curso" ? (
                            <span className="text-blue-600 flex items-center gap-1 animate-pulse font-medium">
                              <span className="inline-block w-2 h-2 bg-blue-600 rounded-full"></span>
                              En curso
                            </span>
                          ) : (
                            <>
                              <span className="text-gray-600 font-medium">
                                Finalizado
                              </span>
                              <span className="text-[11px] text-gray-400">
                                {matchDate.toLocaleDateString("es-AR", {
                                  day: "numeric",
                                  month: "short",
                                  hour: "2-digit",
                                  minute: "2-digit",
                                })}
                              </span>
                            </>
                          )}
                        </div>
                      </div>

                      {/* --- DESKTOP LAYOUT --- */}
                      <div className="hidden sm:flex flex-row items-center justify-between flex-1">
                        {/* Local */}
                        <div className="flex items-center gap-2 sm:justify-end flex-1">
                          <span className="hidden sm:inline font-medium text-right">
                            {match.homeTeam.name}
                          </span>
                          <img
                            src={match.homeTeam.logoUrl || "/placeholder.svg"}
                            alt={match.homeTeam.name}
                            className="w-8 h-8 rounded-md"
                          />
                          <span className="sm:hidden font-medium">
                            {match.homeTeam.name}
                          </span>
                        </div>

                        {/* Resultado + Estado */}
                        <div className="flex flex-col items-center text-center min-w-[100px]">
                          <div className="flex items-center gap-3 px-3 py-2 bg-gray-50 rounded-lg justify-center">
                            {displayHome !== null && displayAway !== null ? (
                              <>
                                <span className="text-xl font-bold">
                                  {displayHome}
                                </span>
                                <span className="text-gray-400 font-medium">
                                  -
                                </span>
                                <span className="text-xl font-bold">
                                  {displayAway}
                                </span>
                              </>
                            ) : (
                              <span className="text-gray-400 font-medium">
                                vs
                              </span>
                            )}
                          </div>

                          <div className="flex flex-col mt-1 items-center">
                            {matchLabel === "Programado" ? (
                              <>
                                <span className="text-xs text-gray-500 font-medium">
                                  Programado
                                </span>
                                <span className="text-[11px] text-gray-400">
                                  {matchDate.toLocaleDateString("es-AR", {
                                    day: "numeric",
                                    month: "short",
                                    hour: "2-digit",
                                    minute: "2-digit",
                                  })}
                                </span>
                              </>
                            ) : matchLabel === "En curso" ? (
                              <span className="text-xs text-blue-600 flex items-center gap-1 animate-pulse font-medium">
                                <span className="inline-block w-2 h-2 bg-blue-600 rounded-full"></span>
                                En curso
                              </span>
                            ) : (
                              <span className="text-xs text-gray-500 font-medium">
                                Finalizado
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Visitante */}
                        <div className="flex items-center gap-2 flex-1">
                          <img
                            src={match.awayTeam.logoUrl || "/placeholder.svg"}
                            alt={match.awayTeam.name}
                            className="w-8 h-8 rounded-md"
                          />
                          <span className="font-medium">
                            {match.awayTeam.name}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </ProtectedRoute>
  );
}
