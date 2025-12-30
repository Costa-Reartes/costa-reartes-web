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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, X, Search, Loader2, Trophy } from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { api } from "@/lib/api";

interface UpdateTournamentDto {
  sportId: string;
  name: string;
  description: string;
  predictionCost: number;
  commissionPercentage: number;
  adminIds: string[];
}

interface Sport {
  id: string;
  name: string;
}

interface User {
  id: string;
  name: string;
  email: string;
  avatarUrl?: string;
}

enum TournamentStatus {
  UPCOMING = "UPCOMING",
  ACTIVE = "ACTIVE",
  FINISHED = "FINISHED",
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
  startDate?: string;
  status: TournamentStatus;
  createdAt: string;
  currentParticipants: number;
  teams_count: number;
  admins: User[];
}

export default function EditTournamentPage() {
  const params = useParams();
  const tournamentId = params.tournamentId as string;
  const router = useRouter();

  const [isLoading, setIsLoading] = useState(true);
  const [sports, setSports] = useState<Sport[]>([]);
  const [searchUser, setSearchUser] = useState("");
  const [searchResult, setSearchResult] = useState<User[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  const [formData, setFormData] = useState<UpdateTournamentDto>({
    sportId: "",
    name: "",
    description: "",
    predictionCost: 0,
    commissionPercentage: 0,
    adminIds: [],
  });

  const [selectedAdmins, setSelectedAdmins] = useState<User[]>([]);

  useEffect(() => {
    const fetchTournament = async () => {
      setIsLoading(true);

      const data = await api.get<Tournament>(`/tournament/${tournamentId}`);

      setFormData({
        sportId: data.sport.id,
        name: data.name,
        description: data.description || "",
        predictionCost: data.predictionCost,
        commissionPercentage: data.commissionPercentage,
        adminIds: data.admins.map(({ id }) => id),
      });
      setSelectedAdmins(data.admins);
      setIsLoading(false);
    };

    fetchTournament();
  }, [tournamentId]);

  useEffect(() => {
    const fetchSports = async () => {
      const sportList = await api.get<Sport[]>("/sport");

      setSports(sportList);
    };

    fetchSports();
  }, []);

  const handleSearchUser = async () => {
    if (!searchUser.trim()) {
      setSearchResult([]);
      return;
    }

    setIsSearching(true);
    const users = await api.get<User[]>(`/user/search?filter=${searchUser}`);

    setSearchResult(users);
    setIsSearching(false);
  };

  // 🕐 Debounce: esperar 500 ms después del último cambio
  useEffect(() => {
    if (!searchUser.trim()) {
      setSearchResult([]);
      return;
    }

    const timeout = setTimeout(() => {
      handleSearchUser();
    }, 500);

    return () => clearTimeout(timeout);
  }, [searchUser]);

  // 👤 Agregar o quitar admins
  const handleSelectAdmin = (user: User) => {
    if (!selectedAdmins.find((admin) => admin.id === user.id)) {
      setSelectedAdmins([...selectedAdmins, user]);
      setFormData({
        ...formData,
        adminIds: [...formData.adminIds, user.id],
      });
    }
    setSearchUser("");
    setSearchResult([]);
  };

  const handleRemoveAdmin = (userId: string) => {
    setSelectedAdmins(selectedAdmins.filter((a) => a.id !== userId));
    setFormData({
      ...formData,
      adminIds: formData.adminIds.filter((id) => id !== userId),
    });
  };

  // 💾 Guardar cambios
  const handleSaveLeague = async () => {
    setIsLoading(true);

    await api.patch(`/tournament/${tournamentId}`, formData);

    setIsLoading(false);
    router.push(`/superadmin/torneo/${tournamentId}`);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="flex items-center space-x-2">
          <Loader2 className="h-6 w-6 animate-spin" />
          <span>Cargando datos del torneo...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <AuthenticatedHeader />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6">
          <Link href={`/superadmin/torneo/${tournamentId}`}>
            <Button variant="ghost" size="sm" className="mb-4">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Volver al Torneo
            </Button>
          </Link>
          <div className="flex items-center space-x-3">
            <Trophy className="h-10 w-10 text-blue-600" />
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                Editar Torneo
              </h1>
              <p className="text-gray-600">Modifica los datos del torneo</p>
            </div>
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Información del Torneo</CardTitle>
            <CardDescription>Actualiza los detalles del torneo</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {/* 🏷️ Info básica */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Nombre del Torneo *</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) =>
                      setFormData({ ...formData, name: e.target.value })
                    }
                    placeholder="Ej: Fútbol Masculino Primera División"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="sport">Deporte *</Label>
                  <Select
                    value={formData.sportId}
                    onValueChange={(value) =>
                      setFormData({ ...formData, sportId: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Seleccionar deporte" />
                    </SelectTrigger>
                    <SelectContent>
                      {sports.map((sport) => (
                        <SelectItem key={sport.id} value={sport.id}>
                          {sport.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Descripción</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  placeholder="Descripción del torneo"
                  rows={3}
                />
              </div>

              {/* 💰 Info financiera */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="predictionCost">Costo por Predicción *</Label>
                  <Input
                    id="predictionCost"
                    type="number"
                    min="0"
                    step="1"
                    value={formData.predictionCost || ""}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        predictionCost: Number.parseFloat(e.target.value),
                      })
                    }
                    placeholder="100"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="commission">Porcentaje de Comisión *</Label>
                  <Input
                    id="commission"
                    type="number"
                    min="0"
                    max="100"
                    step="5"
                    value={formData.commissionPercentage}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        commissionPercentage: Number.parseFloat(e.target.value),
                      })
                    }
                    placeholder="10"
                    required
                  />
                </div>
              </div>

              {/* 👥 Admins */}
              <div className="space-y-2">
                <Label>Administradores del Torneo</Label>
                <div className="flex space-x-2">
                  <div className="flex-1 relative">
                    <Input
                      value={searchUser}
                      onChange={(e) => setSearchUser(e.target.value)}
                      placeholder="Buscar por email o nombre"
                    />

                    {searchResult.length > 0 && (
                      <div className="absolute z-20 w-full mt-1 bg-white border border-gray-200 rounded-md shadow-lg max-h-60 overflow-auto">
                        {searchResult.map((user) => (
                          <div
                            key={user.id}
                            className="p-3 hover:bg-gray-50 cursor-pointer flex items-center space-x-3 transition-colors"
                            onClick={() => handleSelectAdmin(user)}
                          >
                            <img
                              src={user.avatarUrl || "/placeholder.svg"}
                              alt={`Avatar de ${user.name}`}
                              className="h-8 w-8 rounded-full object-cover"
                            />
                            <div>
                              <div className="font-medium leading-tight">
                                {user.name}
                              </div>
                              <div className="text-sm text-gray-500">
                                {user.email}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <Button
                    type="button"
                    onClick={handleSearchUser}
                    disabled={isSearching}
                  >
                    {isSearching ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Search className="h-4 w-4" />
                    )}
                  </Button>
                </div>

                {/* Selected Admins */}
                {selectedAdmins.length > 0 && (
                  <div className="mt-4 space-y-2">
                    <Label>Administradores seleccionados:</Label>
                    <div className="flex flex-wrap gap-2">
                      {selectedAdmins.map((admin) => (
                        <Badge
                          key={admin.id}
                          variant="secondary"
                          className="flex items-center space-x-2 px-3 py-1"
                        >
                          <img
                            src={admin.avatarUrl || "/placeholder.svg"}
                            alt={`Avatar de ${admin.name}`}
                            className="h-5 w-5 rounded-full object-cover"
                          />
                          <span>{admin.email}</span>
                          <button
                            type="button"
                            onClick={() => handleRemoveAdmin(admin.id)}
                            className="ml-2 hover:text-red-600 transition-colors"
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* ✅ Submit */}
              <div className="flex justify-end space-x-4 pt-4">
                <Link href={`/superadmin/torneo/${tournamentId}`}>
                  <Button type="button" variant="outline">
                    Cancelar
                  </Button>
                </Link>
                <Button onClick={handleSaveLeague} disabled={!formData.name}>
                  Guardar Cambios
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
