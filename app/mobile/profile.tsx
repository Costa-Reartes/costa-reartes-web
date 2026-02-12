"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Progress } from "@/components/ui/progress"
import {
  Settings,
  Trophy,
  Target,
  TrendingUp,
  Bell,
  CreditCard,
  HelpCircle,
  LogOut,
  Edit,
  Share,
  Award,
  Calendar,
} from "lucide-react"

export default function MobileProfile() {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Mobile Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="px-4 py-3">
          <div className="flex items-center justify-between">
            <h1 className="text-lg font-semibold text-gray-900">Mi Perfil</h1>
            <Button variant="ghost" size="sm" className="p-2">
              <Settings className="h-5 w-5" />
            </Button>
          </div>
        </div>
      </header>

      <div className="px-4 py-6 space-y-6">
        {/* Profile Header */}
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-4 mb-4">
              <Avatar className="h-16 w-16">
                <AvatarImage src="/placeholder-user.jpg" />
                <AvatarFallback className="text-lg">JD</AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <h2 className="text-xl font-bold text-gray-900">Juan Pérez</h2>
                <p className="text-gray-600">juan.perez@email.com</p>
                <div className="flex items-center space-x-2 mt-2">
                  <Badge className="bg-green-100 text-green-800">Jugador Activo</Badge>
                  <Badge variant="outline">Miembro desde 2023</Badge>
                </div>
              </div>
              <Button variant="outline" size="sm">
                <Edit className="h-4 w-4 mr-1" />
                Editar
              </Button>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="text-center p-3 bg-green-50 rounded-lg">
                <div className="text-2xl font-bold text-green-600">$1,250</div>
                <div className="text-sm text-gray-600">Ganancias Totales</div>
              </div>
              <div className="text-center p-3 bg-blue-50 rounded-lg">
                <div className="text-2xl font-bold text-blue-600">#7</div>
                <div className="text-sm text-gray-600">Mejor Ranking</div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Quick Stats */}
        <div className="grid grid-cols-2 gap-4">
          <Card>
            <CardContent className="p-4 text-center">
              <Target className="h-8 w-8 mx-auto mb-2 text-green-600" />
              <div className="text-2xl font-bold">127</div>
              <div className="text-sm text-gray-600">Predicciones Totales</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <TrendingUp className="h-8 w-8 mx-auto mb-2 text-blue-600" />
              <div className="text-2xl font-bold">68%</div>
              <div className="text-sm text-gray-600">Precisión Promedio</div>
            </CardContent>
          </Card>
        </div>

        {/* Achievement Progress */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center">
              <Award className="h-5 w-5 mr-2" />
              Próximo Logro
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium">Predictor Experto</span>
                <span className="text-sm text-gray-600">127/150</span>
              </div>
              <Progress value={84} className="h-2" />
              <p className="text-xs text-gray-600">Realiza 23 predicciones más para desbloquear este logro</p>
            </div>
          </CardContent>
        </Card>

        {/* Tournament Summary */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center">
              <Trophy className="h-5 w-5 mr-2" />
              Mis Torneos Activos
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {[
              {
                name: "Fútbol Primera División",
                position: 7,
                points: 45,
                participants: 156,
              },
              {
                name: "Básquet Liga A",
                position: 12,
                points: 32,
                participants: 203,
              },
            ].map((tournament, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div>
                  <div className="font-medium text-sm">{tournament.name}</div>
                  <div className="text-xs text-gray-600">
                    {tournament.points} puntos • #{tournament.position} de {tournament.participants}
                  </div>
                </div>
                <Button variant="outline" size="sm" className="bg-white">
                  Ver
                </Button>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Recent Activity */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center">
              <Calendar className="h-5 w-5 mr-2" />
              Actividad Reciente
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {[
              {
                action: "Predicción ganadora",
                tournament: "Fútbol Primera División",
                prize: "+$45",
                time: "Hace 2 horas",
                type: "win",
              },
              {
                action: "Nueva predicción",
                tournament: "Básquet Liga A",
                prize: "-$50",
                time: "Hace 1 día",
                type: "prediction",
              },
              {
                action: "Subiste al puesto #7",
                tournament: "Fútbol Primera División",
                prize: "",
                time: "Hace 2 días",
                type: "rank",
              },
            ].map((activity, index) => (
              <div key={index} className="flex items-center space-x-3 p-3 border rounded-lg">
                <div
                  className={`w-2 h-2 rounded-full ${
                    activity.type === "win"
                      ? "bg-green-500"
                      : activity.type === "prediction"
                        ? "bg-blue-500"
                        : "bg-yellow-500"
                  }`}
                />
                <div className="flex-1">
                  <div className="text-sm font-medium">{activity.action}</div>
                  <div className="text-xs text-gray-600">{activity.tournament}</div>
                </div>
                <div className="text-right">
                  {activity.prize && (
                    <div
                      className={`text-sm font-medium ${
                        activity.prize.startsWith("+") ? "text-green-600" : "text-red-600"
                      }`}
                    >
                      {activity.prize}
                    </div>
                  )}
                  <div className="text-xs text-gray-600">{activity.time}</div>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Menu Options */}
        <div className="space-y-2">
          <Button variant="ghost" className="w-full justify-start h-12 bg-white border">
            <CreditCard className="h-5 w-5 mr-3" />
            Métodos de Pago
          </Button>
          <Button variant="ghost" className="w-full justify-start h-12 bg-white border">
            <Bell className="h-5 w-5 mr-3" />
            Notificaciones
          </Button>
          <Button variant="ghost" className="w-full justify-start h-12 bg-white border">
            <Share className="h-5 w-5 mr-3" />
            Invitar Amigos
          </Button>
          <Button variant="ghost" className="w-full justify-start h-12 bg-white border">
            <HelpCircle className="h-5 w-5 mr-3" />
            Ayuda y Soporte
          </Button>
          <Button
            variant="ghost"
            className="w-full justify-start h-12 bg-white border text-red-600 hover:text-red-700 hover:bg-red-50"
          >
            <LogOut className="h-5 w-5 mr-3" />
            Cerrar Sesión
          </Button>
        </div>

        {/* App Version */}
        <div className="text-center text-xs text-gray-500 py-4">Prode360 v1.2.0</div>
      </div>

      {/* Bottom padding for navigation */}
      <div className="h-20"></div>
    </div>
  )
}
