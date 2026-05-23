"use client";

import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown, Loader2, Plus, User } from "lucide-react";
import { cn } from "@/lib/utils";
import { api } from "@/lib/api";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { Guest } from "@/common/types";

export type GuestFormData = {
  id?: string;
  email: string;
  firstName: string;
  lastName: string;
  phone: string;
  dni: string;
};

interface GuestComboboxProps {
  value: GuestFormData;
  onChange: (v: GuestFormData) => void;
}

export function GuestCombobox({ value, onChange }: GuestComboboxProps) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Guest[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState<"search" | "selected" | "create">("search");
  const containerRef = useRef<HTMLDivElement>(null);

  // Close dropdown on outside click
  useEffect(() => {
    function handle(e: MouseEvent) {
      if (!containerRef.current?.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", handle);
    return () => document.removeEventListener("mousedown", handle);
  }, []);

  // Debounced search
  useEffect(() => {
    if (mode !== "search" || !query.trim()) {
      setResults([]);
      return;
    }
    const t = setTimeout(async () => {
      setLoading(true);
      try {
        const data = await api.get<Guest[]>(`/guests/search?q=${encodeURIComponent(query)}`);
        setResults(data ?? []);
        setOpen(true);
      } finally {
        setLoading(false);
      }
    }, 250);
    return () => clearTimeout(t);
  }, [query, mode]);

  function selectGuest(g: Guest) {
    onChange({
      id: g.id,
      email: g.email,
      firstName: g.firstName,
      lastName: g.lastName,
      phone: g.phone ?? "",
      dni: g.dni ?? "",
    });
    setMode("selected");
    setQuery("");
    setOpen(false);
    setResults([]);
  }

  function startCreate() {
    onChange({ id: undefined, email: query.includes("@") ? query : "", firstName: "", lastName: "", phone: "", dni: "" });
    setMode("create");
    setOpen(false);
    setResults([]);
  }

  function reset() {
    onChange({ id: undefined, email: "", firstName: "", lastName: "", phone: "", dni: "" });
    setMode("search");
    setQuery("");
    setResults([]);
  }

  if (mode === "selected") {
    return (
      <div className="rounded-lg border border-border bg-muted/30 p-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
            <User className="w-4 h-4 text-primary" />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold leading-none truncate">
              {value.firstName} {value.lastName}
            </p>
            <p className="text-xs text-muted-foreground mt-0.5 truncate">{value.email}</p>
          </div>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <Check className="w-3.5 h-3.5 text-emerald-500" />
          <button
            type="button"
            onClick={reset}
            className="text-xs text-muted-foreground hover:text-foreground underline-offset-2 hover:underline cursor-pointer"
          >
            Cambiar
          </button>
        </div>
      </div>
    );
  }

  if (mode === "create") {
    return (
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Nuevo cliente</p>
          <button type="button" onClick={reset} className="text-xs text-muted-foreground hover:text-foreground cursor-pointer">
            ← Buscar existente
          </button>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <Label className="text-xs">Nombre *</Label>
            <Input
              value={value.firstName}
              onChange={(e) => onChange({ ...value, firstName: e.target.value })}
              placeholder="Juan"
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Apellido *</Label>
            <Input
              value={value.lastName}
              onChange={(e) => onChange({ ...value, lastName: e.target.value })}
              placeholder="García"
            />
          </div>
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs">Email *</Label>
          <Input
            type="email"
            value={value.email}
            onChange={(e) => onChange({ ...value, email: e.target.value })}
            placeholder="juan@ejemplo.com"
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <Label className="text-xs">Teléfono</Label>
            <Input
              value={value.phone}
              onChange={(e) => onChange({ ...value, phone: e.target.value })}
              placeholder="+54 11 0000 0000"
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">DNI</Label>
            <Input
              value={value.dni}
              onChange={(e) => onChange({ ...value, dni: e.target.value })}
              placeholder="12.345.678"
            />
          </div>
        </div>
      </div>
    );
  }

  // mode === "search"
  return (
    <div ref={containerRef} className="relative">
      <div className="relative">
        <Input
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            if (!e.target.value.trim()) setOpen(false);
          }}
          onFocus={() => { if (results.length > 0) setOpen(true); }}
          placeholder="Buscar por nombre, email o DNI..."
          className="pr-8"
          autoComplete="off"
        />
        <div className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none">
          {loading ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <ChevronDown className="w-3.5 h-3.5" />
          )}
        </div>
      </div>

      {open && (
        <div className="absolute z-50 top-full mt-1 left-0 right-0 rounded-lg border border-border bg-popover shadow-lg overflow-hidden">
          {results.map((g) => (
            <button
              key={g.id}
              type="button"
              className="w-full px-3 py-2.5 text-left hover:bg-muted/60 transition-colors flex items-center gap-2.5 cursor-pointer"
              onClick={() => selectGuest(g)}
            >
              <div className="w-7 h-7 rounded-full bg-muted flex items-center justify-center shrink-0">
                <User className="w-3.5 h-3.5 text-muted-foreground" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-medium leading-none">
                  {g.firstName} {g.lastName}
                </p>
                <p className="text-xs text-muted-foreground mt-0.5 truncate">{g.email}</p>
              </div>
            </button>
          ))}

          {/* Create new option */}
          <button
            type="button"
            className="w-full px-3 py-2.5 text-left hover:bg-primary/5 transition-colors flex items-center gap-2.5 border-t border-border cursor-pointer"
            onClick={startCreate}
          >
            <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
              <Plus className="w-3.5 h-3.5 text-primary" />
            </div>
            <div>
              <p className="text-sm font-medium text-primary">Crear nuevo cliente</p>
              {query && <p className="text-xs text-muted-foreground">{query}</p>}
            </div>
          </button>
        </div>
      )}

      {/* Show create option even without results when there's a query */}
      {!open && query.trim() && !loading && (
        <button
          type="button"
          className={cn(
            "absolute z-50 top-full mt-1 left-0 right-0 rounded-lg border border-border bg-popover shadow-lg",
            "px-3 py-2.5 text-left hover:bg-primary/5 transition-colors flex items-center gap-2.5 cursor-pointer"
          )}
          onClick={startCreate}
        >
          <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
            <Plus className="w-3.5 h-3.5 text-primary" />
          </div>
          <div>
            <p className="text-sm font-medium text-primary">Crear nuevo cliente</p>
            <p className="text-xs text-muted-foreground">{query}</p>
          </div>
        </button>
      )}
    </div>
  );
}
