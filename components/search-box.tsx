"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CalendarDays, Users, Search } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function SearchBox() {
  const router = useRouter();
  const today = new Date().toISOString().split("T")[0];
  const tomorrow = new Date(Date.now() + 86400000).toISOString().split("T")[0];

  const [checkin, setCheckin] = useState(today);
  const [checkout, setCheckout] = useState(tomorrow);
  const [error, setError] = useState("");

  function handleSearch() {
    if (!checkin || !checkout) {
      setError("Por favor selecciona las fechas de entrada y salida.");
      return;
    }
    if (checkin >= checkout) {
      setError("La fecha de salida debe ser posterior a la de entrada.");
      return;
    }
    setError("");
    router.push(
      `/resultados?checkin=${checkin}&checkout=${checkout}`,
    );
  }

  return (
    <div className="w-full max-w-4xl mx-auto">
      <div className="bg-white rounded-full shadow-lg border flex flex-col md:flex-row items-stretch overflow-hidden">
        {/* Check-in */}
        <div className="flex-1 px-4 py-3 flex flex-col justify-center border-b md:border-b-0 md:border-r">
          <label className="text-[10px] font-medium text-gray-400 uppercase">
            Check-in
          </label>
          <input
            type="date"
            value={checkin}
            min={today}
            onChange={(e) => setCheckin(e.target.value)}
            className="text-sm outline-none bg-transparent"
          />
        </div>

        {/* Check-out */}
        <div className="flex-1 px-4 py-3 flex flex-col justify-center border-b md:border-b-0 md:border-r">
          <label className="text-[10px] font-medium text-gray-400 uppercase">
            Check-out
          </label>
          <input
            type="date"
            value={checkout}
            min={checkin || today}
            onChange={(e) => setCheckout(e.target.value)}
            className="text-sm outline-none bg-transparent"
          />
        </div>

        {/* Button */}
        <div className="flex items-center justify-center p-2">
          <button
            onClick={handleSearch}
            className="bg-black text-white rounded-full px-6 py-3 text-sm font-medium hover:bg-black/90 flex items-center gap-2"
          >
            <Search className="w-4 h-4" />
            Buscar
          </button>
        </div>
      </div>

      {error && <p className="mt-3 text-sm text-red-500">{error}</p>}
    </div>
  );
}
