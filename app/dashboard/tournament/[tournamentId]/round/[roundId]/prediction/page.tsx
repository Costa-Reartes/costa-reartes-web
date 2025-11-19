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
    "ticket"
  );
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    const fetchMatches = async () => {
      try {
        const res = await fetch(
          `http://localhost:4000/round/${roundId}/matches`,
          {
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${localStorage.getItem("auth_token")}`,
            },
          }
        );

        if (!res.ok) throw new Error("Error al obtener partidos");

        const data = await res.json();
        setMatches(data);

        const initialPreds = data.reduce(
          (acc: any, match: Match) => ({
            ...acc,
            [match.id]: { home_team: "", away_team: "" },
          }),
          {}
        );
        setPredictions(initialPreds);
      } catch (error) {
        console.error(error);
        alert("Error al cargar los partidos");
      } finally {
        setIsLoading(false);
      }
    };

    if (roundId) fetchMatches();
  }, [roundId]);

  const handlePredictionChange = (
    matchId: string,
    team: "home_team" | "away_team",
    value: string
  ) => {
    setPredictions((prev) => ({
      ...prev,
      [matchId]: { ...prev[matchId], [team]: value },
    }));
  };

  const handleSubmitPrediction = async () => {
    setProcessing(true);
    try {
      const matchesPayload = Object.entries(predictions).map(
        ([matchId, pred]) => ({
          matchId,
          homeScore: parseInt(pred.home_team, 10),
          awayScore: parseInt(pred.away_team, 10),
        })
      );

      const res = await fetch(
        `http://localhost:4000/round/${roundId}/prediction`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("auth_token")}`,
          },
          body: JSON.stringify({
            matches: matchesPayload,
            paymentMethod,
          }),
        }
      );

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Error creando predicción");

      if (paymentMethod === "ticket") {
        alert("✅ ¡Predicción creada y pagada con ticket!");
      } else if (paymentMethod === "mercado_pago" && data.paymentUrl) {
        window.location.href = data.paymentUrl; // redirigir al checkout
      }
    } catch (error: any) {
      console.error(error);
      alert(error.message || "Error al procesar la predicción");
    } finally {
      setProcessing(false);
    }
  };

  const canSubmit =
    matches.length > 0 &&
    Object.values(predictions).every(
      (pred) => pred.home_team !== "" && pred.away_team !== ""
    );

  // === 4️⃣ Estado de carga ===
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

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="mb-8">
            <Button variant="ghost" asChild className="mb-4">
              <a
                href={`/dashboard/tournament/${tournamentId}/round/${roundId}`}
                className="flex items-center space-x-2"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Volver</span>
              </a>
            </Button>

            <div className="flex items-center justify-between mb-6">
              <div>
                <h1 className="text-3xl font-bold text-gray-900">
                  Hacer Predicción
                </h1>
                <p className="text-gray-600">
                  Ingresá tus resultados para los partidos de la fecha
                </p>
              </div>
              <div className="flex items-center space-x-4">
                <Badge
                  variant="outline"
                  className="text-orange-600 border-orange-600"
                >
                  <Clock className="h-4 w-4 mr-1" />
                  Cierra pronto
                </Badge>
              </div>
            </div>
          </div>

          {/* Contenido principal */}
          <div className="grid lg:grid-cols-3 gap-6">
            {/* === Partidos === */}
            <div className="lg:col-span-2">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Target className="h-5 w-5" /> Partidos de la Fecha
                  </CardTitle>
                  <CardDescription>
                    Ingresa tus predicciones para cada partido
                  </CardDescription>
                </CardHeader>

                <CardContent className="space-y-6">
                  {matches.map((match) => (
                    <div key={match.id} className="border rounded-lg p-4">
                      <div className="flex items-center justify-between mb-4">
                        <div className="text-lg font-medium">
                          {match.homeTeam.name} vs {match.awayTeam.name}
                        </div>
                        <Badge variant="outline">
                          {new Date(match.matchDate).toLocaleString("es-AR", {
                            day: "numeric",
                            month: "short",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </Badge>
                      </div>

                      <div className="grid grid-cols-3 gap-4 items-center">
                        <div>
                          <Label htmlFor={`${match.id}-home`}>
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
                                e.target.value
                              )
                            }
                            className="text-center text-lg font-bold"
                          />
                        </div>

                        <div className="text-center text-2xl font-bold text-gray-400">
                          -
                        </div>

                        <div>
                          <Label htmlFor={`${match.id}-away`}>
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
                                e.target.value
                              )
                            }
                            className="text-center text-lg font-bold"
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>

            {/* === Confirmar predicción === */}
            <div>
              <Card>
                <CardHeader>
                  <CardTitle>Confirmar Predicción</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-4">
                    <h4 className="font-medium">Método de Pago</h4>

                    <RadioGroup
                      value={paymentMethod}
                      onValueChange={(value) =>
                        setPaymentMethod(value as "ticket" | "mercado_pago")
                      }
                    >
                      <div className="flex items-center space-x-2 p-3 border rounded-lg hover:bg-gray-50">
                        <RadioGroupItem value="ticket" id="ticket" />
                        <Label
                          htmlFor="ticket"
                          className="flex items-center gap-2 cursor-pointer flex-1"
                        >
                          <Ticket className="h-4 w-4 text-green-600" />
                          <span>Usar Ticket</span>
                          <Badge variant="outline" className="ml-auto">
                            5 disponibles
                          </Badge>
                        </Label>
                      </div>

                      <div className="flex items-center space-x-2 p-3 border rounded-lg hover:bg-gray-50">
                        <RadioGroupItem
                          value="mercado_pago"
                          id="mercado_pago"
                        />
                        <Label
                          htmlFor="mercado_pago"
                          className="flex items-center gap-2 cursor-pointer flex-1"
                        >
                          <CreditCard className="h-4 w-4 text-blue-600" />
                          <span>Pagar con Mercado Pago</span>
                        </Label>
                      </div>
                    </RadioGroup>
                  </div>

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

                  {!canSubmit && (
                    <div className="flex items-center gap-2 text-amber-600 text-sm">
                      <AlertCircle className="h-4 w-4" />
                      <span>
                        Completa todas las predicciones para continuar
                      </span>
                    </div>
                  )}

                  <div className="text-xs text-gray-500 text-center">
                    Las predicciones se cierran automáticamente 30 minutos antes
                    del primer partido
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
