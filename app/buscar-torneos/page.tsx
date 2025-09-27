"use client";

import { ProtectedRoute } from "@/components/auth/protected-route";
import { AuthenticatedHeader } from "@/components/auth/authenticated-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Search, Users, Trophy, Calendar, DollarSign } from "lucide-react";
import { useEffect, useState } from "react";
import Link from "next/link";

const tournaments = [
  {
    id: "4",
    name: "Tenis ATP Masters",
    league_name: "Asociación de Tenis",
    sport: "Tenis",
    prediction_cost: 100,
    max_participants: 500,
    current_participants: 234,
    start_date: "2024-04-01",
    status: "open",
    description:
      "Torneo de tenis profesional con los mejores jugadores del circuito ATP",
  },
  {
    id: "5",
    name: "Hockey sobre Césped",
    league_name: "Liga Regional de Hockey",
    sport: "Hockey",
    prediction_cost: 60,
    max_participants: 150,
    current_participants: 67,
    start_date: "2024-03-25",
    status: "open",
    description:
      "Campeonato regional de hockey sobre césped masculino y femenino",
  },
  {
    id: "6",
    name: "Básquet Liga Nacional",
    league_name: "Liga Nacional de Básquet",
    sport: "Básquet",
    prediction_cost: 80,
    max_participants: 300,
    current_participants: 189,
    start_date: "2024-04-15",
    status: "open",
    description: "Liga nacional de básquet con los mejores equipos del país",
  },
  {
    id: "7",
    name: "Fútbol Copa América",
    league_name: "CONMEBOL",
    sport: "Fútbol",
    prediction_cost: 120,
    max_participants: 1000,
    current_participants: 756,
    start_date: "2024-06-01",
    status: "soon",
    description: "El torneo más importante de selecciones de Sudamérica",
  },
  {
    id: "8",
    name: "Vóley Liga Metropolitana",
    league_name: "Liga Metropolitana de Vóley",
    sport: "Vóley",
    prediction_cost: 45,
    max_participants: 120,
    current_participants: 23,
    start_date: "2024-03-30",
    status: "open",
    description: "Torneo metropolitano de vóley mixto",
  },
];

interface TournamentResponse {
  id: string;
  name: string;
  league: {
    id: string;
    name: string;
  };
  sport: {
    id: string;
    name: string;
  };
  description?: string;
  prediction_cost: number;
  commission_percentage: number;
  start_date: string; // ISO
  end_date?: string;  // ISO
  status: {
    id: string;
    name: "UPCOMING" | "ACTIVE" | "FINISHED";
  };
  isActive: boolean;
  createdAt: string;
  current_participants: number;
  teams_count: number;
  admins: string[];
}

export default function BuscarTorneos() {
  const [tournaments, setTournaments] = useState<TournamentResponse[]>([]);

  useEffect(() => {
    const fetchTournaments = async () => {
      const res = await fetch("http://localhost:4000/tournament", {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("auth_token")}`,
        },
      });
      const data: TournamentResponse[] = await res.json();
      setTournaments(data);
    };

    fetchTournaments();
  }, []);

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedSport, setSelectedSport] = useState("all");

  const filteredTournaments = tournaments.filter((tournament) => {
    const matchesSearch =
      tournament.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tournament.league.name
        .toLowerCase()
        .includes(searchQuery.toLowerCase()) ||
      tournament.sport.name.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesSport =
      selectedSport === "all" || tournament.sport.name === selectedSport;

    return matchesSearch && matchesSport;
  });

  const sports = [
    "all",
    ...Array.from(new Set(tournaments.map((t) => t.sport.name))),
  ];

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-gray-50">
        <AuthenticatedHeader />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              Buscar Torneos
            </h1>
            <p className="text-gray-600">
              Encuentra y únete a nuevos torneos disponibles
            </p>
          </div>

          {/* Search and Filters */}
          <div className="mb-8 space-y-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input
                placeholder="Buscar por nombre de torneo, liga o deporte..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 h-12"
              />
            </div>

            <div className="flex gap-2 flex-wrap">
              {sports.map((sport) => (
                <Button
                  key={sport}
                  variant={selectedSport === sport ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSelectedSport(sport)}
                >
                  {sport === "all" ? "Todos" : sport}
                </Button>
              ))}
            </div>
          </div>

          {/* Tournament Results */}
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredTournaments.map((tournament) => (
              <Card
                key={tournament.id}
                className="hover:shadow-lg transition-shadow"
              >
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-lg mb-1">
                        {tournament.name}
                      </CardTitle>
                      <p className="text-sm text-gray-600 mb-2">
                        {tournament.league.name}
                      </p>
                      <Badge variant="secondary" className="mb-3">
                        {tournament.sport.name}
                      </Badge>
                    </div>
                    <Badge
                      variant={
                        tournament.status.name === "ACTIVE" ? "default" : "secondary"
                      }
                      className={
                        tournament.status.name === "ACTIVE" ? "bg-green-600" : ""
                      }
                    >
                      {tournament.status.name === "ACTIVE"
                        ? "Abierto"
                        : "Próximamente"}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-gray-600 mb-4">
                    {tournament.description}
                  </p>

                  <div className="space-y-3 mb-4">
                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2">
                        <DollarSign className="h-4 w-4 text-gray-400" />
                        <span>Costo por fecha</span>
                      </div>
                      <span className="font-medium">
                        ${tournament.prediction_cost}
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2">
                        <Users className="h-4 w-4 text-gray-400" />
                        <span>Participantes</span>
                      </div>
                      <span className="font-medium">
                        {tournament.current_participants}/{100}
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4 text-gray-400" />
                        <span>Inicio</span>
                      </div>
                      <span className="font-medium">
                        {tournament.start_date}
                      </span>
                    </div>
                  </div>

                  <div className="w-full bg-gray-200 rounded-full h-2 mb-4">
                    <div
                      className="bg-blue-600 h-2 rounded-full"
                      style={{
                        width: `${
                          (tournament.current_participants / 100) * 100
                        }%`,
                      }}
                    ></div>
                  </div>

                  <Button
                    className="w-full"
                    disabled={tournament.status.name !== "ACTIVE"}
                  >
                    <Link href={`/torneo/${tournament.id}`}>
                      Iniciar Sesión
                    </Link>
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>

          {filteredTournaments.length === 0 && (
            <div className="text-center py-12">
              <Trophy className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                No se encontraron torneos
              </h3>
              <p className="text-gray-600">
                Intenta con otros términos de búsqueda o filtros
              </p>
            </div>
          )}
        </div>
      </div>
    </ProtectedRoute>
  );
}
