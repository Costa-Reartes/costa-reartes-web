"use client";

import { useSearchParams } from "next/navigation";
import { useStore } from "@/lib/store";
import { CabinsGrid } from "./cabins-grid";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { CABINS } from "@/lib/data";

export function BookingResults() {
  const searchParams = useSearchParams();

  const checkIn = searchParams.get("checkin") || "";
  const checkOut = searchParams.get("checkout") || "";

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

  const handleSelectCabin = (cabin: (typeof CABINS)[0]) => {
    // Cabin selection could be used for further actions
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
              {CABINS.length} cabañas disponibles • {nightCount}{" "}
              {nightCount === 1 ? "noche" : "noches"}
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-8">
        <CabinsGrid cabins={CABINS} onSelectCabin={handleSelectCabin} />

        {CABINS.length === 0 && (
          <div className="text-center py-12">
            <p className="text-muted-foreground mb-4">
              No hay cabañas disponibles para estas fechas
            </p>
            <Link href="/">
              <Button>Nueva búsqueda</Button>
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
