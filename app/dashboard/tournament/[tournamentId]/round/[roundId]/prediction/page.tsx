"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { ProtectedRoute } from "@/components/auth/protected-route";
import { AuthenticatedHeader } from "@/components/auth/authenticated-header";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  ArrowLeft,
  Clock,
  Target,
  Ticket,
  CreditCard,
  AlertCircle,
  Loader2,
} from "lucide-react";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { api } from "@/lib/api";

interface Match {
  id: string;
  homeTeam: { id: string; name: string; logoUrl?: string };
  awayTeam: { id: string; name: string; logoUrl?: string };
  matchDate: string;
  homeScore?: number;
  awayScore?: number;
}

export default function PredictionPage() {
  const params = useParams();
  const tournamentId = params.tournamentId as string;
  const roundId = params.roundId as string;

  const [matches, setMatches] = useState<Match[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [predictions, setPredictions] = useState<
    Record<string, { home_team: string; away_team: string }>
  >({});

  const [paymentMethod, setPaymentMethod] = useState<"ticket" | "mercado_pago">(
    "mercado_pago",
  );
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    const fetchMatches = async () => {
      const data = await api.get<Match[]>(`/round/${roundId}/matches`);

      setMatches(data);

      const initialPreds = data.reduce(
        (acc: any, match: Match) => ({
          ...acc,
          [match.id]: { home_team: "", away_team: "" },
        }),
        {},
      );
      setPredictions(initialPreds);

      setIsLoading(false);
    };

    if (roundId) fetchMatches();
  }, [roundId]);

  const handlePredictionChange = (
    matchId: string,
    team: "home_team" | "away_team",
    value: string,
  ) => {
    setPredictions((prev) => ({
      ...prev,
      [matchId]: { ...prev[matchId], [team]: value },
    }));
  };

  const handleSubmitPrediction = async () => {
    setProcessing(true);
    const matches = Object.entries(predictions).map(([matchId, pred]) => ({
      matchId,
      homeScore: parseInt(pred.home_team, 10),
      awayScore: parseInt(pred.away_team, 10),
    }));

    const payload = { matches, paymentMethod };

    const data = await api.post<{ paymentUrl?: string }>(
      `/round/${roundId}/prediction`,
      payload,
    );

    if (paymentMethod === "mercado_pago" && data.paymentUrl) {
      window.location.href = data.paymentUrl;
    }

    setProcessing(false);
  };

  const canSubmit =
    matches.length > 0 &&
    Object.values(predictions).every(
      (pred) => pred.home_team !== "" && pred.away_team !== "",
    );

  if (isLoading) {
    return (
      <ProtectedRoute>
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
          <div className="flex flex-col items-center gap-3 text-gray-600">
            <Loader2 className="h-6 w-6 animate-spin" />
            <p>Cargando partidos...</p>
          </div>
        </div>
      </ProtectedRoute>
    );
  }

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-gray-50">
        <AuthenticatedHeader />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          <Button variant="ghost" asChild className="mb-4 sm:mb-6">
            <a
              href={`/dashboard/tournament/${tournamentId}/round/${roundId}`}
              className="flex items-center gap-2 text-sm sm:text-base"
            >
              <ArrowLeft className="h-4 w-4" />
              Volver
            </a>
          </Button>

          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
                Hacer Predicción
              </h1>
              <p className="text-sm sm:text-base text-gray-600">
                Ingresá tus resultados para los partidos de la fecha
              </p>
            </div>

            <Badge
              variant="outline"
              className="text-orange-600 border-orange-600 w-fit self-start sm:self-auto"
            >
              <Clock className="h-4 w-4 mr-1" />
              Cierra pronto
            </Badge>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-lg sm:text-xl">
                    <Target className="h-5 w-5" /> Partidos de la Fecha
                  </CardTitle>
                  <CardDescription className="text-sm sm:text-base">
                    Ingresá tus predicciones para cada partido
                  </CardDescription>
                </CardHeader>

                <CardContent className="space-y-6">
                  {matches.map((match) => (
                    <div
                      key={match.id}
                      className="border rounded-lg p-4 sm:p-5"
                    >
                      {/* Header */}
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-3 gap-2">
                        <div className="text-center sm:text-left">
                          <div className="text-base sm:text-lg font-medium text-gray-900">
                            {match.homeTeam.name} vs {match.awayTeam.name}
                          </div>
                        </div>

                        <div className="flex justify-center sm:justify-end">
                          <span
                            className="
            inline-flex items-center px-2.5 py-0.5 
            rounded-md text-[11px] sm:text-xs font-medium
            text-gray-600 bg-gray-100 border border-gray-200
            whitespace-nowrap
          "
                          >
                            {new Date(match.matchDate).toLocaleString("es-AR", {
                              day: "numeric",
                              month: "short",
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </span>
                        </div>
                      </div>

                      {/* Inputs */}
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 items-center text-center">
                        {/* Local */}
                        <div>
                          <Label
                            htmlFor={`${match.id}-home`}
                            className="block text-xs sm:text-sm text-gray-700 mb-1 truncate"
                          >
                            {match.homeTeam.name}
                          </Label>
                          <Input
                            id={`${match.id}-home`}
                            type="number"
                            min="0"
                            max="10"
                            placeholder="0"
                            value={predictions[match.id]?.home_team || ""}
                            onChange={(e) =>
                              handlePredictionChange(
                                match.id,
                                "home_team",
                                e.target.value,
                              )
                            }
                            className="text-center text-lg sm:text-xl font-bold"
                          />
                        </div>

                        {/* Separador */}
                        <div className="hidden sm:block text-2xl font-bold text-gray-400">
                          -
                        </div>

                        {/* Visitante */}
                        <div>
                          <Label
                            htmlFor={`${match.id}-away`}
                            className="block text-xs sm:text-sm text-gray-700 mb-1 truncate"
                          >
                            {match.awayTeam.name}
                          </Label>
                          <Input
                            id={`${match.id}-away`}
                            type="number"
                            min="0"
                            max="10"
                            placeholder="0"
                            value={predictions[match.id]?.away_team || ""}
                            onChange={(e) =>
                              handlePredictionChange(
                                match.id,
                                "away_team",
                                e.target.value,
                              )
                            }
                            className="text-center text-lg sm:text-xl font-bold"
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>

            {/* === Confirmar predicción === */}
            <div className="lg:col-span-1">
              <Card className="sticky top-4">
                <CardHeader>
                  <CardTitle className="text-lg sm:text-xl">
                    Confirmar Predicción
                  </CardTitle>
                </CardHeader>

                <CardContent className="space-y-6">
                  {/* Métodos de pago */}
                  <div className="space-y-4">
                    <h4 className="font-medium text-sm sm:text-base">
                      Método de Pago
                    </h4>

                    <RadioGroup
                      value={paymentMethod}
                      onValueChange={(value) =>
                        setPaymentMethod(value as "ticket" | "mercado_pago")
                      }
                    >
                      {/* <div className="flex items-center space-x-2 p-3 border rounded-lg hover:bg-gray-50">
                        <RadioGroupItem value="ticket" id="ticket" />
                        <Label
                          htmlFor="ticket"
                          className="flex items-center gap-2 cursor-pointer flex-1 text-sm sm:text-base"
                        >
                          <Ticket className="h-4 w-4 text-green-600" />
                          <span>Usar Ticket</span>
                          <Badge variant="outline" className="ml-auto text-xs">
                            5 disponibles
                          </Badge>
                        </Label>
                      </div> */}

                      <div className="flex items-center space-x-2 p-3 border rounded-lg hover:bg-gray-50">
                        <RadioGroupItem
                          value="mercado_pago"
                          id="mercado_pago"
                        />
                        <Label
                          htmlFor="mercado_pago"
                          className="flex items-center gap-2 cursor-pointer flex-1 text-sm sm:text-base"
                        >
                          <CreditCard className="h-4 w-4 text-blue-600" />
                          <span>Pagar con Mercado Pago</span>
                        </Label>
                      </div>
                    </RadioGroup>
                  </div>

                  {/* Botón principal */}
                  <Button
                    className="w-full"
                    size="lg"
                    onClick={handleSubmitPrediction}
                    disabled={!canSubmit || processing}
                  >
                    {processing ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                        Procesando...
                      </>
                    ) : paymentMethod === "ticket" ? (
                      <>
                        <Ticket className="h-4 w-4 mr-2" />
                        Confirmar con Ticket
                      </>
                    ) : (
                      <>
                        <CreditCard className="h-4 w-4 mr-2" />
                        Ir a Mercado Pago
                      </>
                    )}
                  </Button>

                  {/* Warnings */}
                  {!canSubmit && (
                    <div className="flex items-center gap-2 text-amber-600 text-sm">
                      <AlertCircle className="h-4 w-4" />
                      <span>
                        Completa todas las predicciones para continuar
                      </span>
                    </div>
                  )}

                  <div className="text-xs text-gray-500 text-center">
                    Las predicciones se cierran 30 min antes del primer partido
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
}
