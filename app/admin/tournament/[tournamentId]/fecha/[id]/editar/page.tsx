"use client";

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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { ArrowLeft, Plus, Trash2, CalendarIcon } from "lucide-react";
import { useState, useEffect } from "react";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import Link from "next/link";
import { useRouter, useParams } from "next/navigation";

type Match = {
  id: string;
  homeTeam: string;
  awayTeam: string;
  date: Date | null;
  time: string;
  homeScore?: number | null;
  awayScore?: number | null;
};

type Team = {
  id: string;
  name: string;
  logoUrl: string;
};

const isLocked = (match: Match): boolean =>
  (match.homeScore !== null && match.homeScore !== undefined) ||
  (match.awayScore !== null && match.awayScore !== undefined);

export default function EditRoundPage() {
  const router = useRouter();
  const { id: roundId } = useParams();

  const [matches, setMatches] = useState<Match[]>([]);
  const [predictionStart, setPredictionStart] = useState<Date | null>(null);
  const [predictionEnd, setPredictionEnd] = useState<Date | null>(null);
  const [startDateOpen, setStartDateOpen] = useState(false);
  const [endDateOpen, setEndDateOpen] = useState(false);
  const [roundNumber, setRoundNumber] = useState("");
  const [roundName, setRoundName] = useState("");
  const [tournamentId, setTournamentId] = useState<string>("");
  const [allTeams, setAllTeams] = useState<Team[]>([]);
  const [loading, setLoading] = useState(true);

  // === Cargar datos iniciales ===
  useEffect(() => {
    const fetchData = async () => {
      try {
        const roundRes = await fetch(`http://localhost:4000/round/${roundId}`, {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("auth_token")}`,
          },
        });
        const round = await roundRes.json();

        setTournamentId(round.tournamentId);
        setRoundNumber(round.roundNumber.toString());
        setRoundName(round.name);
        setPredictionStart(
          round.predictionStartAt ? new Date(round.predictionStartAt) : null
        );
        setPredictionEnd(new Date(round.predictionCloseAt));

        // ✅ matches ya vienen completos desde el backend
        const mappedMatches = round.matches.map((m: any) => ({
          id: m.id,
          homeTeam: m.homeTeam.id,
          awayTeam: m.awayTeam.id,
          date: new Date(m.matchDate),
          time: new Date(m.matchDate).toISOString().slice(11, 16),
          homeScore: m.homeScore,
          awayScore: m.awayScore,
        }));

        setMatches(mappedMatches);

        // ✅ Traer equipos activos del torneo
        const teamsResponse = await fetch(
          `http://localhost:4000/team/tournament/${round.tournamentId}`,
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("auth_token")}`,
            },
          }
        );
        const teams = await teamsResponse.json();
        setAllTeams(teams);
      } catch (error) {
        console.error("Error cargando datos de la ronda:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [roundId]);

  // === Funciones de la UI ===
  const getAvailableTeams = (currentMatchId: string | null): Team[] => {
    const usedTeams = matches
      .filter((m) => m.id !== currentMatchId)
      .flatMap((m) => [m.homeTeam, m.awayTeam])
      .filter(Boolean);

    return allTeams.filter((t) => !usedTeams.includes(t.id));
  };

  const addMatch = () => {
    const newId = crypto.randomUUID();
    setMatches([
      ...matches,
      { id: newId, homeTeam: "", awayTeam: "", date: null, time: "" },
    ]);
  };

  const removeMatch = (id: string) => {
    setMatches(matches.filter((m) => m.id !== id));
  };

  const updateMatch = (id: string, field: keyof Match, value: any) => {
    setMatches(
      matches.map((m) => (m.id === id ? { ...m, [field]: value } : m))
    );
  };

  const isMatchComplete = (match: Match): boolean =>
    !!(match.homeTeam && match.awayTeam && match.date && match.time);

  const canAddMatch = (): boolean => getAvailableTeams(null).length >= 2;
  const canEnableAddButton = (): boolean => matches.every(isMatchComplete);
  const canSave = (): boolean => matches.every(isMatchComplete);

  const calculateMaxEndDate = (): Date | null => {
    const completed = matches.filter((m) => m.date && m.time);
    if (completed.length === 0) return null;
    const matchDates = completed.map((m) => {
      const [h, min] = m.time.split(":").map(Number);
      const d = new Date(m.date!);
      d.setHours(h, min, 0, 0);
      return d;
    });
    const earliest = new Date(Math.min(...matchDates.map((d) => d.getTime())));
    earliest.setHours(earliest.getHours() - 1);
    return earliest;
  };

  const getDropdownTeams = (match: Match, side: "home" | "away"): Team[] => {
    const usedTeams = matches
      .filter((m) => m.id !== match.id)
      .flatMap((m) => [m.homeTeam, m.awayTeam]);

    const opponentId = side === "home" ? match.awayTeam : match.homeTeam;

    return allTeams
      .filter((t) => t.id !== opponentId && !usedTeams.includes(t.id))
      .sort((a, b) => a.name.localeCompare(b.name));
  };

  // === Guardar edición ===
  const handleSave = async () => {
    if (!canSave())
      return alert("Completa todos los partidos antes de guardar");
    if (!predictionEnd)
      return alert("Selecciona la fecha de cierre de predicciones");

    const matchesPayload = matches.map((m) => {
      const [hours, minutes] = m.time.split(":").map(Number);
      const scheduledAt = new Date(m.date!);
      scheduledAt.setHours(hours, minutes, 0, 0);
      return {
        homeTeamId: m.homeTeam,
        awayTeamId: m.awayTeam,
        scheduledAt,
        venue: "Por definir",
      };
    });

    const payload = {
      tournamentId,
      roundNumber: Number(roundNumber),
      name: roundName || `Fecha ${roundNumber}`,
      predictionStartAt: predictionStart,
      predictionCloseAt: predictionEnd,
      isPlayoff: false,
      matches: matchesPayload,
    };

    try {
      const response = await fetch(`http://localhost:4000/round/${roundId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("auth_token")}`,
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error("Error al actualizar la fecha:", errorText);
        return alert(`Error al actualizar: ${response.statusText}`);
      }

      router.push(`/admin/tournament/${tournamentId}`);
    } catch (error) {
      console.error("Error de red:", error);
      alert("Ocurrió un error al intentar guardar los cambios.");
    }
  };

  // === Render ===
  if (loading) {
    return (
      <ProtectedRoute>
        <div className="min-h-screen bg-gray-50">
          <AuthenticatedHeader />
          <div className="max-w-4xl mx-auto px-4 py-8 text-center">
            Cargando datos de la fecha...
          </div>
        </div>
      </ProtectedRoute>
    );
  }

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-gray-50">
        <AuthenticatedHeader />

        <div className="max-w-4xl mx-auto px-4 py-8">
          <Link href={`/admin/tournament/${tournamentId}`}>
            <Button variant="outline" size="sm" className="mb-4 bg-transparent">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Volver al Panel
            </Button>
          </Link>

          <h1 className="text-3xl font-bold mb-2">Editar Fecha</h1>
          <p className="text-gray-600 mb-6">
            Modificá los datos y partidos de la fecha seleccionada
          </p>

          {/* Info de la fecha */}
          <Card>
            <CardHeader>
              <CardTitle>Información de la Fecha</CardTitle>
              <CardDescription>Completa los datos básicos</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="round-number">Número de Fecha</Label>
                  <Input
                    id="round-number"
                    type="number"
                    value={roundNumber}
                    onChange={(e) => setRoundNumber(e.target.value)}
                    placeholder="16"
                  />
                </div>
                <div>
                  <Label htmlFor="round-name">Nombre (opcional)</Label>
                  <Input
                    id="round-name"
                    value={roundName}
                    onChange={(e) => setRoundName(e.target.value)}
                    placeholder="Ej: Fecha 16"
                  />
                </div>
              </div>

              {/* Fechas de predicción */}
              <div className="grid grid-cols-2 gap-4">
                {/* Inicio */}
                <div>
                  <Label>Inicio de Predicciones</Label>
                  <Popover open={startDateOpen} onOpenChange={setStartDateOpen}>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className="w-full justify-start bg-transparent"
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        <span className="truncate overflow-hidden text-ellipsis whitespace-nowrap">
                          {predictionStart
                            ? format(predictionStart, "PPP 'a las' HH:mm", {
                                locale: es,
                              })
                            : "Seleccionar fecha y hora"}
                        </span>
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <div className="p-3 border-b">
                        <Calendar
                          mode="single"
                          selected={predictionStart || undefined}
                          onSelect={(date) => {
                            if (!date) return;
                            const newDate = predictionStart
                              ? new Date(predictionStart)
                              : new Date();
                            newDate.setFullYear(
                              date.getFullYear(),
                              date.getMonth(),
                              date.getDate()
                            );
                            newDate.setHours(12, 0, 0, 0);
                            setPredictionStart(newDate);
                          }}
                          disabled={(date) => date < new Date()}
                        />
                      </div>
                      <div className="p-3">
                        <Label>Hora</Label>
                        <Input
                          type="time"
                          value={
                            predictionStart
                              ? format(predictionStart, "HH:mm")
                              : ""
                          }
                          onChange={(e) => {
                            if (!predictionStart) return;
                            const [h, m] = e.target.value
                              .split(":")
                              .map(Number);
                            const newDate = new Date(predictionStart);
                            newDate.setHours(h, m);
                            setPredictionStart(newDate);
                          }}
                        />
                        <Button
                          size="sm"
                          className="w-full mt-2"
                          onClick={() => setStartDateOpen(false)}
                        >
                          Confirmar
                        </Button>
                      </div>
                    </PopoverContent>
                  </Popover>
                </div>

                {/* Fin */}
                <div>
                  <Label>Fin de Predicciones</Label>
                  <Popover open={endDateOpen} onOpenChange={setEndDateOpen}>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className="w-full justify-start bg-transparent"
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        <span className="truncate overflow-hidden text-ellipsis whitespace-nowrap">
                          {predictionEnd
                            ? format(predictionEnd, "PPP 'a las' HH:mm", {
                                locale: es,
                              })
                            : "Seleccionar fecha y hora"}
                        </span>
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <div className="p-3 border-b">
                        <Calendar
                          mode="single"
                          selected={predictionEnd || undefined}
                          onSelect={(date) => {
                            if (!date) return;
                            const maxEnd = calculateMaxEndDate();
                            if (maxEnd && date > maxEnd) {
                              alert(
                                `El cierre no puede ser posterior al ${format(
                                  maxEnd,
                                  "PPP",
                                  { locale: es }
                                )}`
                              );
                              return;
                            }
                            const newDate = predictionEnd
                              ? new Date(predictionEnd)
                              : new Date();
                            newDate.setFullYear(
                              date.getFullYear(),
                              date.getMonth(),
                              date.getDate()
                            );
                            newDate.setHours(12, 0, 0, 0);
                            setPredictionEnd(newDate);
                          }}
                          disabled={(date) => {
                            const minDate = predictionStart ?? new Date();
                            const maxDate = calculateMaxEndDate?.();

                            return (
                              date < minDate ||
                              (maxDate ? date > maxDate : false)
                            );
                          }}
                        />
                      </div>
                      <div className="p-3">
                        <Label>Hora</Label>
                        <Input
                          type="time"
                          value={
                            predictionEnd
                              ? predictionEnd.toISOString().slice(11, 16)
                              : "12:00"
                          }
                          onChange={(e) => {
                            if (!predictionEnd) return;
                            const [h, m] = e.target.value
                              .split(":")
                              .map(Number);
                            const newDate = new Date(predictionEnd);
                            newDate.setHours(h, m);
                            setPredictionEnd(newDate);
                          }}
                        />
                        <Button
                          size="sm"
                          className="w-full mt-2"
                          onClick={() => setEndDateOpen(false)}
                        >
                          Confirmar
                        </Button>
                      </div>
                    </PopoverContent>
                  </Popover>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Enfrentamientos */}
          <Card className="mt-6">
            <CardHeader>
              <CardTitle>Enfrentamientos</CardTitle>
              <CardDescription>
                Configura los partidos de la fecha
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {matches.map((match) => (
                <div
                  key={match.id}
                  className="flex flex-wrap items-center justify-between gap-3 p-4 border rounded-lg"
                  title={
                    isLocked(match)
                      ? "Este partido ya tiene resultados cargados y no puede editarse."
                      : undefined
                  }
                >
                  {/* Equipo local */}
                  <div className="flex-1 min-w-[120px] max-w-[180px]">
                    <Select
                      value={match.homeTeam}
                      onValueChange={(v) =>
                        updateMatch(match.id, "homeTeam", v)
                      }
                      disabled={isLocked(match)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Equipo Local" />
                      </SelectTrigger>
                      <SelectContent>
                        {getDropdownTeams(match, "home").map((t) => (
                          <SelectItem key={t.id} value={t.id}>
                            {t.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* VS */}
                  <div className="text-center text-sm font-medium">vs</div>

                  {/* Equipo visitante */}
                  <div className="flex-1 min-w-[120px] max-w-[180px]">
                    <Select
                      value={match.awayTeam}
                      onValueChange={(v) =>
                        updateMatch(match.id, "awayTeam", v)
                      }
                      disabled={isLocked(match)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Equipo Visitante" />
                      </SelectTrigger>
                      <SelectContent>
                        {getDropdownTeams(match, "away").map((t) => (
                          <SelectItem key={t.id} value={t.id}>
                            {t.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Fecha y hora (más ancha) */}
                  <div className="flex-[2] min-w-[250px]">
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          className="w-full justify-start bg-transparent"
                          disabled={isLocked(match)}
                        >
                          <CalendarIcon className="mr-2 h-4 w-4" />
                          <span className="truncate overflow-hidden text-ellipsis whitespace-nowrap">
                            {match.date
                              ? format(match.date, "PPP 'a las' HH:mm", {
                                  locale: es,
                                })
                              : "Seleccionar fecha y hora"}
                          </span>
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <div className="p-3 border-b">
                          <Calendar
                            mode="single"
                            selected={match.date || undefined}
                            onSelect={(date) => {
                              if (date) {
                                const newDate = new Date(date);
                                updateMatch(match.id, "date", newDate);
                              }
                            }}
                            disabled={(date) =>
                              predictionEnd
                                ? date < predictionEnd
                                : date < new Date()
                            }
                          />
                        </div>
                        <div className="p-3">
                          <Label>Hora</Label>
                          <Input
                            type="time"
                            value={match.time || ""}
                            onChange={(e) =>
                              updateMatch(match.id, "time", e.target.value)
                            }
                          />
                        </div>
                      </PopoverContent>
                    </Popover>
                  </div>

                  {/* Botón eliminar */}
                  <div className="flex justify-end">
                    {matches.length > 1 && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => removeMatch(match.id)}
                        disabled={isLocked(match)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                </div>
              ))}

              <div className="space-y-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={addMatch}
                  disabled={!canEnableAddButton() || !canAddMatch()}
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Agregar Partido
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Botones */}
          <div className="flex gap-4 mt-8">
            <Button
              className="flex-1"
              onClick={handleSave}
              disabled={!canSave()}
            >
              Guardar Cambios
            </Button>
            <Button variant="outline" onClick={() => router.push(`/admin/tournament/${tournamentId}`)}>
              Cancelar
            </Button>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
}
