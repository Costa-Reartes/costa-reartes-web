"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Loader2, Trophy, Search } from "lucide-react";
import { api } from "@/lib/api";

enum TournamentStatus {
  UPCOMING = "UPCOMING",
  ACTIVE = "ACTIVE",
  FINISHED = "FINISHED",
}

interface User {
  id: string;
  name: string;
  email: string;
  avatarUrl?: string;
}

interface Tournament {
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

export default function ExploreTournaments() {
  const router = useRouter();
  const [tournaments, setTournaments] = useState<Tournament[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedSport, setSelectedSport] = useState("all");

  useEffect(() => {
    const fetchTournaments = async () => {
      setIsLoading(true);
      try {
        const res = await api.get<Tournament[]>("/tournament");
        setTournaments(res);
      } catch (error) {
        console.error("Error fetching tournaments:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchTournaments();
  }, []);

  const handleTournamentClick = (id: string) =>
    router.push(`/tournament/${id}`);

  const filteredTournaments = tournaments.filter((t) => {
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      t.name.toLowerCase().includes(q) ||
      t.league.name.toLowerCase().includes(q) ||
      t.sport.name.toLowerCase().includes(q);

    const matchesSport =
      selectedSport === "all" || t.sport.name === selectedSport;

    return matchesSearch && matchesSport;
  });

  const sports = ["all", ...new Set(tournaments.map((t) => t.sport.name))];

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
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="flex flex-col items-center gap-4 text-gray-600">
          <Loader2 className="h-8 w-8 animate-spin" />
          <p>Cargando torneos...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 text-center">
          <h1 className="text-4xl font-bold text-gray-900 mb-3">
            Explora Torneos
          </h1>
          <p className="text-gray-600 text-lg">
            Encuentra torneos disponibles y participa con tus predicciones.
          </p>
        </div>
      </div>

      {/* Main Section */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Search + Filters */}
        <div className="mb-10 space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 h-5 w-5" />
            <Input
              placeholder="Buscar por nombre de torneo, liga o deporte..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 h-12 text-base"
            />
          </div>

          {/* <div className="flex gap-2 flex-wrap justify-center">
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
          </div> */}
        </div>

        {/* Tournament Results */}
        {filteredTournaments.length > 0 ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredTournaments.map((t) => (
              <Card
                key={t.id}
                onClick={() => handleTournamentClick(t.id)}
                className="hover:shadow-lg hover:-translate-y-1 transition-all cursor-pointer bg-white"
              >
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-lg font-semibold text-gray-900 leading-tight">
                        {t.name}
                      </CardTitle>
                      <p className="text-sm text-gray-600">{t.league.name}</p>
                    </div>
                    <div className="ml-3">{getStatusBadge(t.status)}</div>
                  </div>
                </CardHeader>

                <CardContent>
                  {t.description && (
                    <p className="text-sm text-gray-600 mb-4 line-clamp-2">
                      {t.description}
                    </p>
                  )}

                  <dl className="space-y-3 text-sm">
                    <div className="flex justify-between">
                      <dt className="text-gray-600">Costo por predicción</dt>
                      <dd className="font-medium">${t.predictionCost}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-gray-600">Participantes</dt>
                      <dd className="font-medium">{t.currentParticipants}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-gray-600">Equipos</dt>
                      <dd className="font-medium">{t.teams_count}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-gray-600">Inicio</dt>
                      <dd className="font-medium">
                        {t.startDate
                          ? new Date(t.startDate).toLocaleDateString("es-AR", {
                              day: "numeric",
                              month: "short",
                              hour: "2-digit",
                              minute: "2-digit",
                            })
                          : "-"}
                      </dd>
                    </div>
                  </dl>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="text-center py-16">
            <Trophy className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              No se encontraron torneos
            </h3>
            <p className="text-gray-600">
              Intenta con otros términos de búsqueda o filtros.
            </p>
          </div>
        )}
      </main>
    </div>
  );
}
