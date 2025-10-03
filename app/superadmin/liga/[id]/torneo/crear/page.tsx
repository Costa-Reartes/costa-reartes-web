"use client";

import type React from "react";

import { useState, useEffect } from "react";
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
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, X, Search } from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";

interface CreateTournamentDto {
  leagueId: string;
  sportId: string;
  name: string;
  description?: string;
  predictionCost: number | string;
  commissionPercentage: number | string;
  startDate: string;
  endDate?: string;
  adminIds?: string[];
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

export default function CreateTournamentPage() {
  const params = useParams();
  const leagueId = params.id as string;
  const router = useRouter();

  const [sports, setSports] = useState<Sport[]>([]);
  const [searchEmail, setSearchEmail] = useState("");
  const [searchResult, setSearchResult] = useState<User>();
  const [searchError, setSearchError] = useState<string | null>();
  const [isSearching, setIsSearching] = useState(false);

  const [formData, setFormData] = useState<CreateTournamentDto>({
    leagueId: leagueId,
    sportId: "",
    name: "",
    description: "",
    predictionCost: "",
    commissionPercentage: "",
    startDate: "",
    endDate: undefined,
    adminIds: undefined,
  });

  const [selectedAdmins, setSelectedAdmins] = useState<User[]>([]);

  useEffect(() => {
    const fetchSports = async () => {
      const res = await fetch("http://localhost:4000/sport", {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("auth_token")}`,
        },
      });
      const data: Sport[] = await res.json();
      setSports(data);
    };

    fetchSports();
  }, []);

  const handleSearchUser = async () => {
    if (!searchEmail.trim()) return;

    setIsSearching(true);
    setSearchError(null);
    setSearchResult(undefined);

    try {
      const res = await fetch(
        `http://localhost:4000/user/email/${searchEmail}`,
        {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("auth_token")}`,
          },
        }
      );

      if (res.status === 404) {
        setSearchError("Usuario no encontrado");
        setSearchResult(undefined);
      } else if (!res.ok) {
        setSearchError("Error al buscar usuario");
        setSearchResult(undefined);
      } else {
        const data: User = await res.json();
        setSearchResult(data);
      }
    } catch (error) {
      console.error(error);
      setSearchError("Error al buscar usuario");
    } finally {
      setIsSearching(false);
      setTimeout(() => {
        setSearchError(null);
      }, 1000);
    }
  };

  const handleSelectAdmin = (user: User) => {
    if (!selectedAdmins.find((admin) => admin.id === user.id)) {
      setSelectedAdmins([...selectedAdmins, user]);
      setFormData({
        ...formData,
        adminIds: formData.adminIds
          ? [...formData.adminIds, user.id]
          : [user.id],
      });
    }
    setSearchEmail("");
    setSearchResult(undefined);
  };

  const handleRemoveAdmin = (userId: string) => {
    setSelectedAdmins(selectedAdmins.filter((admin) => admin.id !== userId));
    setFormData({
      ...formData,
      adminIds: formData.adminIds?.filter((id) => id !== userId),
    });
  };

  const [isLoading, setIsLoading] = useState(false);

  const handleSaveTournament = async () => {
    setIsLoading(true);

    await fetch("http://localhost:4000/tournament", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${localStorage.getItem("auth_token")}`,
      },
      body: JSON.stringify(formData),
    });

    setIsLoading(false);
    router.push(`/superadmin/liga/${leagueId}`);
  };

  const isFormValid: boolean =
    !!formData.name &&
    !!formData.sportId &&
    Number(formData.predictionCost) > 0 &&
    Number(formData.commissionPercentage) >= 0 &&
    !!formData.startDate;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4">
              <Link href={`/superadmin/liga/${leagueId}`}>
                <Button variant="ghost" size="sm">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Volver a Liga
                </Button>
              </Link>
              <span className="text-2xl font-bold text-gray-900">
                Crear Nuevo Torneo
              </span>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Card>
          <CardHeader>
            <CardTitle>Información del Torneo</CardTitle>
            <CardDescription>
              Completa los datos para crear un nuevo torneo
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {/* Basic Info */}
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
                    <SelectTrigger aria-labelledby="sport">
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

              {/* Financial Info */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="predictionCost">Costo por Predicción *</Label>
                  <Input
                    id="predictionCost"
                    type="number"
                    min="0"
                    step="1"
                    value={formData.predictionCost}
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

              {/* Dates */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="startDate">Fecha de Inicio *</Label>
                  <Input
                    id="startDate"
                    type="date"
                    value={formData.startDate}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        startDate: e.target.value,
                      })
                    }
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="endDate">Fecha de Fin</Label>
                  <Input
                    id="endDate"
                    type="date"
                    value={formData.endDate}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        endDate: e.target.value,
                      })
                    }
                    min={formData.startDate}
                  />
                </div>
              </div>

              {/* Admin Selection */}
              <div className="space-y-2">
                <Label>Administradores del Torneo</Label>
                <div className="flex space-x-2">
                  <div className="flex-1 relative">
                    <Input
                      value={searchEmail}
                      onChange={(e) => setSearchEmail(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          handleSearchUser();
                        }
                      }}
                      placeholder="Buscar por email o nombre"
                    />
                    {(searchResult || searchError) && (
                      <div className="absolute z-10 w-full mt-1 bg-white border rounded-md shadow-lg max-h-60 overflow-auto">
                        {searchResult ? (
                          <div
                            key={searchResult.id}
                            className="p-3 hover:bg-gray-50 cursor-pointer flex items-center space-x-3"
                            onClick={() => handleSelectAdmin(searchResult)}
                          >
                            <img
                              src={searchResult.avatarUrl || "/placeholder.svg"}
                              alt={searchResult.name}
                              className="h-8 w-8 rounded-full"
                            />
                            <div>
                              <div className="font-medium">
                                {searchResult.name}
                              </div>
                              <div className="text-sm text-gray-500">
                                {searchResult.email}
                              </div>
                            </div>
                          </div>
                        ) : (
                          searchError && (
                            <div className="p-3 text-gray-500">
                              {searchError}
                            </div>
                          )
                        )}
                      </div>
                    )}
                  </div>
                  <Button
                    type="button"
                    onClick={handleSearchUser}
                    disabled={isSearching}
                  >
                    <Search className="h-4 w-4" />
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
                            alt={admin.name}
                            className="h-5 w-5 rounded-full"
                          />
                          <span>{admin.email}</span>
                          <button
                            type="button"
                            onClick={() => handleRemoveAdmin(admin.id)}
                            className="ml-2 hover:text-red-600"
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Submit Buttons */}
              <div className="flex justify-end space-x-4 pt-4">
                <Link href={`/superadmin/liga/${leagueId}`}>
                  <Button type="button" variant="outline">
                    Cancelar
                  </Button>
                </Link>
                <Button
                  onClick={handleSaveTournament}
                  disabled={!isFormValid || isLoading}
                >
                  {isLoading ? "Creando..." : "Crear Torneo"}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
