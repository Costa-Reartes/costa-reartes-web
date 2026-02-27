"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { ProtectedRoute } from "@/components/auth/protected-route";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Loader2 } from "lucide-react";
import { api } from "@/lib/api";
import { TournamentStatus } from "@/common/enums";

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

export default function Dashboard() {
  const router = useRouter();
  const [userTournaments, setUserTournaments] = useState<Tournament[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      try {
        const userRes = await api.get<Tournament[]>("/tournament/user");
        setUserTournaments(userRes);

        if (userRes.length === 0) {
          router.replace("/tournament/search");
        }
      } catch (error) {
        console.error("Error fetching tournaments:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [router]);

  const handleTournamentClick = (id: string) =>
    router.push(`/tournament/${id}`);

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
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              ¡Bienvenido!
            </h1>
            <p className="text-gray-600">
              Gestiona tus predicciones y descubre nuevos torneos
            </p>
          </div>

          {/* User Tournaments */}
          {userTournaments.length > 0 && (
            <section className="mb-12">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">
                Mis Torneos
              </h2>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {userTournaments.map((t) => (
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
                          <p className="text-sm text-gray-600">
                            {t.league.name}
                          </p>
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
                          <span className="font-medium">
                            ${t.predictionCost}
                          </span>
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
                                  },
                                )
                              : "-"}
                          </span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>
    </ProtectedRoute>
  );
}
