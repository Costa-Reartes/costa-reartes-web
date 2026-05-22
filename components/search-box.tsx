"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import DateRangePicker, { type DateRange } from "@/components/date-range-picker";
import { format } from "date-fns";

export default function SearchBox() {
  const router = useRouter();
  const [range, setRange] = useState<DateRange>({ start: null, end: null });
  const [error, setError] = useState("");

  function handleSearch() {
    if (!range.start || !range.end) {
      setError("Por favor seleccioná las fechas de llegada y salida.");
      return;
    }
    setError("");
    const checkin = format(range.start, "yyyy-MM-dd");
    const checkout = format(range.end, "yyyy-MM-dd");
    router.push(`/resultados?checkin=${checkin}&checkout=${checkout}`);
  }

  return (
    <div className="w-full max-w-3xl mx-auto">
      <div className="bg-white/95 backdrop-blur-md rounded-2xl shadow-2xl border border-white/60 overflow-visible">
        <div className="flex flex-col sm:flex-row items-stretch">
          <div className="flex-1">
            <DateRangePicker value={range} onChange={setRange} />
          </div>

          <div className="flex items-center justify-center p-3 sm:pl-0">
            <button
              type="button"
              onClick={handleSearch}
              className={[
                "flex items-center gap-2.5 px-7 py-4 rounded-xl text-sm font-semibold",
                "bg-primary text-primary-foreground cursor-pointer",
                "hover:bg-primary/90 active:scale-95 transition-all duration-150",
                "shadow-lg shadow-primary/30 w-full sm:w-auto justify-center",
              ].join(" ")}
            >
              <Search className="w-4 h-4" />
              Buscar
            </button>
          </div>
        </div>
      </div>

      {error && (
        <p className="mt-3 text-sm text-white font-medium text-center drop-shadow">
          {error}
        </p>
      )}
    </div>
  );
}
