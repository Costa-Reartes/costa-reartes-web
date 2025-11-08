"use client";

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
  CheckCircle,
  AlertCircle,
} from "lucide-react";
import { useState } from "react";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

const mockMatches = [
  {
    id: "match1",
    home_team: "River Plate",
    away_team: "Boca Juniors",
    scheduled_at: "2024-01-20T15:00:00Z",
  },
  {
    id: "match2",
    home_team: "Racing Club",
    away_team: "Independiente",
    scheduled_at: "2024-01-20T17:30:00Z",
  },
  {
    id: "match3",
    home_team: "San Lorenzo",
    away_team: "Huracán",
    scheduled_at: "2024-01-21T15:00:00Z",
  },
];

export default function PredictionPage({
  params,
}: {
  params: { roundId: string };
}) {
  const initialPredictions = mockMatches.reduce((acc, match) => {
    acc[match.id] = { home_team: "", away_team: "" };
    return acc;
  }, {} as { [key: string]: { home_team: string; away_team: string } });

  const [predictions, setPredictions] = useState<{
    [key: string]: { home_team: string; away_team: string };
  }>(initialPredictions);
  const [paymentMethod, setPaymentMethod] = useState<"tickets" | "card">(
    "tickets"
  );
  const [showCardForm, setShowCardForm] = useState(false);
  const [cardForm, setCardForm] = useState({
    number: "",
    expiry: "",
    cvv: "",
    name: "",
  });
  const [processing, setProcessing] = useState(false);

  const handlePredictionChange = (
    matchId: string,
    team: "home_team" | "away_team",
    value: string
  ) => {
    setPredictions((prev) => ({
      ...prev,
      [matchId]: {
        ...prev[matchId],
        [team]: value,
      },
    }));
  };

  const handleTicketPayment = async () => {
    setProcessing(true);
    // Simulate API call
    setTimeout(() => {
      setProcessing(false);
      alert("¡Predicción confirmada con tickets!");
    }, 2000);
  };

  const handleCardPayment = async () => {
    if (
      !cardForm.number ||
      !cardForm.expiry ||
      !cardForm.cvv ||
      !cardForm.name
    ) {
      alert("Por favor completa todos los campos de la tarjeta");
      return;
    }

    setProcessing(true);
    // Simulate API call
    setTimeout(() => {
      setProcessing(false);
      setShowCardForm(false);
      alert("¡Predicción confirmada con tarjeta!");
    }, 3000);
  };

  const canSubmit = Object.values(predictions).every(
    (pred) => pred.home_team !== "" && pred.away_team !== ""
  );

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-gray-50">
        <AuthenticatedHeader />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="mb-8">
            <Button variant="ghost" asChild className="mb-4">
              <a href="/dashboard" className="flex items-center space-x-2">
                <ArrowLeft className="h-4 w-4" />
                <span>Volver al Dashboard</span>
              </a>
            </Button>

            <div className="flex items-center justify-between mb-6">
              <div>
                <h1 className="text-3xl font-bold text-gray-900">
                  Hacer Predicción
                </h1>
                <p className="text-gray-600">
                  Fecha 15 - Fútbol Masculino Primera División
                </p>
              </div>
              <div className="flex items-center space-x-4">
                <Badge
                  variant="outline"
                  className="text-orange-600 border-orange-600"
                >
                  <Clock className="h-4 w-4 mr-1" />
                  Cierra en 2h 15m
                </Badge>
              </div>
            </div>
          </div>

          <div className="grid lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Target className="h-5 w-5" />
                    Partidos de la Fecha
                  </CardTitle>
                  <CardDescription>
                    Ingresa tus predicciones para cada partido
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  {mockMatches.map((match) => (
                    <div key={match.id} className="border rounded-lg p-4">
                      <div className="flex items-center justify-between mb-4">
                        <div className="text-lg font-medium">
                          {match.home_team} vs {match.away_team}
                        </div>
                        <Badge variant="outline">{match.scheduled_at}</Badge>
                      </div>
                      <div className="grid grid-cols-3 gap-4 items-center">
                        <div>
                          <Label htmlFor={`${match.id}-home`}>
                            {match.home_team}
                          </Label>
                          <Input
                            id={`${match.id}-home`}
                            type="number"
                            min="0"
                            max="10"
                            placeholder="0"
                            value={
                              predictions[match.id as keyof typeof predictions]
                                .home_team
                            }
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
                            {match.away_team}
                          </Label>
                          <Input
                            id={`${match.id}-away`}
                            type="number"
                            min="0"
                            max="10"
                            placeholder="0"
                            value={
                              predictions[match.id as keyof typeof predictions]
                                .away_team
                            }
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
                        setPaymentMethod(value as "tickets" | "card")
                      }
                    >
                      <div className="flex items-center space-x-2 p-3 border rounded-lg hover:bg-gray-50">
                        <RadioGroupItem value="tickets" id="tickets" />
                        <Label
                          htmlFor="tickets"
                          className="flex items-center gap-2 cursor-pointer flex-1"
                        >
                          <Ticket className="h-4 w-4 text-green-600" />
                          <span>Usar Tickets</span>
                          <Badge variant="outline" className="ml-auto">
                            5 disponibles
                          </Badge>
                        </Label>
                      </div>
                      <div className="flex items-center space-x-2 p-3 border rounded-lg hover:bg-gray-50">
                        <RadioGroupItem value="card" id="card" />
                        <Label
                          htmlFor="card"
                          className="flex items-center gap-2 cursor-pointer flex-1"
                        >
                          <CreditCard className="h-4 w-4 text-blue-600" />
                          <span>Pagar con Tarjeta</span>
                        </Label>
                      </div>
                    </RadioGroup>
                  </div>

                  {paymentMethod === "tickets" ? (
                    <Button
                      className="w-full"
                      size="lg"
                      onClick={handleTicketPayment}
                      disabled={!canSubmit || processing}
                    >
                      {processing ? (
                        <>
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                          Procesando...
                        </>
                      ) : (
                        <>
                          <Ticket className="h-4 w-4 mr-2" />
                          Confirmar con Tickets
                        </>
                      )}
                    </Button>
                  ) : (
                    <Dialog open={showCardForm} onOpenChange={setShowCardForm}>
                      <DialogTrigger asChild>
                        <Button
                          className="w-full"
                          size="lg"
                          disabled={!canSubmit}
                        >
                          <CreditCard className="h-4 w-4 mr-2" />
                          Pagar con Tarjeta
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="sm:max-w-md">
                        <DialogHeader>
                          <DialogTitle>Datos de la Tarjeta</DialogTitle>
                          <DialogDescription>
                            Ingresa los datos de tu tarjeta para completar el
                            pago de $50
                          </DialogDescription>
                        </DialogHeader>
                        <div className="space-y-4">
                          <div>
                            <Label htmlFor="card-name">
                              Nombre del titular
                            </Label>
                            <Input
                              id="card-name"
                              placeholder="Juan Pérez"
                              value={cardForm.name}
                              onChange={(e) =>
                                setCardForm((prev) => ({
                                  ...prev,
                                  name: e.target.value,
                                }))
                              }
                            />
                          </div>
                          <div>
                            <Label htmlFor="card-number">
                              Número de tarjeta
                            </Label>
                            <Input
                              id="card-number"
                              placeholder="1234 5678 9012 3456"
                              value={cardForm.number}
                              onChange={(e) =>
                                setCardForm((prev) => ({
                                  ...prev,
                                  number: e.target.value,
                                }))
                              }
                            />
                          </div>
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <Label htmlFor="card-expiry">Vencimiento</Label>
                              <Input
                                id="card-expiry"
                                placeholder="MM/AA"
                                value={cardForm.expiry}
                                onChange={(e) =>
                                  setCardForm((prev) => ({
                                    ...prev,
                                    expiry: e.target.value,
                                  }))
                                }
                              />
                            </div>
                            <div>
                              <Label htmlFor="card-cvv">CVV</Label>
                              <Input
                                id="card-cvv"
                                placeholder="123"
                                value={cardForm.cvv}
                                onChange={(e) =>
                                  setCardForm((prev) => ({
                                    ...prev,
                                    cvv: e.target.value,
                                  }))
                                }
                              />
                            </div>
                          </div>
                          <Button
                            className="w-full"
                            onClick={handleCardPayment}
                            disabled={processing}
                          >
                            {processing ? (
                              <>
                                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                                Procesando pago...
                              </>
                            ) : (
                              <>
                                <CheckCircle className="h-4 w-4 mr-2" />
                                Confirmar Pago ($50)
                              </>
                            )}
                          </Button>
                        </div>
                      </DialogContent>
                    </Dialog>
                  )}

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
