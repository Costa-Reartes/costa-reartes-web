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
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Plus, Trash2, CalendarIcon } from "lucide-react";
import { useState, useEffect } from "react";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";

type Match = {
  id: number;
  homeTeam: string;
  awayTeam: string;
  date: Date | null;
  time: string;
  hasResult?: boolean;
};

type Team = {
  id: string;
  name: string;
};

export default function CreateEditRoundPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const isEditing = searchParams.get("edit") === "true";
  const roundId = searchParams.get("roundId");
  const tournamentId = searchParams.get("tournamentId") || "torneo-1";

  const [matches, setMatches] = useState<Match[]>([
    {
      id: 1,
      homeTeam: "",
      awayTeam: "",
      date: null,
      time: "",
      hasResult: false,
    },
  ]);
  const [predictionStart, setPredictionStart] = useState<Date | null>(null);
  const [predictionEnd, setPredictionEnd] = useState<Date | null>(null);
  const [startDateOpen, setStartDateOpen] = useState(false);
  const [endDateOpen, setEndDateOpen] = useState(false);
  const [roundNumber, setRoundNumber] = useState("");
  const [roundName, setRoundName] = useState("");
  const [allTeams, setAllTeams] = useState<Team[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTeams = async () => {
      setLoading(true);
      // Simular API call
      await new Promise((resolve) => setTimeout(resolve, 1000));

      const teams = [
        { id: "river", name: "River Plate" },
        { id: "boca", name: "Boca Juniors" },
        { id: "racing", name: "Racing Club" },
        { id: "independiente", name: "Independiente" },
        { id: "san-lorenzo", name: "San Lorenzo" },
        { id: "huracan", name: "Huracán" },
        { id: "estudiantes", name: "Estudiantes" },
        { id: "gimnasia", name: "Gimnasia" },
      ];

      setAllTeams(teams);
      setLoading(false);
    };

    fetchTeams();
  }, [tournamentId]);

  useEffect(() => {
    if (isEditing && roundId) {
      // Simular carga de datos de la fecha a editar
      const existingRound = {
        id: Number.parseInt(roundId),
        number: "15",
        name: "Fecha 15",
        matches: [
          {
            id: 1,
            homeTeam: "river",
            awayTeam: "boca",
            date: new Date("2024-01-20"),
            time: "18:00",
            hasResult: false,
          },
          {
            id: 2,
            homeTeam: "racing",
            awayTeam: "independiente",
            date: new Date("2024-01-21"),
            time: "20:00",
            hasResult: true,
          },
          {
            id: 3,
            homeTeam: "san-lorenzo",
            awayTeam: "huracan",
            date: new Date("2024-01-22"),
            time: "18:00",
            hasResult: false,
          },
        ],
        predictionStart: new Date("2024-01-15T10:00:00"),
        predictionEnd: new Date("2024-01-20T17:00:00"),
      };

      setRoundNumber(existingRound.number);
      setRoundName(existingRound.name);
      setMatches(existingRound.matches);
      setPredictionStart(existingRound.predictionStart);
      setPredictionEnd(existingRound.predictionEnd);
    }
  }, [isEditing, roundId]);

  const getAvailableTeams = (currentMatchId: number | null): Team[] => {
    const usedTeams = matches
      .filter((match) => match.id !== currentMatchId)
      .flatMap((match) => [match.homeTeam, match.awayTeam])
      .filter((team) => team !== "");

    return allTeams.filter((team) => !usedTeams.includes(team.id));
  };

  const addMatch = () => {
    const newId = Math.max(...matches.map((m) => m.id)) + 1;
    setMatches([
      ...matches,
      {
        id: newId,
        homeTeam: "",
        awayTeam: "",
        date: null,
        time: "",
        hasResult: false,
      },
    ]);
  };

  const removeMatch = (matchId: number) => {
    setMatches(matches.filter((match) => match.id !== matchId));
  };

  const updateMatch = (matchId: number, field: keyof Match, value: any) => {
    setMatches(
      matches.map((match) =>
        match.id === matchId ? { ...match, [field]: value } : match
      )
    );
  };

  const canAddMatch = (): boolean => {
    const availableTeams = getAvailableTeams(null);
    return availableTeams.length >= 2;
  };

  const isMatchComplete = (match: Match): boolean => {
    return !!(match.homeTeam && match.awayTeam && match.date && match.time);
  };

  const canEnableAddButton = (): boolean => {
    return matches.every((match) => isMatchComplete(match));
  };

  const canSave = (): boolean => {
    const incompleteMatches = matches.filter(
      (match) => !isMatchComplete(match)
    );
    const availableTeams = getAvailableTeams(null);

    // Puede guardar si todos los partidos están completos O si queda solo 1 equipo disponible
    return incompleteMatches.length === 0 || availableTeams.length <= 1;
  };

  const calculateMaxEndDate = (): Date | null => {
    const completedMatches = matches.filter(
      (match) => match.date && match.time
    );
    if (completedMatches.length === 0) return null;

    const matchDates = completedMatches.map((match) => {
      const [hours, minutes] = match.time.split(":").map(Number);
      const matchDateTime = new Date(match.date!);
      matchDateTime.setHours(hours, minutes, 0, 0);
      return matchDateTime;
    });

    const earliestMatch = new Date(
      Math.min(...matchDates.map((d) => d.getTime()))
    );
    const maxEndDate = new Date(earliestMatch);
    maxEndDate.setHours(maxEndDate.getHours() - 1); // 1 hora antes

    return maxEndDate;
  };

  const handleSave = async () => {
    if (!canSave()) return;

    // Validaciones
    if (!predictionStart || !predictionEnd) {
      alert("Debes seleccionar las fechas de inicio y fin de predicciones");
      return;
    }

    if (predictionStart >= predictionEnd) {
      alert(
        "El inicio de predicciones debe ser anterior al fin de predicciones"
      );
      return;
    }

    const maxEndDate = calculateMaxEndDate();
    if (maxEndDate && predictionEnd > maxEndDate) {
      alert(
        `El cierre de predicciones debe ser como máximo ${format(
          maxEndDate,
          "PPP 'a las' HH:mm",
          { locale: es }
        )}`
      );
      return;
    }

    // Simular guardado
    console.log("Guardando fecha:", {
      roundNumber,
      roundName,
      matches: matches.filter((match) => isMatchComplete(match)),
      predictionStart,
      predictionEnd,
    });

    router.push("/admin");
  };

  if (loading) {
    return (
      <ProtectedRoute>
        <div className="min-h-screen bg-gray-50">
          <AuthenticatedHeader />
          <div className="max-w-4xl mx-auto px-4 py-8">
            <div className="text-center">Cargando equipos del torneo...</div>
          </div>
        </div>
      </ProtectedRoute>
    );
  }

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-gray-50">
        <AuthenticatedHeader />

        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="mb-8">
            <Link href="/admin">
              <Button
                variant="outline"
                size="sm"
                className="mb-4 bg-transparent"
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Volver al Panel
              </Button>
            </Link>

            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              {isEditing ? `Editar Fecha ${roundNumber}` : "Crear Nueva Fecha"}
            </h1>
            <p className="text-gray-600">
              {isEditing
                ? "Modifica los enfrentamientos de la fecha"
                : "Configura los enfrentamientos para la próxima fecha"}
            </p>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Información de la Fecha</CardTitle>
              <CardDescription>
                Configura los detalles básicos de la fecha
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="round-number">Número de Fecha</Label>
                  <Input
                    id="round-number"
                    type="number"
                    value={roundNumber}
                    onChange={(e) => setRoundNumber(e.target.value)}
                    placeholder="16"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="round-name">Nombre (opcional)</Label>
                  <Input
                    id="round-name"
                    value={roundName}
                    onChange={(e) => setRoundName(e.target.value)}
                    placeholder="Ej: Fecha 16"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Inicio de Predicciones</Label>
                  <Popover open={startDateOpen} onOpenChange={setStartDateOpen}>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className="w-full justify-start text-left font-normal bg-transparent"
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {predictionStart ? (
                          format(predictionStart, "PPP 'a las' HH:mm", {
                            locale: es,
                          })
                        ) : (
                          <span>Seleccionar fecha y hora</span>
                        )}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <div className="p-3 border-b">
                        <Calendar
                          mode="single"
                          selected={predictionStart || undefined}
                          onSelect={(date) => {
                            if (date) {
                              const newDate = predictionStart
                                ? new Date(predictionStart)
                                : new Date();
                              newDate.setFullYear(
                                date.getFullYear(),
                                date.getMonth(),
                                date.getDate()
                              );
                              setPredictionStart(newDate);
                            }
                          }}
                          disabled={(date) => date < new Date()}
                          initialFocus
                        />
                      </div>
                      <div className="p-3 space-y-2">
                        <Label>Hora</Label>
                        <Input
                          type="time"
                          value={
                            predictionStart
                              ? format(predictionStart, "HH:mm")
                              : ""
                          }
                          onChange={(e) => {
                            if (predictionStart && e.target.value) {
                              const [hours, minutes] = e.target.value
                                .split(":")
                                .map(Number);
                              const newDate = new Date(predictionStart);
                              newDate.setHours(hours, minutes);
                              setPredictionStart(newDate);
                            }
                          }}
                        />
                        <Button
                          size="sm"
                          className="w-full"
                          onClick={() => setStartDateOpen(false)}
                        >
                          Confirmar
                        </Button>
                      </div>
                    </PopoverContent>
                  </Popover>
                </div>

                <div className="space-y-2">
                  <Label>Fin de Predicciones</Label>
                  <Popover open={endDateOpen} onOpenChange={setEndDateOpen}>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className="w-full justify-start text-left font-normal bg-transparent"
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {predictionEnd ? (
                          format(predictionEnd, "PPP 'a las' HH:mm", {
                            locale: es,
                          })
                        ) : (
                          <span>Seleccionar fecha y hora</span>
                        )}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <div className="p-3 border-b">
                        <Calendar
                          mode="single"
                          selected={predictionEnd || undefined}
                          onSelect={(date) => {
                            if (date) {
                              const maxEndDate = calculateMaxEndDate();
                              if (maxEndDate && date > maxEndDate) {
                                alert(
                                  `La fecha de cierre no puede ser posterior al ${format(
                                    maxEndDate,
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
                              setPredictionEnd(newDate);
                            }
                          }}
                          disabled={(date) => {
                            const maxEndDate = calculateMaxEndDate();
                            return (
                              date < new Date() ||
                              (maxEndDate ? date > maxEndDate : false)
                            );
                          }}
                          initialFocus
                        />
                      </div>
                      <div className="p-3 space-y-2">
                        <Label>Hora</Label>
                        <Input
                          type="time"
                          value={
                            predictionEnd ? format(predictionEnd, "HH:mm") : ""
                          }
                          onChange={(e) => {
                            if (predictionEnd && e.target.value) {
                              const [hours, minutes] = e.target.value
                                .split(":")
                                .map(Number);
                              const newDate = new Date(predictionEnd);
                              newDate.setHours(hours, minutes);

                              const maxEndDate = calculateMaxEndDate();
                              if (maxEndDate && newDate > maxEndDate) {
                                alert(
                                  `El cierre debe ser como máximo a las ${format(
                                    maxEndDate,
                                    "HH:mm"
                                  )}`
                                );
                                return;
                              }

                              setPredictionEnd(newDate);
                            }
                          }}
                        />
                        <Button
                          size="sm"
                          className="w-full"
                          onClick={() => setEndDateOpen(false)}
                        >
                          Confirmar
                        </Button>
                      </div>
                    </PopoverContent>
                  </Popover>
                  {calculateMaxEndDate() && (
                    <p className="text-xs text-gray-600">
                      Máximo:{" "}
                      {format(calculateMaxEndDate()!, "PPP 'a las' HH:mm", {
                        locale: es,
                      })}
                    </p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="mt-6">
            <CardHeader>
              <CardTitle>Enfrentamientos</CardTitle>
              <CardDescription>
                Configura los partidos de la fecha
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {matches.map((match, index) => (
                <div
                  key={match.id}
                  className="grid grid-cols-12 gap-2 items-center p-4 border rounded-lg"
                >
                  <div className="col-span-3">
                    <Select
                      value={match.homeTeam}
                      onValueChange={(value) =>
                        updateMatch(match.id, "homeTeam", value)
                      }
                      disabled={isEditing && match.hasResult}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Equipo Local" />
                      </SelectTrigger>
                      <SelectContent>
                        {Array.from(
                          new Map(
                            getAvailableTeams(match.id)
                              .concat(
                                match.homeTeam &&
                                  allTeams.find((t) => t.id === match.homeTeam)
                                  ? [
                                      allTeams.find(
                                        (t) => t.id === match.homeTeam
                                      )!,
                                    ]
                                  : []
                              )
                              .map((team) => [team.id, team]) // key = id, value = team
                          ).values()
                        ).map((team) => (
                          <SelectItem key={team.id} value={team.id}>
                            {team.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="col-span-1 text-center text-sm font-medium">
                    vs
                  </div>

                  <div className="col-span-3">
                    <Select
                      value={match.awayTeam}
                      onValueChange={(value) =>
                        updateMatch(match.id, "awayTeam", value)
                      }
                      disabled={isEditing && match.hasResult}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Equipo Visitante" />
                      </SelectTrigger>
                      <SelectContent>
                        {Array.from(
                          new Map(
                            getAvailableTeams(match.id)
                              .filter((team) => team.id !== match.homeTeam) // 👈 evita elegir el mismo que el local
                              .concat(
                                match.awayTeam &&
                                  allTeams.find((t) => t.id === match.awayTeam)
                                  ? [
                                      allTeams.find(
                                        (t) => t.id === match.awayTeam
                                      )!,
                                    ]
                                  : []
                              )
                              .map((team) => [team.id, team])
                          ).values()
                        ).map((team) => (
                          <SelectItem key={team.id} value={team.id}>
                            {team.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="col-span-3">
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          className="w-full justify-start text-left font-normal bg-transparent"
                          disabled={isEditing && match.hasResult}
                        >
                          <CalendarIcon className="mr-2 h-4 w-4" />
                          {match.date ? (
                            format(match.date, "dd/MM/yyyy", { locale: es })
                          ) : (
                            <span>Fecha</span>
                          )}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <div className="p-3 border-b">
                          <Calendar
                            mode="single"
                            selected={match.date || undefined}
                            onSelect={(date) => {
                              if (date) {
                                const newDate = match.date
                                  ? new Date(match.date)
                                  : new Date();
                                newDate.setFullYear(
                                  date.getFullYear(),
                                  date.getMonth(),
                                  date.getDate()
                                );
                                updateMatch(match.id, "date", newDate);
                              }
                            }}
                            disabled={(date) => date < new Date()}
                            initialFocus
                          />
                        </div>
                        <div className="p-3 space-y-2">
                          <Label>Hora</Label>
                          <Input
                            type="time"
                            value={match.time}
                            onChange={(e) =>
                              updateMatch(match.id, "time", e.target.value)
                            }
                          />
                        </div>
                      </PopoverContent>
                    </Popover>
                  </div>

                  <div className="col-span-2 flex justify-end">
                    {matches.length > 1 && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => removeMatch(match.id)}
                        disabled={isEditing && match.hasResult}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    )}

                    {isEditing && match.hasResult && (
                      <Badge variant="secondary" className="ml-2">
                        Con resultado
                      </Badge>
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

                {!canAddMatch() && (
                  <p className="text-xs text-red-600">
                    No hay suficientes equipos disponibles para agregar más
                    partidos
                  </p>
                )}

                {!canEnableAddButton() && canAddMatch() && (
                  <p className="text-xs text-amber-600">
                    Completa todos los partidos anteriores para agregar uno
                    nuevo
                  </p>
                )}
              </div>
            </CardContent>
          </Card>

          <div className="flex gap-4 mt-8">
            <Button
              className="flex-1"
              onClick={handleSave}
              disabled={!canSave()}
            >
              {isEditing ? "Guardar Cambios" : "Crear Fecha"}
            </Button>
            <Button variant="outline" onClick={() => router.push("/admin")}>
              Cancelar
            </Button>
          </div>

          {!canSave() && (
            <p className="text-sm text-amber-600 mt-2">
              Completa todos los partidos o deja solo un equipo sin seleccionar
              para poder guardar
            </p>
          )}
        </div>
      </div>
    </ProtectedRoute>
  );
}
