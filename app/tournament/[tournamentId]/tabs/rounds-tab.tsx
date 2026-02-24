"use client";

import { useEffect, useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Loader2 } from "lucide-react";
import Link from "next/link";
import { api } from "@/lib/api";
import { RoundStatus } from "@/common/enums";
import { TabsContent } from "@/components/ui/tabs";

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

export function RoundsTab({ tournamentId }: { tournamentId: string }) {
  const [rounds, setRounds] = useState<Round[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const fetchRounds = async () => {
      setIsLoading(true);
      try {
        const res = await api.get<Round[]>(`/round/tournament/${tournamentId}`);
        setRounds(res);
      } catch (err) {
        console.error("Error fetching rounds:", err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchRounds();
  }, [tournamentId]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8 text-gray-600">
        <Loader2 className="h-5 w-5 animate-spin mr-2" />
        Cargando fechas del torneo...
      </div>
    );
  }

  return (
    <TabsContent value="rounds" className="space-y-6">
      {isLoading ? (
                <div className="flex items-center justify-center py-8">
                  <div className="flex items-center gap-2 text-gray-600">
                    <Loader2 className="h-5 w-5 animate-spin" />
                    Cargando fechas del torneo...
                  </div>
                </div>
              ) : (
                <div>
                  {rounds.map((round) => (
                    <Link
                      key={round.id}
                      href={`/tournament/${tournamentId}/round/${round.id}`}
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
  );
}
