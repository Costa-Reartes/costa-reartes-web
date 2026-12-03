"use client";

import { useEffect, useMemo, useState } from "react";
import { Check, ChevronsUpDown, Loader2, Plus, Wallet, X } from "lucide-react";
import { api } from "@/lib/api";
import { cn } from "@/lib/utils";
import type { PaymentMethod } from "@/common/types";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

/** Igual que el backend (`nameKey`): trim, espacios colapsados, minúsculas. */
const keyOf = (s: string) => s.trim().replace(/\s+/g, " ").toLowerCase();
/** Para filtrar: además ignora acentos. */
const searchKey = (s: string) =>
  keyOf(s).normalize("NFD").replace(/[̀-ͯ]/g, "");

interface PaymentMethodComboboxProps {
  /** id del medio de pago seleccionado, o `null` si no hay. */
  value: string | null;
  onChange: (id: string | null) => void;
  /** Nombre a mostrar mientras carga la lista (p. ej. el de la reserva que se edita). */
  selectedName?: string | null;
  disabled?: boolean;
}

/**
 * Selector de medio de pago con búsqueda y alta rápida. Escribir filtra la lista;
 * Enter elige la primera coincidencia. Si lo escrito no coincide con ningún medio
 * existente, la única opción es "Crear '…'" y Enter lo crea en el backend
 * (`POST /payment-methods`, que devuelve el existente si ya hay uno con ese
 * nombre) y lo deja seleccionado. Si hay coincidencias parciales (p. ej. "Banco"
 * con "Banco Macro"), "Crear '…'" queda al final: se elige con flechas o clic.
 */
export function PaymentMethodCombobox({
  value,
  onChange,
  selectedName,
  disabled,
}: PaymentMethodComboboxProps) {
  const [open, setOpen] = useState(false);
  const [options, setOptions] = useState<PaymentMethod[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    api
      .get<PaymentMethod[]>("/payment-methods")
      .then((data) => !cancelled && setOptions(data ?? []))
      .catch(() => !cancelled && setOptions([]))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!open) {
      setQuery("");
      setError(null);
    }
  }, [open]);

  const selected = options.find((o) => o.id === value);
  const label = selected?.name ?? (value ? selectedName : null);

  const trimmed = query.trim().replace(/\s+/g, " ");
  const filtered = useMemo(() => {
    const q = searchKey(query);
    return q ? options.filter((o) => searchKey(o.name).includes(q)) : options;
  }, [options, query]);
  const exactMatch = trimmed
    ? options.find((o) => keyOf(o.name) === keyOf(trimmed))
    : undefined;
  const canCreate = !!trimmed && !exactMatch;

  function select(id: string | null) {
    onChange(id);
    setOpen(false);
  }

  async function create() {
    if (!canCreate || creating) return;
    setCreating(true);
    setError(null);
    try {
      const created = await api.post<PaymentMethod>("/payment-methods", {
        name: trimmed,
      });
      setOptions((prev) =>
        (prev.some((o) => o.id === created.id) ? prev : [...prev, created]).sort(
          (a, b) => a.name.localeCompare(b.name, "es", { sensitivity: "base" }),
        ),
      );
      select(created.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo crear el medio de pago.");
    } finally {
      setCreating(false);
    }
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <div className="relative">
        <PopoverTrigger asChild>
          <Button
            type="button"
            variant="outline"
            role="combobox"
            aria-expanded={open}
            disabled={disabled}
            className={cn(
              "w-full justify-between font-normal h-9 pr-8",
              !label && "text-muted-foreground",
            )}
          >
            <span className="flex items-center gap-2 min-w-0">
              <Wallet className="w-3.5 h-3.5 shrink-0 text-muted-foreground" />
              <span className="truncate">{label ?? "Sin definir"}</span>
            </span>
            {!value && (
              <ChevronsUpDown className="w-3.5 h-3.5 shrink-0 text-muted-foreground" />
            )}
          </Button>
        </PopoverTrigger>
        {value && !disabled && (
          <button
            type="button"
            aria-label="Quitar medio de pago"
            onClick={() => onChange(null)}
            className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-0.5 text-muted-foreground hover:text-foreground hover:bg-muted"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0" align="start">
        <Command shouldFilter={false}>
          <CommandInput
            placeholder="Buscar o crear…"
            className="h-9"
            value={query}
            onValueChange={setQuery}
          />
          <CommandList>
            {loading && (
              <div className="flex items-center gap-2 px-3 py-3 text-xs text-muted-foreground">
                <Loader2 className="w-3.5 h-3.5 animate-spin" /> Cargando…
              </div>
            )}

            {!loading && filtered.length > 0 && (
              <CommandGroup>
                {filtered.map((o) => (
                  <CommandItem
                    key={o.id}
                    value={o.id}
                    onSelect={() => select(o.id)}
                    className="cursor-pointer"
                  >
                    <Check
                      className={cn(
                        "w-3.5 h-3.5",
                        value === o.id ? "opacity-100" : "opacity-0",
                      )}
                    />
                    {o.name}
                  </CommandItem>
                ))}
              </CommandGroup>
            )}

            {canCreate && (
              <CommandGroup heading={filtered.length > 0 ? "Nuevo" : undefined}>
                <CommandItem
                  value={`__create__${trimmed}`}
                  onSelect={create}
                  disabled={creating}
                  className="cursor-pointer"
                >
                  {creating ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Plus className="w-3.5 h-3.5 text-primary" />
                  )}
                  <span>
                    Crear <span className="font-medium">“{trimmed}”</span>
                  </span>
                </CommandItem>
              </CommandGroup>
            )}

            {!loading && !canCreate && filtered.length === 0 && (
              <p className="px-3 py-3 text-xs text-muted-foreground">
                Escribí un nombre para crear un medio de pago.
              </p>
            )}

            {error && <p className="px-3 py-2 text-xs text-destructive">{error}</p>}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
