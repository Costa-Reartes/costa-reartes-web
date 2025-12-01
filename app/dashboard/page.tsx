"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { ProtectedRoute } from "@/components/auth/protected-route";
import { AuthenticatedHeader } from "@/components/auth/authenticated-header";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Loader2, Trophy, Search } from "lucide-react";

enum TournamentStatus {
  UPCOMING = "UPCOMING",
  ACTIVE = "ACTIVE",
  FINISHED = "FINISHED",
}

interface UserTournament {
  id: string;
  name: string;
  league_name: string;
  status: TournamentStatus;
  current_participants: number;
  prediction_cost: number;
  tickets_available: number;
  current_rank: number | null;
  total_predictions: number;
}

interface User {
  id: string;
  name: string;
  email: string;
  avatarUrl?: string;
}

interface AvailableTournament {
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
  predictionCost: number;
  startDate?: string;
  status: TournamentStatus;
  createdAt: string;
  currentParticipants: number;
  teams_count: number;
  admins: User[];
}

export default function Dashboard() {
  const router = useRouter();
  const [userTournaments, setUserTournaments] = useState<UserTournament[]>([]);
  const [availableTournaments, setAvailableTournaments] = useState<
    AvailableTournament[]
  >([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedSport, setSelectedSport] = useState("all");

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      try {
        const token = localStorage.getItem("auth_token");

        const [userRes, availableRes] = await Promise.all([
          fetch("http://localhost:4000/tournament/user", {
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
          }),
          fetch("http://localhost:4000/tournament", {
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
          }),
        ]);

        if (userRes.ok) setUserTournaments(await userRes.json());
        if (availableRes.ok) setAvailableTournaments(await availableRes.json());
      } catch (error) {
        console.error("Error fetching tournaments:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleTournamentClick = (id: string) =>
    router.push(`/dashboard/tournament/${id}`);

  const filteredTournaments = availableTournaments.filter((t) => {
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      t.name.toLowerCase().includes(q) ||
      t.league.name.toLowerCase().includes(q) ||
      t.sport.name.toLowerCase().includes(q);

    const matchesSport =
      selectedSport === "all" || t.sport.name === selectedSport;

    return matchesSearch && matchesSport;
  });

  const sports = [
    "all",
    ...new Set(availableTournaments.map((t) => t.sport.name)),
  ];

  const getStatusBadge = (status: TournamentStatus) => {
    switch (status) {
      case TournamentStatus.ACTIVE:
        return <Badge className="bg-green-600 text-white">Activo</Badge>;
      case TournamentStatus.UPCOMING:
        return <Badge variant="secondary">Próximo</Badge>;
      case TournamentStatus.FINISHED:
        return <Badge className="bg-red-100 text-red-700">Finalizado</Badge>;
      default:
        return <Badge variant="outline">Desconocido</Badge>;
    }
  };

  if (isLoading) {
    return (
      <ProtectedRoute>
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
          <div className="flex flex-col items-center gap-4 text-gray-600">
            <Loader2 className="h-8 w-8 animate-spin" />
            <p>Cargando dashboard...</p>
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
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              ¡Bienvenido!
            </h1>
            <p className="text-gray-600">
              Gestiona tus predicciones y descubre nuevos torneos
            </p>
          </div>

          {/* User Tournaments */}
          <section className="mb-12">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              Mis Torneos
            </h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {userTournaments.length === 0 ? (
                <div className="col-span-full text-center py-12 border-2 border-dashed border-gray-300 rounded-lg">
                  <Trophy className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600 mb-2">
                    No estás participando en ningún torneo
                  </p>
                  <p className="text-sm text-gray-500">
                    Busca torneos disponibles más abajo para comenzar
                  </p>
                </div>
              ) : (
                userTournaments.map((t) => (
                  <Card
                    key={t.id}
                    onClick={() => handleTournamentClick(t.id)}
                    className="cursor-pointer transition-all hover:shadow-md hover:scale-[1.02]"
                  >
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <div className="flex flex-col">
                          <CardTitle className="text-lg font-semibold leading-tight text-gray-900">
                            {t.name}
                          </CardTitle>
                          <p className="text-sm text-gray-600">
                            {t.league_name}
                          </p>
                        </div>
                        <div className="ml-3 flex-shrink-0 self-start">
                          {getStatusBadge(t.status)}
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-gray-600">
                            Tickets disponibles
                          </span>
                          <span className="font-medium text-right">
                            {t.tickets_available}
                          </span>
                        </div>
                        {t.current_rank && (
                          <div className="flex justify-between">
                            <span className="text-gray-600">
                              Ranking actual
                            </span>
                            <span className="font-medium text-right">
                              #{t.current_rank}
                            </span>
                          </div>
                        )}
                        <div className="flex justify-between">
                          <span className="text-gray-600">Predicciones</span>
                          <span className="font-medium text-right">
                            {t.total_predictions}
                          </span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </section>

          {/* Available Tournaments */}
          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              Buscar Torneos
            </h2>
            <p className="text-gray-600 mb-6">
              Encuentra y únete a nuevos torneos disponibles
            </p>

            {/* Search + Filters */}
            <div className="mb-8 space-y-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 h-4 w-4" />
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
              {filteredTournaments.map((t) => (
                <Card
                  key={t.id}
                  onClick={() => handleTournamentClick(t.id)}
                  className="hover:shadow-md transition-all cursor-pointer"
                >
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div className="flex flex-col">
                        <CardTitle className="text-lg font-semibold leading-tight text-gray-900">
                          {t.name}
                        </CardTitle>
                        <p className="text-sm text-gray-600">{t.league.name}</p>
                      </div>
                      <div className="ml-3 flex-shrink-0 self-start">
                        {getStatusBadge(t.status)}
                      </div>
                    </div>
                  </CardHeader>

                  <CardContent>
                    {t.description && (
                      <p className="text-sm text-gray-600 mb-4 line-clamp-2">
                        {t.description}
                      </p>
                    )}

                    <div className="space-y-3 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-600">
                          Costo por predicción
                        </span>
                        <span className="font-medium">${t.predictionCost}</span>
                      </div>

                      <div className="flex justify-between">
                        <span className="text-gray-600">Participantes</span>
                        <span className="font-medium">
                          {t.currentParticipants}
                        </span>
                      </div>

                      <div className="flex justify-between">
                        <span className="text-gray-600">Equipos</span>
                        <span className="font-medium">{t.teams_count}</span>
                      </div>

                      <div className="flex justify-between">
                        <span className="text-gray-600">Inicio</span>
                        <span className="font-medium">
                          {t.startDate
                            ? new Date(t.startDate).toLocaleDateString(
                                "es-AR",
                                {
                                  day: "numeric",
                                  month: "short",
                                  hour: "2-digit",
                                  minute: "2-digit",
                                }
                              )
                            : "-"}
                        </span>
                      </div>
                    </div>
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
          </section>
        </div>
      </div>
    </ProtectedRoute>
  );
}
