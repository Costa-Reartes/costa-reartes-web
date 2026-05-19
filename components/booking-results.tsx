"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { CabinsGrid } from "./cabins-grid";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { api } from "@/lib/api";
import type { Cabin } from "@/lib/data";

export function BookingResults() {
  const searchParams = useSearchParams();

  const checkIn = searchParams.get("checkin") || "";
  const checkOut = searchParams.get("checkout") || "";

  const [cabins, setCabins] = useState<Cabin[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const nightCount =
    checkIn && checkOut
      ? Math.max(
          1,
          Math.ceil(
            (new Date(checkOut).getTime() - new Date(checkIn).getTime()) /
              (1000 * 60 * 60 * 24),
          ),
        )
      : 1;

  useEffect(() => {
    async function load() {
      if (!checkIn || !checkOut) return;

      setLoading(true);
      setError(null);
      try {
        const data = await api.get<Cabin[]>(
          `/cabin/available?checkin=${encodeURIComponent(checkIn)}&checkout=${encodeURIComponent(checkOut)}`,
        );
        setCabins(data || []);
      } catch (err) {
        setError(err instanceof Error ? err.message : String(err));
        setCabins([]);
      } finally {
        setLoading(false);
      }
    }

    load();
  }, [checkIn, checkOut]);

  const handleSelectCabin = (cabin: Cabin) => {
    console.log("Selected cabin:", cabin.name);
  };

  const formatDate = (dateStr: string) => {
    if (!dateStr) return "";
    return new Date(dateStr).toLocaleDateString("es-ES");
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="sticky top-0 bg-white border-b border-border z-10">
        <div className="max-w-6xl mx-auto px-4 py-4">
          <Link href="/">
            <Button variant="ghost" size="sm" className="mb-4">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Volver
            </Button>
          </Link>
          <div className="space-y-2">
            <h1 className="text-3xl font-bold text-foreground">
              Resultados de búsqueda
            </h1>
            <p className="text-muted-foreground">
              {formatDate(checkIn)} - {formatDate(checkOut)}
            </p>
            <p className="text-sm text-muted-foreground">
              {loading ? "Cargando..." : `${cabins.length} cabañas disponibles`} • {nightCount}{" "}
              {nightCount === 1 ? "noche" : "noches"}
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-8">
        {loading && <div className="py-8 text-center">Cargando cabañas...</div>}

        {error && (
          <div className="text-center py-12">
            <p className="text-red-600 mb-4">{error}</p>
            <Link href="/">
              <Button>Nueva búsqueda</Button>
            </Link>
          </div>
        )}

        {!loading && !error && cabins.length === 0 && (
          <div className="text-center py-12">
            <p className="text-muted-foreground mb-4">
              No hay cabañas disponibles para estas fechas
            </p>
            <Link href="/">
              <Button>Nueva búsqueda</Button>
            </Link>
          </div>
        )}

        {!loading && !error && cabins.length > 0 && (
          <CabinsGrid cabins={cabins} onSelectCabin={handleSelectCabin} />
        )}
      </div>
    </div>
  );
}
