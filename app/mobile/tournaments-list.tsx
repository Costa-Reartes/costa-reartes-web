"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Search, Filter, Users, DollarSign, Clock, ArrowLeft, Star } from "lucide-react"

export default function MobileTournamentsList() {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Mobile Header */}
      <header className="bg-white shadow-sm border-b sticky top-0 z-50">
        <div className="px-4 py-3">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center space-x-3">
              <Button variant="ghost" size="sm" className="p-2">
                <ArrowLeft className="h-5 w-5" />
              </Button>
              <h1 className="text-lg font-semibold text-gray-900">Torneos</h1>
            </div>
            <Button variant="ghost" size="sm" className="p-2">
              <Filter className="h-5 w-5" />
            </Button>
          </div>

          {/* Search Bar */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input placeholder="Buscar torneos..." className="pl-10 h-10" />
          </div>
        </div>
      </header>

      {/* Filter Chips */}
      <div className="px-4 py-3 bg-white border-b">
        <div className="flex space-x-2 overflow-x-auto pb-1">
          <Badge variant="default" className="flex-shrink-0 bg-green-600">
            Todos
          </Badge>
          <Badge variant="outline" className="flex-shrink-0">
            Fútbol
          </Badge>
          <Badge variant="outline" className="flex-shrink-0">
            Básquet
          </Badge>
          <Badge variant="outline" className="flex-shrink-0">
            Vóley
          </Badge>
          <Badge variant="outline" className="flex-shrink-0">
            Activos
          </Badge>
        </div>
      </div>

      {/* Tournaments List */}
      <div className="px-4 py-4 space-y-4">
        {/* Featured Tournament */}
        <div className="mb-6">
          <div className="flex items-center space-x-2 mb-3">
            <Star className="h-5 w-5 text-yellow-500" />
            <h2 className="text-lg font-semibold text-gray-900">Destacado</h2>
          </div>
          <Card className="bg-gradient-to-r from-green-500 to-green-600 text-white">
            <CardContent className="p-4">
              <div className="flex justify-between items-start mb-3">
                <div>
                  <h3 className="text-lg font-bold">Fútbol Primera División</h3>
                  <p className="text-sm opacity-90">Liga Deportiva del Sur</p>
                </div>
                <Badge className="bg-white text-green-600">Fecha 15</Badge>
              </div>

              <div className="grid grid-cols-3 gap-4 mb-4">
                <div className="text-center">
                  <div className="text-xl font-bold">156</div>
                  <div className="text-xs opacity-90">Jugadores</div>
                </div>
                <div className="text-center">
                  <div className="text-xl font-bold">$25,400</div>
                  <div className="text-xs opacity-90">Premio</div>
                </div>
                <div className="text-center">
                  <div className="text-xl font-bold">2h 15m</div>
                  <div className="text-xs opacity-90">Cierre</div>
                </div>
              </div>

              <Button className="w-full bg-white text-green-600 hover:bg-gray-100">Hacer Predicción</Button>
            </CardContent>
          </Card>
        </div>

        {/* Regular Tournaments */}
        <div className="space-y-3">
          <h2 className="text-lg font-semibold text-gray-900">Todos los Torneos</h2>

          {[
            {
              name: "Básquet Liga A",
              league: "Liga Metropolitana",
              participants: 203,
              prize: "$35,000",
              nextMatch: "Domingo 20:00",
              status: "active",
              sport: "Básquet",
              userParticipating: true,
              userRank: 12,
            },
            {
              name: "Vóley Femenino Segunda División",
              league: "Liga Regional Norte",
              participants: 89,
              prize: "$12,500",
              nextMatch: "Lunes 18:30",
              status: "active",
              sport: "Vóley",
              userParticipating: false,
              userRank: null,
            },
            {
              name: "Fútbol Segunda División",
              league: "Liga Deportiva del Sur",
              participants: 124,
              prize: "$18,600",
              nextMatch: "Martes 15:00",
              status: "active",
              sport: "Fútbol",
              userParticipating: true,
              userRank: 23,
            },
            {
              name: "Tenis Individual",
              league: "Liga Regional Centro",
              participants: 67,
              prize: "$8,900",
              nextMatch: "Miércoles 16:00",
              status: "paused",
              sport: "Tenis",
              userParticipating: false,
              userRank: null,
            },
          ].map((tournament, index) => (
            <Card key={index} className="hover:shadow-md transition-shadow">
              <CardContent className="p-4">
                <div className="flex justify-between items-start mb-3">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-1">
                      <h3 className="font-medium text-gray-900">{tournament.name}</h3>
                      {tournament.userParticipating && (
                        <Badge variant="outline" className="text-xs bg-green-50 text-green-700 border-green-200">
                          Participando
                        </Badge>
                      )}
                    </div>
                    <p className="text-sm text-gray-600">{tournament.league}</p>
                    <div className="flex items-center space-x-1 mt-1">
                      <Badge variant="secondary" className="text-xs">
                        {tournament.sport}
                      </Badge>
                      <Badge
                        variant={tournament.status === "active" ? "default" : "secondary"}
                        className={tournament.status === "active" ? "bg-green-100 text-green-800" : ""}
                      >
                        {tournament.status === "active" ? "Activo" : "Pausado"}
                      </Badge>
                    </div>
                  </div>
                  {tournament.userParticipating && tournament.userRank && (
                    <div className="text-right">
                      <div className="text-lg font-bold text-green-600">#{tournament.userRank}</div>
                      <div className="text-xs text-gray-600">Tu posición</div>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-3 gap-4 mb-3 text-center text-sm">
                  <div>
                    <div className="flex items-center justify-center space-x-1">
                      <Users className="h-4 w-4 text-gray-400" />
                      <span className="font-medium">{tournament.participants}</span>
                    </div>
                    <div className="text-gray-600 text-xs">Jugadores</div>
                  </div>
                  <div>
                    <div className="flex items-center justify-center space-x-1">
                      <DollarSign className="h-4 w-4 text-gray-400" />
                      <span className="font-medium text-green-600">{tournament.prize}</span>
                    </div>
                    <div className="text-gray-600 text-xs">Premio</div>
                  </div>
                  <div>
                    <div className="flex items-center justify-center space-x-1">
                      <Clock className="h-4 w-4 text-gray-400" />
                      <span className="font-medium">{tournament.nextMatch}</span>
                    </div>
                    <div className="text-gray-600 text-xs">Próximo</div>
                  </div>
                </div>

                <div className="flex space-x-2">
                  {tournament.userParticipating ? (
                    <>
                      <Button className="flex-1" size="sm">
                        Hacer Predicción
                      </Button>
                      <Button variant="outline" size="sm" className="bg-transparent">
                        Ver Ranking
                      </Button>
                    </>
                  ) : (
                    <>
                      <Button className="flex-1" size="sm">
                        Unirse al Torneo
                      </Button>
                      <Button variant="outline" size="sm" className="bg-transparent">
                        Ver Detalles
                      </Button>
                    </>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Load More */}
        <div className="text-center py-4">
          <Button variant="outline" className="bg-transparent">
            Cargar Más Torneos
          </Button>
        </div>
      </div>

      {/* Bottom padding for navigation */}
      <div className="h-20"></div>
    </div>
  )
}
