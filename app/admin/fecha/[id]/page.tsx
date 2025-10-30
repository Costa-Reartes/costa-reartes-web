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
import {
  ArrowLeft,
  Edit,
  Upload,
  Eye,
  Loader2,
  CalendarIcon,
} from "lucide-react";
import { useState, useEffect } from "react";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { format } from "date-fns";
import { es } from "date-fns/locale";

enum RoundStatus {
  UPCOMING = "UPCOMING",
  PREDICTION_OPEN = "PREDICTION_OPEN",
  PREDICTION_CLOSED = "PREDICTION_CLOSED",
  IN_PROGRESS = "IN_PROGRESS",
  COMPLETED = "COMPLETED",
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
  const searchParams = useSearchParams();
  const roundId = params.id as string;
  const tournamentId = searchParams.get("tournamentId");

  const [isLoading, setIsLoading] = useState(true);
  const [roundData, setRoundData] = useState<RoundDetail | null>(null);

  const [resultModalOpen, setResultModalOpen] = useState(false);
  const [currentMatch, setCurrentMatch] = useState<Match | null>(null);
  const [homeScore, setHomeScore] = useState<number | "">("");
  const [awayScore, setAwayScore] = useState<number | "">("");
  const [savingResult, setSavingResult] = useState(false);

  const openResultModal = (match: Match) => {
    setCurrentMatch(match);
    setHomeScore(match.homeScore ?? "");
    setAwayScore(match.awayScore ?? "");
    setResultModalOpen(true);
  };

  const handleSaveResult = async () => {
    if (!currentMatch) return;
    if (homeScore === "" || awayScore === "")
      return alert("Completa ambos scores");

    setSavingResult(true);
    try {
      const response = await fetch(
        `http://localhost:4000/match/${currentMatch.id}/result`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("auth_token")}`,
          },
          body: JSON.stringify({ homeScore, awayScore }),
        }
      );

      if (!response.ok) {
        const text = await response.text();
        console.error("Error guardando resultado:", text);
        return alert("Error al guardar resultado");
      }

      setResultModalOpen(false);
      fetchRoundDetail(); // recarga la info del round
    } catch (error) {
      console.error(error);
      alert("Error de red al guardar resultado");
    } finally {
      setSavingResult(false);
    }
  };

  useEffect(() => {
    if (roundId) {
      fetchRoundDetail();
    }
  }, [roundId]);

  const fetchRoundDetail = async () => {
    setIsLoading(true);
    try {
      const response = await fetch(`http://localhost:4000/round/${roundId}`, {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("auth_token")}`,
        },
      });

      if (!response.ok) throw new Error("Error al cargar fecha");

      const data = await response.json();
      setRoundData(data);
    } catch (error) {
      console.error("Error fetching round detail:", error);
    } finally {
      setIsLoading(false);
    }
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
            <Link href={`/admin?tournamentId=${tournamentId}`}>
              <Button className="mt-4">Volver al Panel</Button>
            </Link>
          </div>
        </div>
      </ProtectedRoute>
    );
  }

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-gray-50">
        <AuthenticatedHeader />

        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="mb-6">
            <Link href={`/admin?tournamentId=${tournamentId}`}>
              <Button variant="ghost" size="sm">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Volver al Panel
              </Button>
            </Link>
          </div>

          <div className="flex justify-between items-start mb-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                {roundData.name}
              </h1>
              <div className="flex items-center gap-3">
                <Badge
                  variant={
                    roundData.status === RoundStatus.PREDICTION_OPEN
                      ? "default"
                      : roundData.status === RoundStatus.IN_PROGRESS
                      ? "outline"
                      : roundData.status === RoundStatus.PREDICTION_CLOSED
                      ? "secondary"
                      : "secondary"
                  }
                  className={
                    roundData.status === RoundStatus.PREDICTION_OPEN
                      ? "bg-green-600"
                      : roundData.status === RoundStatus.IN_PROGRESS
                      ? "border border-green-600 text-green-700"
                      : roundData.status === RoundStatus.PREDICTION_CLOSED
                      ? "bg-yellow-100 text-yellow-800 border border-yellow-300"
                      : ""
                  }
                >
                  {roundData.status === RoundStatus.PREDICTION_OPEN
                    ? "Abierta para Predicciones"
                    : roundData.status === RoundStatus.PREDICTION_CLOSED
                    ? "Predicciones Cerradas"
                    : roundData.status === RoundStatus.IN_PROGRESS
                    ? "Partidos en Curso"
                    : roundData.status === RoundStatus.COMPLETED
                    ? "Cerrada"
                    : "Programada"}
                </Badge>

                <span className="text-sm text-gray-600">
                  {roundData.matches.length} partidos
                </span>
              </div>
            </div>

            <div className="flex gap-2">
              <Link
                href={`/admin/fecha/${roundId}/editar?tournamentId=${tournamentId}`}
              >
                <Button>
                  <Edit className="h-4 w-4 mr-2" />
                  Editar Fecha
                </Button>
              </Link>
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-6 mb-8">
            <Card>
              <CardHeader>
                <CardTitle className="text-sm font-medium">
                  Inicio de Predicciones
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-lg font-semibold">
                  {roundData.predictionStartAt
                    ? format(roundData.predictionStartAt, "PPP 'a las' HH:mm", {
                        locale: es,
                      })
                    : "-"}
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-sm font-medium">
                  Cierre de Predicciones
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-lg font-semibold">
                  {roundData.predictionCloseAt
                    ? format(roundData.predictionCloseAt, "PPP 'a las' HH:mm", {
                        locale: es,
                      })
                    : "-"}
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-sm font-medium">
                  Rango de Partidos
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-lg font-semibold">
                  {roundData.firstMatchAt
                    ? format(roundData.firstMatchAt, "PPP 'a las' HH:mm", {
                        locale: es,
                      })
                    : "-"}{" "}
                  -{" "}
                  {roundData.lastMatchAt
                    ? format(roundData.lastMatchAt, "PPP 'a las' HH:mm", {
                        locale: es,
                      })
                    : "-"}
                </p>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="text-xl font-semibold">
                Partidos de la Fecha
              </CardTitle>
              <CardDescription>
                {roundData.status === RoundStatus.COMPLETED
                  ? "Resultados finales"
                  : roundData.status === RoundStatus.IN_PROGRESS
                  ? "Partidos en curso"
                  : roundData.status === RoundStatus.PREDICTION_OPEN
                  ? "Predicciones abiertas"
                  : roundData.status === RoundStatus.PREDICTION_CLOSED
                  ? "Esperando inicio de los partidos"
                  : "Partidos programados"}
              </CardDescription>
            </CardHeader>

            <CardContent>
              <div className="flex flex-col gap-4">
                {roundData.matches.map((match) => {
                  const matchDate = new Date(match.matchDate);
                  const now = new Date();
                  const hasPassed = matchDate < now;
                  const showScores =
                    match.homeScore !== null && match.awayScore !== null;

                  return (
                    <div
                      key={match.id}
                      className="flex flex-col sm:flex-row items-center justify-between rounded-xl border p-4 hover:shadow-sm transition-all bg-white"
                    >
                      {/* Equipos y resultado */}
                      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 flex-1">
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

                        {/* Resultado */}
                        <div className="flex items-center gap-3 px-3 py-2 bg-gray-50 rounded-lg min-w-[90px] justify-center">
                          {showScores ? (
                            <>
                              <span className="text-xl font-bold">
                                {match.homeScore}
                              </span>
                              <span className="text-gray-400 font-medium">
                                -
                              </span>
                              <span className="text-xl font-bold">
                                {match.awayScore}
                              </span>
                            </>
                          ) : (
                            <span className="text-gray-400 font-medium">
                              vs
                            </span>
                          )}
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

                      {/* Fecha o botón de acción */}
                      <div className="flex items-center justify-end mt-3 sm:mt-0 w-full sm:w-auto">
                        {!hasPassed ? (
                          <div className="text-sm text-gray-600 flex items-center gap-2 bg-gray-100 px-3 py-1 rounded-md">
                            <CalendarIcon className="h-4 w-4 text-gray-500" />
                            {matchDate.toLocaleDateString("es-AR", {
                              day: "numeric",
                              month: "short",
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </div>
                        ) : (
                          <Button
                            size="sm"
                            variant={showScores ? "secondary" : "default"}
                            onClick={() => openResultModal(match)}
                          >
                            <Upload className="h-4 w-4 mr-2" />
                            {showScores
                              ? "Editar Resultado"
                              : "Ingresar Resultado"}
                          </Button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </div>
        <Dialog open={resultModalOpen} onOpenChange={setResultModalOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Cargar Resultado</DialogTitle>
            </DialogHeader>
            <div className="flex gap-4 mb-4">
              <div>
                <Label>{currentMatch?.homeTeam.name}</Label>
                <Input
                  type="number"
                  value={homeScore}
                  onChange={(e) => setHomeScore(Number(e.target.value))}
                />
              </div>
              <div>
                <Label>{currentMatch?.awayTeam.name}</Label>
                <Input
                  type="number"
                  value={awayScore}
                  onChange={(e) => setAwayScore(Number(e.target.value))}
                />
              </div>
            </div>
            <DialogFooter className="flex justify-end gap-2">
              <Button
                variant="outline"
                onClick={() => setResultModalOpen(false)}
              >
                Cancelar
              </Button>
              <Button onClick={handleSaveResult} disabled={savingResult}>
                {savingResult ? "Guardando..." : "Guardar"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </ProtectedRoute>
  );
}
