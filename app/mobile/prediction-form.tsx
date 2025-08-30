"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { ArrowLeft, DollarSign, Clock, Target, CreditCard, Ticket, CheckCircle, AlertCircle } from "lucide-react"
import { useState } from "react"

export default function MobilePredictionForm() {
  const [predictions, setPredictions] = useState({
    match1: { home: "", away: "" },
    match2: { home: "", away: "" },
    match3: { home: "", away: "" },
  })

  const [paymentMethod, setPaymentMethod] = useState("boletas")

  const handlePredictionChange = (matchId: string, team: "home" | "away", value: string) => {
    setPredictions((prev) => ({
      ...prev,
      [matchId]: {
        ...prev[matchId as keyof typeof prev],
        [team]: value,
      },
    }))
  }

  const isFormValid = () => {
    return Object.values(predictions).every((match) => match.home !== "" && match.away !== "")
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Mobile Header */}
      <header className="bg-white shadow-sm border-b sticky top-0 z-50">
        <div className="px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Button variant="ghost" size="sm" className="p-2">
                <ArrowLeft className="h-5 w-5" />
              </Button>
              <div>
                <div className="text-sm font-medium text-gray-900">Nueva Predicción</div>
                <div className="text-xs text-gray-500">Fecha 15 • Fútbol Primera</div>
              </div>
            </div>
            <div className="flex items-center space-x-1 bg-orange-50 px-2 py-1 rounded-full">
              <Clock className="h-4 w-4 text-orange-600" />
              <span className="text-sm font-medium text-orange-700">2h 15m</span>
            </div>
          </div>
        </div>
      </header>

      {/* Tournament Info */}
      <div className="bg-green-600 text-white px-4 py-4">
        <div className="text-center">
          <div className="text-lg font-bold mb-1">Fútbol Primera División</div>
          <div className="text-sm opacity-90 mb-3">Liga Deportiva del Sur</div>
          <div className="flex justify-center space-x-6">
            <div className="text-center">
              <div className="text-xl font-bold">$25,400</div>
              <div className="text-xs opacity-90">Premio Total</div>
            </div>
            <div className="text-center">
              <div className="text-xl font-bold">156</div>
              <div className="text-xs opacity-90">Participantes</div>
            </div>
          </div>
        </div>
      </div>

      <div className="px-4 py-6 space-y-6">
        {/* Matches */}
        <div className="space-y-4">
          <h2 className="text-lg font-semibold text-gray-900 flex items-center">
            <Target className="h-5 w-5 mr-2" />
            Tus Predicciones
          </h2>

          {[
            { id: "match1", home: "River Plate", away: "Boca Juniors", date: "Sáb 15:00", venue: "Estadio Monumental" },
            {
              id: "match2",
              home: "Racing Club",
              away: "Independiente",
              date: "Sáb 17:30",
              venue: "Estadio Presidente Perón",
            },
            { id: "match3", home: "San Lorenzo", away: "Huracán", date: "Dom 15:00", venue: "Estadio Pedro Bidegain" },
          ].map((match, index) => (
            <Card key={match.id} className="border-2 border-gray-200 hover:border-green-300 transition-colors">
              <CardContent className="p-4">
                <div className="text-center mb-4">
                  <div className="flex items-center justify-between mb-2">
                    <div className="text-sm font-medium text-gray-900">{match.home}</div>
                    <Badge variant="outline" className="text-xs">
                      {match.date}
                    </Badge>
                    <div className="text-sm font-medium text-gray-900">{match.away}</div>
                  </div>
                  <div className="text-xs text-gray-600">{match.venue}</div>
                </div>

                <div className="flex items-center space-x-3">
                  <div className="flex-1 text-center">
                    <div className="text-xs text-gray-600 mb-1">{match.home}</div>
                    <Input
                      type="number"
                      min="0"
                      max="10"
                      placeholder="0"
                      value={predictions[match.id as keyof typeof predictions].home}
                      onChange={(e) => handlePredictionChange(match.id, "home", e.target.value)}
                      className="text-center text-2xl font-bold h-16 text-green-600"
                    />
                  </div>
                  <div className="text-3xl font-bold text-gray-400">-</div>
                  <div className="flex-1 text-center">
                    <div className="text-xs text-gray-600 mb-1">{match.away}</div>
                    <Input
                      type="number"
                      min="0"
                      max="10"
                      placeholder="0"
                      value={predictions[match.id as keyof typeof predictions].away}
                      onChange={(e) => handlePredictionChange(match.id, "away", e.target.value)}
                      className="text-center text-2xl font-bold h-16 text-green-600"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Payment Method */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center">
              <DollarSign className="h-5 w-5 mr-2" />
              Método de Pago
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div
              className={`p-4 border-2 rounded-lg cursor-pointer transition-colors ${
                paymentMethod === "boletas" ? "border-green-500 bg-green-50" : "border-gray-200"
              }`}
              onClick={() => setPaymentMethod("boletas")}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <Ticket className="h-5 w-5 text-green-600" />
                  <div>
                    <div className="font-medium">Usar Boletas</div>
                    <div className="text-sm text-gray-600">5 boletas disponibles</div>
                  </div>
                </div>
                {paymentMethod === "boletas" && <CheckCircle className="h-5 w-5 text-green-600" />}
              </div>
            </div>

            <div
              className={`p-4 border-2 rounded-lg cursor-pointer transition-colors ${
                paymentMethod === "tarjeta" ? "border-green-500 bg-green-50" : "border-gray-200"
              }`}
              onClick={() => setPaymentMethod("tarjeta")}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <CreditCard className="h-5 w-5 text-blue-600" />
                  <div>
                    <div className="font-medium">Pagar con Tarjeta</div>
                    <div className="text-sm text-gray-600">Visa terminada en 4532</div>
                  </div>
                </div>
                {paymentMethod === "tarjeta" && <CheckCircle className="h-5 w-5 text-green-600" />}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Summary */}
        <Card className="bg-gray-50 border-2 border-gray-200">
          <CardContent className="p-4">
            <h3 className="font-medium mb-3">Resumen de tu Predicción</h3>
            <div className="space-y-2 mb-4">
              <div className="flex justify-between">
                <span>Costo por predicción:</span>
                <span className="font-medium">$50</span>
              </div>
              <div className="flex justify-between">
                <span>Cantidad de predicciones:</span>
                <span className="font-medium">1</span>
              </div>
              <div className="flex justify-between">
                <span>Descuento (primera predicción):</span>
                <span className="font-medium text-green-600">-$5</span>
              </div>
              <div className="border-t pt-2">
                <div className="flex justify-between font-bold text-lg">
                  <span>Total a pagar:</span>
                  <span className="text-green-600">$45</span>
                </div>
              </div>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-4">
              <div className="flex items-start space-x-2">
                <AlertCircle className="h-5 w-5 text-blue-600 mt-0.5 flex-shrink-0" />
                <div className="text-sm text-blue-800">
                  <div className="font-medium mb-1">Sistema de Puntajes:</div>
                  <div>• Resultado exacto: 3 puntos</div>
                  <div>• Ganador correcto: 1 punto</div>
                  <div>• Error: 0 puntos</div>
                </div>
              </div>
            </div>

            <Button className="w-full h-14 text-lg font-medium" disabled={!isFormValid()}>
              {isFormValid() ? "Confirmar Predicción" : "Completa todas las predicciones"}
            </Button>

            <div className="text-xs text-gray-500 text-center mt-3">
              Las predicciones se cierran automáticamente 30 minutos antes del primer partido
            </div>
          </CardContent>
        </Card>

        {/* Recent Predictions */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Tus Predicciones Recientes</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {[
              {
                match: "Barcelona vs Real Madrid",
                prediction: "2-1",
                result: "2-1",
                points: 3,
                prize: "$45",
                status: "win",
              },
              {
                match: "Atlético vs Valencia",
                prediction: "1-0",
                result: "2-0",
                points: 1,
                prize: "$15",
                status: "partial",
              },
            ].map((pred, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div>
                  <div className="text-sm font-medium">{pred.match}</div>
                  <div className="text-xs text-gray-600">
                    Tu predicción: {pred.prediction} | Resultado: {pred.result}
                  </div>
                </div>
                <div className="text-right">
                  <div className={`text-sm font-medium ${pred.status === "win" ? "text-green-600" : "text-blue-600"}`}>
                    +{pred.points} pts
                  </div>
                  <div className="text-xs text-green-600">{pred.prize}</div>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Bottom padding */}
      <div className="h-6"></div>
    </div>
  )
}
