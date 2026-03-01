"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  Users,
  DollarSign,
  Target,
  Clock,
  Loader2,
  ArrowLeft,
  ChevronDown,
  Heart,
  HeartOff,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { NextCloseTimeCard } from "@/components/ui/next-close-time-card";
import { TournamentTabs } from "./tabs";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";

interface TournamentStats {
  totalParticipants: number;
  weeklyGrowth: number;
  monthlyRevenue: number;
  revenueGrowth: number;
  predictionCost: number;
  nextCloseTime?: string;
  nextCloseRoundName?: string;
}

interface TournamentInfo {
  id: string;
  tournamentName: string;
  leagueName: string;
  leagueImageUrl?: string;
}

export default function TournamentDashboard() {
  const { user } = useAuth();
  const params = useParams();
  const router = useRouter();
  const tournamentId = params.tournamentId as string;

  const [isLoadingPage, setIsLoadingPage] = useState(true);
  const [tournamentInfo, setTournamentInfo] = useState<TournamentInfo | null>(
    null,
  );
  const [statsData, setStatsData] = useState<TournamentStats>();
  const [isFollowing, setIsFollowing] = useState(false);
  const [isFollowLoading, setIsFollowLoading] = useState(false);

  const fetchTournamentInfo = async () => {
    const data = await api.get<{
      id: string;
      name: string;
      league: { name: string; logoUrl?: string };
      followed: boolean;
    }>(`/tournament/${tournamentId}`);

    setTournamentInfo({
      id: data.id,
      tournamentName: data.name,
      leagueName: data.league.name,
      leagueImageUrl: data.league.logoUrl,
    });
  };

  const fetchStats = async () => {
    const stats = await api.get<TournamentStats>(
      `/tournament/${tournamentId}/stats`,
    );
    setStatsData(stats);
  };

  const fetchFollowStatus = async () => {
    const res = await api.get<{ following: boolean }>(
      `/tournament/${tournamentId}/follow-status`,
    );

    setIsFollowing(res.following);
  };

  const handleFollow = async () => {
    if (!user) {
      router.push(
        `/login?redirect=${encodeURIComponent(window.location.pathname)}`,
      );
      return;
    }
    setIsFollowLoading(true);
    try {
      await api.post(`/tournament/${tournamentId}/follow`);
      setIsFollowing(true);
    } catch (err) {
      console.error("Error al seguir torneo:", err);
    } finally {
      setIsFollowLoading(false);
    }
  };

  const handleUnfollow = async () => {
    setIsFollowLoading(true);
    try {
      await api.delete(`/tournament/${tournamentId}/unfollow`);
      setIsFollowing(false);
    } catch (err) {
      console.error("Error al dejar de seguir torneo:", err);
    } finally {
      setIsFollowLoading(false);
    }
  };

  useEffect(() => {
    const loadInitialData = async () => {
      setIsLoadingPage(true);
      await Promise.all([
        fetchTournamentInfo(),
        fetchStats(),
        fetchFollowStatus(),
      ]);
      setIsLoadingPage(false);
    };
    loadInitialData();
  }, [tournamentId]);

  if (isLoadingPage) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="flex flex-col items-center gap-4 text-gray-600">
          <Loader2 className="h-8 w-8 animate-spin" />
          <p>Cargando torneo</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        {/* Header */}
        <div className="mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          {/* Left section: League info */}
          <div className="flex items-center gap-4">
            {tournamentInfo?.leagueImageUrl && (
              <img
                src={tournamentInfo.leagueImageUrl}
                alt={tournamentInfo.leagueName}
                className="w-10 h-10 rounded-md border object-cover"
              />
            )}

            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                {tournamentInfo?.tournamentName}
              </h1>
              <p className="text-gray-600">{tournamentInfo?.leagueName}</p>
            </div>
          </div>

          {/* Follow / Unfollow - desktop */}
          <div className="hidden sm:block">
            {isFollowing ? (
              <Button
                variant="outline"
                disabled={isFollowLoading}
                onClick={handleUnfollow}
                className="flex items-center gap-2 border-gray-300 text-gray-700 hover:bg-gray-100"
              >
                <HeartOff className="h-4 w-4" />
                Dejar de seguir
              </Button>
            ) : (
              <Button
                onClick={handleFollow}
                disabled={isFollowLoading}
                className="flex items-center gap-2 bg-green-600 hover:bg-green-700"
              >
                <Heart className="h-4 w-4" />
                Seguir torneo
              </Button>
            )}
          </div>

          {/* Follow / Unfollow - mobile */}
          <div className="block sm:hidden border-t pt-4">
            {isFollowing ? (
              <Button
                variant="outline"
                disabled={isFollowLoading}
                onClick={handleUnfollow}
                className="w-full flex items-center justify-center gap-2 border-gray-300 text-gray-700 hover:bg-gray-100"
              >
                <HeartOff className="h-4 w-4" />
                Dejar de seguir
              </Button>
            ) : (
              <Button
                onClick={handleFollow}
                disabled={isFollowLoading}
                className="w-full flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700"
              >
                <Heart className="h-4 w-4" />
                Seguir torneo
              </Button>
            )}
          </div>
        </div>

        {/* Stats */}
        <div className="mb-8">
          <div className="hidden md:grid md:grid-cols-4 gap-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">
                  Participantes Totales
                </CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {statsData?.totalParticipants}
                </div>
                <p className="text-xs text-muted-foreground">
                  +{statsData?.weeklyGrowth} esta semana
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">
                  Recaudación Mensual
                </CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  ${statsData?.monthlyRevenue.toLocaleString()}
                </div>
                <p className="text-xs text-muted-foreground">
                  +{statsData?.revenueGrowth}% vs mes anterior
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">
                  Costo por Predicción
                </CardTitle>
                <Target className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  ${statsData?.predictionCost}
                </div>
                <p className="text-xs text-muted-foreground">por fecha</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">
                  Próximo Cierre
                </CardTitle>
                <Clock className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <NextCloseTimeCard
                nextCloseTime={statsData?.nextCloseTime}
                nextCloseRoundName={statsData?.nextCloseRoundName}
              />
            </Card>
          </div>

          {/* Mobile Collapsible */}
          <div className="md:hidden">
            <details className="bg-white border rounded-lg shadow-sm">
              <summary className="flex justify-between items-center px-4 py-3 cursor-pointer">
                <span className="font-semibold text-gray-900">
                  Ver estadísticas
                </span>
                <ChevronDown className="h-5 w-5 text-gray-500 transition-transform group-open:rotate-180" />
              </summary>
              <div className="p-4 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Card className="p-3">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium flex items-center gap-1">
                        <Users className="h-4 w-4 text-gray-500" />
                        Participantes
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-lg font-semibold">
                        {statsData?.totalParticipants}
                      </div>
                    </CardContent>
                  </Card>
                  <Card className="p-3">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium flex items-center gap-1">
                        <DollarSign className="h-4 w-4 text-gray-500" />
                        Recaudación
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-lg font-semibold">
                        ${statsData?.monthlyRevenue.toLocaleString()}
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="p-3">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium flex items-center gap-1">
                        <Target className="h-4 w-4 text-gray-500" /> Costo
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-lg font-semibold">
                        ${statsData?.predictionCost}
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="p-3">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium flex items-center gap-1">
                        <Clock className="h-4 w-4 text-gray-500" /> Cierre
                      </CardTitle>
                    </CardHeader>
                    <NextCloseTimeCard
                      nextCloseTime={statsData?.nextCloseTime}
                      nextCloseRoundName={statsData?.nextCloseRoundName}
                    />
                  </Card>
                </div>
              </div>
            </details>
          </div>
        </div>

        <TournamentTabs tournamentId={tournamentId} />
      </div>
    </div>
  );
}
