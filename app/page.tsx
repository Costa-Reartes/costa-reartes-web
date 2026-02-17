"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Trophy, Users, Target, DollarSign, TrendingUp, Menu } from "lucide-react"
import Link from "next/link"
import { useState } from "react"

export default function HomePage() {
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-3 sm:px-4 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-2">
              <Trophy className="h-7 w-7 text-green-600" />
              <span className="text-xl sm:text-2xl font-bold text-gray-900">Prode360</span>
            </div>

            {/* Desktop Nav */}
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

            {/* Auth Buttons + Mobile Menu */}
            <div className="flex items-center space-x-2">
              <div className="hidden sm:flex space-x-2">
                <Button variant="outline" asChild>
                  <Link href="/login">Iniciar Sesión</Link>
                </Button>
                <Button asChild>
                  <Link href="/register">Registrarse</Link>
                </Button>
              </div>
              <button className="md:hidden p-2" onClick={() => setMenuOpen(!menuOpen)}>
                <Menu className="h-6 w-6 text-gray-700" />
              </button>
            </div>
          </div>

          {/* Mobile Menu */}
          {menuOpen && (
            <div className="md:hidden flex flex-col space-y-2 pb-4">
              <Link href="/torneos" className="text-gray-700 hover:text-green-600 font-medium">
                Torneos
              </Link>
              <Link href="/rankings" className="text-gray-700 hover:text-green-600 font-medium">
                Rankings
              </Link>
              <Link href="/premios" className="text-gray-700 hover:text-green-600 font-medium">
                Premios
              </Link>
              <div className="flex flex-col gap-2 mt-3">
                <Button variant="outline" asChild>
                  <Link href="/login">Iniciar Sesión</Link>
                </Button>
                <Button asChild>
                  <Link href="/register">Registrarse</Link>
                </Button>
              </div>
            </div>
          )}
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-16 sm:py-20 px-3 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto text-center">
          <h1 className="text-3xl sm:text-5xl md:text-6xl font-bold text-gray-900 mb-6 leading-tight">
            Predice, Compite y <span className="text-green-600">Gana Premios</span>
          </h1>
          <p className="text-lg sm:text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
            Únete a torneos deportivos, haz tus predicciones y compite por premios reales. Gestión transparente y justa.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" className="w-full sm:w-auto text-lg px-8 py-3" asChild>
              <Link href="/register">Comenzar a Jugar</Link>
            </Button>
            <Button size="lg" variant="outline" className="w-full sm:w-auto text-lg px-8 py-3 bg-transparent" asChild>
              <Link href="/como-funciona">¿Cómo Funciona?</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-16 px-3 sm:px-6 lg:px-8 bg-white">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-2xl sm:text-3xl font-bold text-center text-gray-900 mb-10">¿Por qué elegir Prode360?</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            {[ 
              { icon: Target, title: "Sistema de Puntajes Justo", text: "3 puntos por resultado exacto, 1 punto por acertar ganador." },
              { icon: DollarSign, title: "Premios Reales", text: "Gana dinero real con tus predicciones, con total transparencia." },
              { icon: Users, title: "Ligas Organizadas", text: "Participa en ligas regionales con administración profesional." },
            ].map((f, i) => (
              <Card key={i} className="text-center">
                <CardHeader>
                  <f.icon className="h-12 w-12 text-green-600 mx-auto mb-4" />
                  <CardTitle>{f.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-600">{f.text}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Tournaments */}
      <section className="py-16 px-3 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center mb-8 gap-4">
            <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 text-center sm:text-left">Torneos Activos</h2>
            <Button variant="outline" asChild className="w-full sm:w-auto">
              <Link href="/torneos">Ver Todos</Link>
            </Button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              { name: "Fútbol Masculino Primera División", league: "Liga Deportiva del Sur", participants: 156, prize: "$25,000", nextMatch: "Mañana 15:00" },
              { name: "Vóley Femenino Segunda División", league: "Liga Regional Norte", participants: 89, prize: "$12,500", nextMatch: "Hoy 18:30" },
              { name: "Básquet Masculino Liga A", league: "Liga Metropolitana", participants: 203, prize: "$35,000", nextMatch: "Domingo 20:00" },
            ].map((t, i) => (
              <Card key={i} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex justify-between items-start flex-wrap gap-2">
                    <div>
                      <CardTitle className="text-base sm:text-lg">{t.name}</CardTitle>
                      <CardDescription>{t.league}</CardDescription>
                    </div>
                    <Badge variant="secondary">Activo</Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2 text-sm sm:text-base">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Participantes:</span>
                      <span className="font-medium">{t.participants}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Premio:</span>
                      <span className="font-medium text-green-600">{t.prize}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Próximo Partido:</span>
                      <span className="font-medium">{t.nextMatch}</span>
                    </div>
                  </div>
                  <Button className="w-full mt-4" asChild>
                    <Link href={`/torneo/${i + 1}`}>Hacer Predicción</Link>
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-16 px-3 sm:px-6 lg:px-8 bg-gray-50">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-2xl sm:text-3xl font-bold text-center text-gray-900 mb-10">Estadísticas</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-8">
            {[
              { label: "Usuarios Activos", value: "2,847", icon: Users },
              { label: "Torneos Activos", value: "23", icon: Trophy },
              { label: "Premios Entregados", value: "$127,500", icon: DollarSign },
              { label: "Predicciones", value: "15,692", icon: TrendingUp },
            ].map((s, i) => (
              <div key={i} className="text-center">
                <s.icon className="h-10 w-10 text-green-600 mx-auto mb-3" />
                <div className="text-2xl sm:text-3xl font-bold text-gray-900">{s.value}</div>
                <div className="text-gray-600 text-sm sm:text-base">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12 px-3 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8 text-center md:text-left">
            <div>
              <div className="flex justify-center md:justify-start items-center space-x-2 mb-4">
                <Trophy className="h-6 w-6" />
                <span className="text-xl font-bold">Prode360</span>
              </div>
              <p className="text-gray-400">
                La plataforma líder para predicciones deportivas y torneos organizados.
              </p>
            </div>
            {[
              { title: "Plataforma", links: ["Torneos", "Rankings", "Premios"] },
              { title: "Soporte", links: ["Centro de Ayuda", "Contacto", "Términos"] },
              { title: "Legal", links: ["Privacidad", "Cookies", "Transparencia"] },
            ].map((section, i) => (
              <div key={i}>
                <h3 className="font-semibold mb-4">{section.title}</h3>
                <ul className="space-y-2 text-gray-400">
                  {section.links.map((link, j) => (
                    <li key={j}>
                      <Link href={`/${link.toLowerCase().replace(/\s/g, "")}`} className="hover:text-white">
                        {link}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div className="border-t border-gray-800 mt-8 pt-6 text-center text-gray-400 text-sm">
            © 2026 Prode360. Todos los derechos reservados.
          </div>
        </div>
      </footer>
    </div>
  )
}
