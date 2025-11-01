"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { AuthenticatedHeader } from "@/components/auth/authenticated-header";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Plus, Trophy, Users, Building, Shield } from "lucide-react";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import Link from "next/link";
import { useRouter } from "next/navigation";

// Mock data types
interface League {
  id: string;
  name: string;
  description?: string;
  logoUrl?: string;
  website?: string;
  contactEmail?: string;
  contactPhone?: string;
  address?: string;
  region?: string;
  country?: string;
  isActive: boolean;
  createdAt: string;
  tournamentsCount: number;
}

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
export interface Tournament {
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
  commissionPercentage: number;
  startDate?: string; // ISO
  status: TournamentStatus;
  createdAt: string;
  currentParticipants: number;
  teams_count: number;
  admins: User[];
}

export default function SuperAdminPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("leagues");
  const [leagues, setLeagues] = useState<League[]>([]);
  const [tournaments, setTournaments] = useState<Tournament[]>([]);

  // Load mock data
  useEffect(() => {
    const fetchLeagues = async () => {
      const res = await fetch("http://localhost:4000/league", {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("auth_token")}`,
        },
      });
      const data: League[] = await res.json();
      setLeagues(data);
    };

    fetchLeagues();

    const fetchTorunaments = async () => {
      const res = await fetch("http://localhost:4000/tournament", {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("auth_token")}`,
        },
      });
      const data: Tournament[] = await res.json();
      setTournaments(data);
    };

    fetchTorunaments();
  }, []);

  const handleLeagueClick = (leagueId: string) => {
    router.push(`/superadmin/liga/${leagueId}`);
  };

  const handleTournamentClick = (tournamentId: string) => {
    router.push(`/superadmin/torneo/${tournamentId}`);
  };

  const totalParticipants = tournaments.reduce(
    (sum, t) => sum + t.currentParticipants,
    0
  );

  return (
    <div className="min-h-screen bg-gray-50">
      <AuthenticatedHeader />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Shield className="h-10 w-10 text-red-600" />
              <div>
                <h1 className="text-3xl font-bold text-gray-900">
                  Panel SuperAdmin
                </h1>
                <p className="text-gray-600">Gestión completa del sistema</p>
              </div>
            </div>
            <Badge
              variant="secondary"
              className="bg-red-100 text-red-800 text-sm px-3 py-1"
            >
              Administrador Principal
            </Badge>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Ligas</CardTitle>
              <Building className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{leagues.length}</div>
              <p className="text-xs text-muted-foreground">
                {leagues.filter((l) => l.isActive).length} activas
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Total Torneos
              </CardTitle>
              <Trophy className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{tournaments.length}</div>
              <p className="text-xs text-muted-foreground">
                {
                  tournaments.filter(
                    (t) => t.status === TournamentStatus.ACTIVE
                  ).length
                }{" "}
                activos
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Total Participantes
              </CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalParticipants}</div>
              <p className="text-xs text-muted-foreground">
                En todos los torneos
              </p>
            </CardContent>
          </Card>
        </div>

        <Tabs
          value={activeTab}
          onValueChange={setActiveTab}
          className="space-y-6"
        >
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="leagues">Ligas</TabsTrigger>
            <TabsTrigger value="tournaments">Torneos</TabsTrigger>
          </TabsList>

          <TabsContent value="leagues" className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold">Gestión de Ligas</h2>
              <Link href="/superadmin/liga/crear">
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  Nueva Liga
                </Button>
              </Link>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Ligas Registradas</CardTitle>
                <CardDescription>
                  Administra todas las ligas deportivas del sistema
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Liga</TableHead>
                      <TableHead>Región</TableHead>
                      <TableHead>Torneos</TableHead>
                      <TableHead>Estado</TableHead>
                      <TableHead>Creada</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {leagues.map((league) => (
                      <TableRow
                        key={league.id}
                        className="cursor-pointer hover:bg-gray-50"
                        onClick={() => handleLeagueClick(league.id)}
                      >
                        <TableCell>
                          <div className="flex items-center space-x-3">
                            <img
                              src={league.logoUrl || "/placeholder.svg"}
                              alt={league.name}
                              className="h-8 w-8 rounded-full"
                            />
                            <div>
                              <div className="font-medium">{league.name}</div>
                              <div className="text-sm text-gray-500">
                                {league.description}
                              </div>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          {league.region}, {league.country}
                        </TableCell>
                        <TableCell>{league.tournamentsCount}</TableCell>
                        <TableCell>
                          <Badge
                            variant={league.isActive ? "default" : "secondary"}
                          >
                            {league.isActive ? "Activa" : "Inactiva"}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {format(new Date(league.createdAt), "dd/MM/yyyy", {
                            locale: es,
                          })}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="tournaments" className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold">Vista de Torneos</h2>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Torneos Registrados</CardTitle>
                <CardDescription>
                  Vista general de todos los torneos del sistema
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Torneo</TableHead>
                      <TableHead>Liga</TableHead>
                      <TableHead>Deporte</TableHead>
                      <TableHead>Participantes</TableHead>
                      <TableHead>Estado</TableHead>
                      <TableHead>Fecha Inicio</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {tournaments.map((tournament) => (
                      <TableRow
                        key={tournament.id}
                        className="cursor-pointer hover:bg-gray-50"
                        onClick={() => handleTournamentClick(tournament.id)}
                      >
                        <TableCell>
                          <div>
                            <div className="font-medium">{tournament.name}</div>
                            <div className="text-sm text-gray-500">
                              ${tournament.predictionCost} por predicción
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>{tournament.league.name}</TableCell>
                        <TableCell>{tournament.sport.name}</TableCell>
                        <TableCell>{tournament.currentParticipants}</TableCell>
                        <TableCell>
                          <Badge
                            variant={
                              tournament.status === TournamentStatus.ACTIVE
                                ? "default"
                                : tournament.status ===
                                  TournamentStatus.UPCOMING
                                ? "secondary"
                                : tournament.status ===
                                  TournamentStatus.FINISHED
                                ? "outline"
                                : "destructive"
                            }
                          >
                            {tournament.status}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {tournament.startDate
                            ? format(
                                new Date(tournament.startDate),
                                "dd/MM/yyyy",
                                {
                                  locale: es,
                                }
                              )
                            : "N/A"}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
