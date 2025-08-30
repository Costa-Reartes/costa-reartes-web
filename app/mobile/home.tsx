"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Trophy, DollarSign, Target, TrendingUp, Bell, Search, Home, BarChart3, User, Plus } from "lucide-react"

export default function MobileHome() {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Mobile Header */}
      <header className="bg-white shadow-sm border-b sticky top-0 z-50">
        <div className="px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Avatar className="h-10 w-10">
                <AvatarImage src="/placeholder-user.jpg" />
                <AvatarFallback>JD</AvatarFallback>
              </Avatar>
              <div>
                <div className="text-sm font-medium text-gray-900">¡Hola, Juan!</div>
                <div className="text-xs text-gray-500">Ranking #7</div>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <div className="flex items-center space-x-1 bg-green-50 px-2 py-1 rounded-full">
                <DollarSign className="h-4 w-4 text-green-600" />
                <span className="text-sm font-medium text-green-700">$1,250</span>
              </div>
              <Button variant="ghost" size="sm" className="p-2">
                <Bell className="h-5 w-5" />
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Quick Stats Cards */}
      <div className="px-4 py-4">
        <div className="grid grid-cols-2 gap-3 mb-6">
          <Card className="bg-gradient-to-r from-green-500 to-green-600 text-white">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-2xl font-bold">12</div>
                  <div className="text-sm opacity-90">Predicciones Activas</div>
                </div>
                <Target className="h-8 w-8 opacity-80" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-r from-blue-500 to-blue-600 text-white">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-2xl font-bold">68%</div>
                  <div className="text-sm opacity-90">Precisión</div>
                </div>
                <TrendingUp className="h-8 w-8 opacity-80" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <div className="mb-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-3">Acciones Rápidas</h2>
          <div className="flex space-x-3 overflow-x-auto pb-2">
            <Button className="flex-shrink-0 bg-green-600 hover:bg-green-700">
              <Plus className="h-4 w-4 mr-2" />
              Nueva Predicción
            </Button>
            <Button variant="outline" className="flex-shrink-0 bg-transparent">
              <Search className="h-4 w-4 mr-2" />
              Buscar Torneos
            </Button>
            <Button variant="outline" className="flex-shrink-0 bg-transparent">
              <Trophy className="h-4 w-4 mr-2" />
              Ver Rankings
            </Button>
          </div>
        </div>

        {/* Urgent Predictions */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-lg font-semibold text-gray-900">⏰ Cierran Pronto</h2>
            <Button variant="ghost" size="sm" className="text-green-600">
              Ver Todas
            </Button>
          </div>
          <div className="space-y-3">
            {[
              {
                match: "River vs Boca",
                tournament: "Fútbol Primera",
                prediction: "River 2-1",
                closes: "2h 15m",
                prize: "$450",
              },
              {
                match: "Racing vs Independiente",
                tournament: "Fútbol Primera",
                prediction: "Empate 1-1",
                closes: "5h 30m",
                prize: "$320",
              },
            ].map((pred, index) => (
              <Card key={index} className="border-l-4 border-l-orange-400">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-2">
                    <div className="font-medium text-gray-900">{pred.match}</div>
                    <Badge variant="outline" className="text-orange-600 border-orange-200">
                      {pred.closes}
                    </Badge>
                  </div>
                  <div className="text-sm text-gray-600 mb-1">{pred.tournament}</div>
                  <div className="flex items-center justify-between">
                    <div className="text-sm font-medium text-green-600">Tu predicción: {pred.prediction}</div>
                    <div className="text-sm font-medium text-gray-900">{pred.prize}</div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Active Tournaments */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-lg font-semibold text-gray-900">🏆 Mis Torneos</h2>
            <Button variant="ghost" size="sm" className="text-green-600">
              Ver Todos
            </Button>
          </div>
          <div className="space-y-3">
            {[
              {
                name: "Fútbol Primera División",
                league: "Liga Deportiva del Sur",
                position: 7,
                participants: 156,
                points: 45,
                nextMatch: "Mañana 15:00",
              },
              {
                name: "Básquet Liga A",
                league: "Liga Metropolitana",
                position: 12,
                participants: 203,
                points: 32,
                nextMatch: "Domingo 20:00",
              },
            ].map((tournament, index) => (
              <Card key={index} className="hover:shadow-md transition-shadow">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <div className="font-medium text-gray-900">{tournament.name}</div>
                      <div className="text-sm text-gray-600">{tournament.league}</div>
                    </div>
                    <Badge className="bg-green-100 text-green-800">#{tournament.position}</Badge>
                  </div>
                  <div className="grid grid-cols-3 gap-4 text-center text-sm">
                    <div>
                      <div className="font-medium text-gray-900">{tournament.points}</div>
                      <div className="text-gray-600">Puntos</div>
                    </div>
                    <div>
                      <div className="font-medium text-gray-900">{tournament.participants}</div>
                      <div className="text-gray-600">Jugadores</div>
                    </div>
                    <div>
                      <div className="font-medium text-gray-900">{tournament.nextMatch}</div>
                      <div className="text-gray-600">Próximo</div>
                    </div>
                  </div>
                  <Button className="w-full mt-3" size="sm">
                    Hacer Predicción
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Recent Results */}
        <div className="mb-20">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-lg font-semibold text-gray-900">📊 Resultados Recientes</h2>
            <Button variant="ghost" size="sm" className="text-green-600">
              Ver Historial
            </Button>
          </div>
          <div className="space-y-3">
            {[
              {
                match: "Barcelona vs Real Madrid",
                prediction: "Barcelona 2-1",
                result: "Barcelona 2-1",
                points: 3,
                prize: "$45",
                status: "win",
              },
              {
                match: "Atlético vs Valencia",
                prediction: "Atlético 1-0",
                result: "Atlético 2-0",
                points: 1,
                prize: "$15",
                status: "partial",
              },
            ].map((result, index) => (
              <Card key={index} className="border-l-4 border-l-green-400">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-2">
                    <div className="font-medium text-gray-900">{result.match}</div>
                    <div className="flex items-center space-x-2">
                      <Badge
                        variant={result.status === "win" ? "default" : "secondary"}
                        className={result.status === "win" ? "bg-green-100 text-green-800" : ""}
                      >
                        +{result.points} pts
                      </Badge>
                      <div className="text-sm font-medium text-green-600">{result.prize}</div>
                    </div>
                  </div>
                  <div className="text-sm text-gray-600">
                    <div>Tu predicción: {result.prediction}</div>
                    <div>Resultado: {result.result}</div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-4 py-2">
        <div className="flex items-center justify-around">
          <Button variant="ghost" className="flex flex-col items-center space-y-1 p-2 text-green-600">
            <Home className="h-5 w-5" />
            <span className="text-xs">Inicio</span>
          </Button>
          <Button variant="ghost" className="flex flex-col items-center space-y-1 p-2 text-gray-600">
            <Trophy className="h-5 w-5" />
            <span className="text-xs">Torneos</span>
          </Button>
          <Button variant="ghost" className="flex flex-col items-center space-y-1 p-2 text-gray-600">
            <BarChart3 className="h-5 w-5" />
            <span className="text-xs">Rankings</span>
          </Button>
          <Button variant="ghost" className="flex flex-col items-center space-y-1 p-2 text-gray-600">
            <User className="h-5 w-5" />
            <span className="text-xs">Perfil</span>
          </Button>
        </div>
      </nav>
    </div>
  )
}
