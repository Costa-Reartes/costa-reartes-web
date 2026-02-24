"use client";

import { useEffect, useState, useRef } from "react";
import { useSearchParams } from "next/navigation";
import { ChevronDown, ChevronUp, Clock, Loader2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { api } from "@/lib/api";
import { PredictionPaymentStatus } from "@/common/enums";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { Badge } from "@/components/ui/badge";
import { formatDistanceToNow } from "date-fns";
import { es } from "date-fns/locale";

interface MatchPredictionResult {
  match: string;
  prediction: string;
  result: string | null;
  points: number | null;
}

interface Prediction {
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
  predictions: Prediction[];
}

export function PredictionsTab({ tournamentId }: { tournamentId: string }) {
  const [predictions, setPredictions] = useState<UserPredictions[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [openRounds, setOpenRounds] = useState<{ [key: string]: boolean }>({});

  const searchParams = useSearchParams();
  const predictionId = searchParams.get("predictionId");
  const predictionRefs = useRef<Record<string, HTMLDivElement | null>>({});

  useEffect(() => {
    const fetchPredictions = async () => {
      setIsLoading(true);
      try {
        const res = await api.get<UserPredictions[]>(
          `/tournament/${tournamentId}/user-predictions`,
        );
        setPredictions(res);
      } catch (err) {
        console.error("Error fetching predictions:", err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchPredictions();
  }, [tournamentId]);

  useEffect(() => {
    if (!predictionId || predictions.length === 0) return;

    const foundRound = predictions.find((round) =>
      round.predictions.some((p) => p.id === predictionId),
    );

    if (foundRound) {
      setOpenRounds((prev) => ({
        ...prev,
        [foundRound.round]: true,
        [predictionId]: true,
      }));

      setTimeout(() => {
        const element = predictionRefs.current[predictionId];
        if (element) {
          element.scrollIntoView({ behavior: "smooth", block: "center" });
        }
      }, 100);
    }
  }, [predictionId, predictions]);

  const toggleRound = (roundName: string) => {
    setOpenRounds((prev) => ({
      ...prev,
      [roundName]: !prev[roundName],
    }));
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8 text-gray-600">
        <Loader2 className="h-5 w-5 animate-spin mr-2" />
        Cargando tus predicciones...
      </div>
    );
  }

  if (predictions.length === 0) {
    return (
      <p className="text-center text-gray-500 py-6">
        No tenés predicciones aún.
      </p>
    );
  }

  return (
    <div className="space-y-4">
      {predictions.map((round, index) => (
        <Card key={index} className="overflow-hidden">
          <Collapsible
            open={openRounds[round.round] || false}
            onOpenChange={() => toggleRound(round.round)}
          >
            <CollapsibleTrigger asChild>
              <CardHeader className="cursor-pointer hover:bg-gray-50 transition-colors p-4 sm:p-5">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <Clock className="h-4 w-4 text-gray-600 shrink-0" />
                    <CardTitle className="text-base sm:text-lg font-semibold text-gray-900">
                      {round.round}
                    </CardTitle>
                    <Badge variant="secondary" className="text-xs sm:text-sm">
                      {round.predictions.length} predicción
                      {round.predictions.length !== 1 ? "es" : ""}
                    </Badge>
                    {openRounds[round.round] ? (
                      <ChevronUp className="h-4 w-4 text-gray-500 shrink-0" />
                    ) : (
                      <ChevronDown className="h-4 w-4 text-gray-500 shrink-0" />
                    )}
                  </div>

                  <div className="flex items-center gap-2 text-xs sm:text-sm">
                    {round.status === "PREDICTION_OPEN" ? (
                      <Badge
                        variant="outline"
                        className="text-orange-600 border-orange-600 whitespace-nowrap"
                      >
                        Cierra en{" "}
                        {formatDistanceToNow(new Date(round.closesAt), {
                          locale: es,
                        })}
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

            <CollapsibleContent>
              <CardContent className="p-3 sm:p-5 space-y-4">
                {round.predictions.map((prediction) => {
                  const isPaid =
                    prediction.status === PredictionPaymentStatus.PAID;
                  const isPending =
                    prediction.status === PredictionPaymentStatus.PENDING;
                  const isCancelled =
                    prediction.status === PredictionPaymentStatus.CANCELLED;

                  return (
                    <div
                      key={prediction.id}
                      ref={(el) => {
                        predictionRefs.current[prediction.id] = el;
                      }}
                    >
                      <Collapsible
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
                          <CollapsibleTrigger asChild>
                            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 cursor-pointer">
                              <div className="flex flex-wrap items-center gap-1 sm:gap-2">
                                <h4 className="font-semibold text-sm sm:text-base">
                                  #{prediction.predictionNumber}
                                </h4>

                                <div className="text-xs sm:text-sm text-gray-600">
                                  {prediction.correctPredictions}/
                                  {prediction.totalPredictions} correctas •{" "}
                                  {prediction.exactPredictions} exactas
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
                                {prediction.points !== null && !isCancelled && (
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
                          <CollapsibleContent>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3 mt-3">
                              {prediction.matches.map((match, matchIndex) => (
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
                                      Tu predicción: {match.prediction}
                                    </div>
                                    {match.result && (
                                      <div className="text-xs sm:text-sm text-gray-600">
                                        Resultado: {match.result}
                                      </div>
                                    )}
                                  </div>

                                  {match.points !== null && !isCancelled && (
                                    <Badge
                                      variant="outline"
                                      className="text-[10px] sm:text-xs whitespace-nowrap text-green-600 border-green-600"
                                    >
                                      +{match.points} pts
                                    </Badge>
                                  )}
                                </div>
                              ))}
                            </div>
                          </CollapsibleContent>
                        </Card>
                      </Collapsible>
                    </div>
                  );
                })}
              </CardContent>
            </CollapsibleContent>
          </Collapsible>
        </Card>
      ))}
    </div>
  );
}
