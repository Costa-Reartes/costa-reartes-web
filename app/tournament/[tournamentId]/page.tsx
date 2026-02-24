"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Users,
  DollarSign,
  Target,
  Clock,
  Loader2,
  ArrowLeft,
  ChevronDown,
} from "lucide-react";
import { useState, useEffect } from "react";
import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { NextCloseTimeCard } from "@/components/ui/next-close-time-card";

import { api } from "@/lib/api";
import { TournamentTabs } from "./tabs";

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
}

export default function TournamentDashboard() {
  const params = useParams();
  const tournamentId = params.tournamentId as string;

  const [isLoadingPage, setIsLoadingPage] = useState(true);

  const [tournamentInfo, setTournamentInfo] = useState<TournamentInfo | null>(
    null,
  );
  const [statsData, setStatsData] = useState<TournamentStats>();

  const searchParams = useSearchParams();

  const validTabs = ["fechas", "predicciones", "equipos"];
  const tabParam = searchParams.get("tab");

  const initialTab = validTabs.includes(tabParam || "") ? tabParam! : "fechas";
  const [activeTab, setActiveTab] = useState(initialTab);

  useEffect(() => {
    const param = searchParams.get("tab");
    if (param && validTabs.includes(param) && param !== activeTab) {
      setActiveTab(param);
    } else if (param && !validTabs.includes(param)) {
      setActiveTab("fechas");
    }
  }, [searchParams, activeTab]);

  const fetchTournamentInfo = async () => {
    const data = await api.get<{
      id: string;
      name: string;
      league: { name: string };
    }>(`/tournament/${tournamentId}`);

    setTournamentInfo({
      id: data.id,
      tournamentName: data.name,
      leagueName: data.league.name,
    });
  };

  const fetchStats = async () => {
    const stats = await api.get<TournamentStats>(
      `/tournament/${tournamentId}/stats`,
    );

    setStatsData(stats);
  };

  useEffect(() => {
    const loadInitialData = async () => {
      setIsLoadingPage(true);
      await Promise.all([fetchTournamentInfo(), fetchStats()]);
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
        <div className="mb-8">
          <Link href="/dashboard">
            <Button variant="ghost" size="sm" className="mb-4">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Volver
            </Button>
          </Link>
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                {tournamentInfo?.tournamentName}
              </h1>
              <p className="text-gray-600">{tournamentInfo?.leagueName}</p>
            </div>
          </div>
        </div>

        {/* Stats Section */}
        <div className="mb-8">
          {/* Desktop View */}
          <div className="hidden md:grid md:grid-cols-4 gap-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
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
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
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
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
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
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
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

          {/* Mobile View - Collapsible */}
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
                        <Users className="h-4 w-4 text-gray-500" />{" "}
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
                        <DollarSign className="h-4 w-4 text-gray-500" />{" "}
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
