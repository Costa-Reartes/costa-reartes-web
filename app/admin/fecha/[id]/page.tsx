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
import { ArrowLeft, Edit, Upload, Eye, Loader2 } from "lucide-react";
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

enum RoundStatus {
  UPCOMING = "UPCOMING",
  COMPLETED = "COMPLETED",
  IN_PROGRESS = "IN_PROGRESS",
  PREDICTION_OPEN = "PREDICTION_OPEN",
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
                      : "secondary"
                  }
                  className={
                    roundData.status === RoundStatus.PREDICTION_OPEN
                      ? "bg-green-600"
                      : ""
                  }
                >
                  {roundData.status === RoundStatus.PREDICTION_OPEN
                    ? "Abierta para Predicciones"
                    : roundData.status === RoundStatus.IN_PROGRESS
                    ? "Partidos en Curso"
                    : "Cerrada"}
                </Badge>
                <span className="text-sm text-gray-600">
                  {roundData.matches.length} partidos
                </span>
              </div>
            </div>

            <div className="flex gap-2">
              {roundData.status !== RoundStatus.COMPLETED && (
                <Link
                  href={`/admin/fecha/${roundId}/editar?tournamentId=${tournamentId}`}
                >
                  <Button>
                    <Edit className="h-4 w-4 mr-2" />
                    Editar Fecha
                  </Button>
                </Link>
              )}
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
                    ? new Date(roundData.predictionStartAt).toLocaleString(
                        "es-AR"
                      )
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
                    ? new Date(roundData.predictionCloseAt).toLocaleString(
                        "es-AR"
                      )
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
                    ? new Date(roundData.firstMatchAt).toLocaleString("es-AR")
                    : "-"}{" "}
                  -{" "}
                  {roundData.lastMatchAt
                    ? new Date(roundData.lastMatchAt).toLocaleString("es-AR")
                    : "-"}
                </p>
              </CardContent>
            </Card>
          </div>

          {roundData.status === "COMPLETED" && (
            <Card className="mb-8">
              <CardHeader>
                <CardTitle>Resumen de Premios</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <p className="text-sm text-gray-600">Total Distribuido</p>
                    <p className="text-2xl font-bold text-green-600">
                      ${roundData.distributed?.toLocaleString()}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Ganadores</p>
                    <p className="text-2xl font-bold">{roundData.winners}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader>
              <CardTitle>Partidos de la Fecha</CardTitle>
              <CardDescription>
                {roundData.status === RoundStatus.COMPLETED
                  ? "Resultados finales"
                  : "Partidos programados"}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {roundData.matches.map((match) => {
                  const matchDate = new Date(match.matchDate);
                  const now = new Date();
                  const hasPassed = matchDate < now;

                  return (
                    <Card key={match.id}>
                      <CardContent className="pt-6 flex items-center justify-between">
                        <div className="flex gap-4 items-center flex-1">
                          <div className="flex items-center gap-4 flex-1">
                            <div className="flex items-center gap-2 flex-1 justify-end">
                              <span className="font-medium">
                                {match.homeTeam.name}
                              </span>
                              <img
                                src={
                                  match.homeTeam.logoUrl || "/placeholder.svg"
                                }
                                alt={match.homeTeam.name}
                                className="w-8 h-8"
                              />
                            </div>

                            <div className="flex items-center gap-3 px-4">
                              {match.homeScore && match.awayScore ? (
                                <>
                                  <span className="text-2xl font-bold">
                                    {match.homeScore}
                                  </span>
                                  <span className="text-gray-400">-</span>
                                  <span className="text-2xl font-bold">
                                    {match.awayScore}
                                  </span>
                                </>
                              ) : (
                                <span className="text-gray-400 font-medium">
                                  vs
                                </span>
                              )}
                            </div>

                            <div className="flex items-center gap-2 flex-1">
                              <img
                                src={
                                  match.awayTeam.logoUrl || "/placeholder.svg"
                                }
                                alt={match.awayTeam.name}
                                className="w-8 h-8"
                              />
                              <span className="font-medium">
                                {match.awayTeam.name}
                              </span>
                            </div>
                          </div>

                          {!hasPassed ? (
                            <div className="text-sm text-gray-600 ml-4">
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
                              onClick={() => openResultModal(match)}
                            >
                              <Upload className="h-4 w-4 mr-2" />
                              {match.homeScore && match.awayScore
                                ? "Editar Resultado"
                                : "Ingresar Resultado"}
                            </Button>
                          )}
                        </div>
                      </CardContent>
                    </Card>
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
