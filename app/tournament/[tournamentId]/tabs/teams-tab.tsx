"use client";

import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardDescription,
} from "@/components/ui/card";
import { api } from "@/lib/api";

interface TeamStanding {
  position: number;
  teamName: string;
  teamLogoUrl: string;
  matchesPlayed: number;
  matchesWon: number;
  matchesDrawn: number;
  matchesLost: number;
  goalsFor: number;
  goalsAgainst: number;
  goalDifference: number;
  points: number;
}

export function TeamsTab({ tournamentId }: { tournamentId: string }) {
  const [teams, setTeams] = useState<TeamStanding[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const fetchTeams = async () => {
      setIsLoading(true);
      try {
        const res = await api.get<TeamStanding[]>(
          `/team/tournament/${tournamentId}/standings`,
        );
        setTeams(res);
      } catch (err) {
        console.error("Error fetching teams:", err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchTeams();
  }, [tournamentId]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8 text-gray-600">
        <Loader2 className="h-5 w-5 animate-spin mr-2" />
        Cargando equipos del torneo...
      </div>
    );
  }

  return (
    <>
      {isLoading ? (
        <div className="flex items-center justify-center py-8">
          <div className="flex items-center gap-2 text-gray-600">
            <Loader2 className="h-5 w-5 animate-spin" />
            Cargando equipos del torneo...
          </div>
        </div>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>Tabla de Posiciones</CardTitle>
            <CardDescription>Ordenado por puntos</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left p-2">Pos</th>
                    <th className="text-left p-2">Equipo</th>
                    <th className="text-center p-2">PJ</th>
                    <th className="text-center p-2">G</th>
                    <th className="text-center p-2">E</th>
                    <th className="text-center p-2">P</th>
                    <th className="text-center p-2">GF</th>
                    <th className="text-center p-2">GC</th>
                    <th className="text-center p-2">DG</th>
                    <th className="text-center p-2">Pts</th>
                  </tr>
                </thead>
                <tbody>
                  {teams.map((team) => (
                    <tr
                      key={team.position}
                      className="border-b hover:bg-gray-50"
                    >
                      <td className="p-2 font-medium">{team.position}</td>
                      <td className="p-2 align-top">
                        <div className="flex items-start gap-2 min-w-0 max-w-[160px] sm:max-w-none">
                          <img
                            src={team.teamLogoUrl || "/placeholder.svg"}
                            alt={team.teamName}
                            className="w-6 h-6 flex-shrink-0 mt-0.5"
                          />
                          <span className="font-medium text-sm text-gray-900 leading-tight whitespace-normal break-words">
                            {team.teamName}
                          </span>
                        </div>
                      </td>

                      <td className="text-center p-2">{team.matchesPlayed}</td>
                      <td className="text-center p-2">{team.matchesWon}</td>
                      <td className="text-center p-2">{team.matchesDrawn}</td>
                      <td className="text-center p-2">{team.matchesLost}</td>
                      <td className="text-center p-2">{team.goalsFor}</td>
                      <td className="text-center p-2">{team.goalsAgainst}</td>
                      <td className="text-center p-2">{team.goalDifference}</td>
                      <td className="text-center p-2 font-bold">
                        {team.points}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}
    </>
  );
}
