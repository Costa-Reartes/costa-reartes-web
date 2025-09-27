"use client";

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
import { ArrowLeft, Building } from "lucide-react";
import Link from "next/link";
import { useRouter, useParams } from "next/navigation";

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

export default function EditLeaguePage() {
  const router = useRouter();
  const params = useParams();
  const leagueId = params.id as string;

  const [leagueForm, setLeagueForm] = useState({
    name: "",
    description: "",
    logoUrl: "",
    website: "",
    contactEmail: "",
    contactPhone: "",
    address: "",
    region: "",
    country: "",
  });

  const [isLoading, setIsLoading] = useState(false);

  // Load league data
  useEffect(() => {
    const fetchLeague = async () => {
      const res = await fetch(`http://localhost:4000/league/${leagueId}`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("auth_token")}`,
        },
      });

      const data: League = await res.json();
      setLeagueForm({
        name: data.name,
        description: data.description ?? "",
        logoUrl: data.logoUrl ?? "",
        website: data.website ?? "",
        contactEmail: data.contactEmail ?? "",
        contactPhone: data.contactPhone ?? "",
        address: data.address ?? "",
        region: data.region ?? "",
        country: data.country ?? "",
      });
    };

    fetchLeague();
  }, [leagueId]);

  const handleSaveLeague = async () => {
    setIsLoading(true);

    await fetch(`http://localhost:4000/league/${leagueId}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${localStorage.getItem("auth_token")}`,
      },
      body: JSON.stringify(leagueForm),
    });

    setIsLoading(false);
    router.push(`/superadmin/liga/${leagueId}`);
  };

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
                  Volver
                </Button>
              </Link>
              <div className="flex items-center space-x-2">
                <Building className="h-8 w-8 text-blue-600" />
                <span className="text-2xl font-bold text-gray-900">
                  Editar Liga
                </span>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Card>
          <CardHeader>
            <CardTitle>Editar Liga</CardTitle>
            <CardDescription>
              Modifica los datos de la liga deportiva
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="league-name">Nombre *</Label>
                <Input
                  id="league-name"
                  value={leagueForm.name}
                  onChange={(e) =>
                    setLeagueForm((prev) => ({ ...prev, name: e.target.value }))
                  }
                  placeholder="Nombre de la liga"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="league-region">Región</Label>
                <Input
                  id="league-region"
                  value={leagueForm.region}
                  onChange={(e) =>
                    setLeagueForm((prev) => ({
                      ...prev,
                      region: e.target.value,
                    }))
                  }
                  placeholder="Región"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="league-description">Descripción</Label>
              <Textarea
                id="league-description"
                value={leagueForm.description}
                onChange={(e) =>
                  setLeagueForm((prev) => ({
                    ...prev,
                    description: e.target.value,
                  }))
                }
                placeholder="Descripción de la liga"
                rows={3}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="league-logo">URL del Logo</Label>
              <Input
                id="league-logo"
                value={leagueForm.logoUrl}
                onChange={(e) =>
                  setLeagueForm((prev) => ({
                    ...prev,
                    logoUrl: e.target.value,
                  }))
                }
                placeholder="https://ejemplo.com/logo.jpg"
              />
              {leagueForm.logoUrl && (
                <div className="mt-2">
                  <img
                    src={leagueForm.logoUrl || "/placeholder.svg"}
                    alt="Preview del logo"
                    className="h-16 w-16 rounded-full object-cover"
                    onError={(e) => {
                      e.currentTarget.src = "/placeholder.svg";
                    }}
                  />
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="league-website">Sitio Web</Label>
                <Input
                  id="league-website"
                  value={leagueForm.website}
                  onChange={(e) =>
                    setLeagueForm((prev) => ({
                      ...prev,
                      website: e.target.value,
                    }))
                  }
                  placeholder="https://..."
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="league-email">Email de Contacto</Label>
                <Input
                  id="league-email"
                  type="email"
                  value={leagueForm.contactEmail}
                  onChange={(e) =>
                    setLeagueForm((prev) => ({
                      ...prev,
                      contactEmail: e.target.value,
                    }))
                  }
                  placeholder="contacto@liga.com"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="league-phone">Teléfono</Label>
                <Input
                  id="league-phone"
                  value={leagueForm.contactPhone}
                  onChange={(e) =>
                    setLeagueForm((prev) => ({
                      ...prev,
                      contactPhone: e.target.value,
                    }))
                  }
                  placeholder="+54 11 1234-5678"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="league-country">País</Label>
                <Input
                  id="league-country"
                  value={leagueForm.country}
                  onChange={(e) =>
                    setLeagueForm((prev) => ({
                      ...prev,
                      country: e.target.value,
                    }))
                  }
                  placeholder="País"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="league-address">Dirección</Label>
              <Input
                id="league-address"
                value={leagueForm.address}
                onChange={(e) =>
                  setLeagueForm((prev) => ({
                    ...prev,
                    address: e.target.value,
                  }))
                }
                placeholder="Dirección completa"
              />
            </div>

            <div className="flex justify-end space-x-4 pt-6">
              <Link href={`/superadmin/liga/${leagueId}`}>
                <Button variant="outline">Cancelar</Button>
              </Link>
              <Button
                onClick={handleSaveLeague}
                disabled={!leagueForm.name || isLoading}
              >
                {isLoading ? "Guardando..." : "Guardar Cambios"}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
