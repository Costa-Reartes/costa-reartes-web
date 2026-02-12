import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Trophy, Users, Target, DollarSign, TrendingUp } from "lucide-react"
import Link from "next/link"

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-2">
              <Trophy className="h-8 w-8 text-green-600" />
              <span className="text-2xl font-bold text-gray-900">Prode360</span>
            </div>
            <nav className="hidden md:flex space-x-8">
              <Link href="/torneos" className="text-gray-700 hover:text-green-600 font-medium">
                Torneos
              </Link>
              <Link href="/rankings" className="text-gray-700 hover:text-green-600 font-medium">
                Rankings
              </Link>
              <Link href="/premios" className="text-gray-700 hover:text-green-600 font-medium">
                Premios
              </Link>
            </nav>
            <div className="flex items-center space-x-4">
              <Button variant="outline" asChild>
                <Link href="/login">Iniciar Sesión</Link>
              </Button>
              <Button asChild>
                <Link href="/register">Registrarse</Link>
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto text-center">
          <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6">
            Predice, Compite y <span className="text-green-600">Gana Premios</span>
          </h1>
          <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
            Únete a torneos deportivos, haz tus predicciones y compite por premios reales. Gestión transparente de ligas
            regionales con sistema de puntajes justo.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" className="text-lg px-8 py-3" asChild>
              <Link href="/register">Comenzar a Jugar</Link>
            </Button>
            <Button size="lg" variant="outline" className="text-lg px-8 py-3 bg-transparent" asChild>
              <Link href="/como-funciona">¿Cómo Funciona?</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-white">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">¿Por qué elegir Prode360?</h2>
          <div className="grid md:grid-cols-3 gap-8">
            <Card className="text-center">
              <CardHeader>
                <Target className="h-12 w-12 text-green-600 mx-auto mb-4" />
                <CardTitle>Sistema de Puntajes Justo</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600">
                  3 puntos por resultado exacto, 1 punto por acertar ganador. Sistema transparente y equitativo.
                </p>
              </CardContent>
            </Card>

            <Card className="text-center">
              <CardHeader>
                <DollarSign className="h-12 w-12 text-green-600 mx-auto mb-4" />
                <CardTitle>Premios Reales</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600">
                  Gana dinero real con tus predicciones. Transparencia total en la distribución de premios.
                </p>
              </CardContent>
            </Card>

            <Card className="text-center">
              <CardHeader>
                <Users className="h-12 w-12 text-green-600 mx-auto mb-4" />
                <CardTitle>Ligas Organizadas</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600">
                  Participa en ligas regionales bien organizadas con administración profesional.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Active Tournaments */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex justify-between items-center mb-8">
            <h2 className="text-3xl font-bold text-gray-900">Torneos Activos</h2>
            <Button variant="outline" asChild>
              <Link href="/torneos">Ver Todos</Link>
            </Button>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                name: "Fútbol Masculino Primera División",
                league: "Liga Deportiva del Sur",
                participants: 156,
                prize: "$25,000",
                nextMatch: "Mañana 15:00",
              },
              {
                name: "Vóley Femenino Segunda División",
                league: "Liga Regional Norte",
                participants: 89,
                prize: "$12,500",
                nextMatch: "Hoy 18:30",
              },
              {
                name: "Básquet Masculino Liga A",
                league: "Liga Metropolitana",
                participants: 203,
                prize: "$35,000",
                nextMatch: "Domingo 20:00",
              },
            ].map((tournament, index) => (
              <Card key={index} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="text-lg">{tournament.name}</CardTitle>
                      <CardDescription>{tournament.league}</CardDescription>
                    </div>
                    <Badge variant="secondary">Activo</Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Participantes:</span>
                      <span className="font-medium">{tournament.participants}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Premio Acumulado:</span>
                      <span className="font-medium text-green-600">{tournament.prize}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Próximo Partido:</span>
                      <span className="font-medium">{tournament.nextMatch}</span>
                    </div>
                  </div>
                  <Button className="w-full mt-4" asChild>
                    <Link href={`/torneo/${index + 1}`}>Hacer Predicción</Link>
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-gray-50">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">Estadísticas de la Plataforma</h2>
          <div className="grid md:grid-cols-4 gap-8">
            {[
              { label: "Usuarios Activos", value: "2,847", icon: Users },
              { label: "Torneos Activos", value: "23", icon: Trophy },
              { label: "Premios Entregados", value: "$127,500", icon: DollarSign },
              { label: "Predicciones Realizadas", value: "15,692", icon: TrendingUp },
            ].map((stat, index) => (
              <div key={index} className="text-center">
                <stat.icon className="h-12 w-12 text-green-600 mx-auto mb-4" />
                <div className="text-3xl font-bold text-gray-900 mb-2">{stat.value}</div>
                <div className="text-gray-600">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center space-x-2 mb-4">
                <Trophy className="h-6 w-6" />
                <span className="text-xl font-bold">Prode360</span>
              </div>
              <p className="text-gray-400">La plataforma líder para predicciones deportivas y torneos organizados.</p>
            </div>
            <div>
              <h3 className="font-semibold mb-4">Plataforma</h3>
              <ul className="space-y-2 text-gray-400">
                <li>
                  <Link href="/torneos" className="hover:text-white">
                    Torneos
                  </Link>
                </li>
                <li>
                  <Link href="/rankings" className="hover:text-white">
                    Rankings
                  </Link>
                </li>
                <li>
                  <Link href="/premios" className="hover:text-white">
                    Premios
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold mb-4">Soporte</h3>
              <ul className="space-y-2 text-gray-400">
                <li>
                  <Link href="/ayuda" className="hover:text-white">
                    Centro de Ayuda
                  </Link>
                </li>
                <li>
                  <Link href="/contacto" className="hover:text-white">
                    Contacto
                  </Link>
                </li>
                <li>
                  <Link href="/terminos" className="hover:text-white">
                    Términos
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold mb-4">Legal</h3>
              <ul className="space-y-2 text-gray-400">
                <li>
                  <Link href="/privacidad" className="hover:text-white">
                    Privacidad
                  </Link>
                </li>
                <li>
                  <Link href="/cookies" className="hover:text-white">
                    Cookies
                  </Link>
                </li>
                <li>
                  <Link href="/transparencia" className="hover:text-white">
                    Transparencia
                  </Link>
                </li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-400">
            <p>&copy; 2026 Prode360. Todos los derechos reservados.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
