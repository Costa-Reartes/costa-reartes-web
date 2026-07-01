"use client";

import { useCallback, useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { CabinsGrid, type CartItem } from "./cabins-grid";
import { Button } from "@/components/ui/button";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  ChevronDown,
  ChevronUp,
  Moon,
  Search,
  Shield,
  Trash2,
} from "lucide-react";
import Link from "next/link";
import { format } from "date-fns";
import { api } from "@/lib/api";
import { formatARS } from "@/common/helpers";
import type { Cabin } from "@/common/types";
import { cn } from "@/lib/utils";
import DateRangePicker, { type DateRange } from "./date-range-picker";

export function BookingResults() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const checkIn = searchParams.get("checkin") || "";
  const checkOut = searchParams.get("checkout") || "";

  const [cabins, setCabins] = useState<Cabin[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [editingDates, setEditingDates] = useState(false);
  const [cartExpanded, setCartExpanded] = useState(false);
  const [pendingRange, setPendingRange] = useState<DateRange>(() => ({
    start: checkIn ? new Date(checkIn + "T12:00:00") : null,
    end: checkOut ? new Date(checkOut + "T12:00:00") : null,
  }));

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

  // Sync pending range when URL params change (after a search)
  useEffect(() => {
    setPendingRange({
      start: checkIn ? new Date(checkIn + "T12:00:00") : null,
      end: checkOut ? new Date(checkOut + "T12:00:00") : null,
    });
  }, [checkIn, checkOut]);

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

  // Discard pending changes and restore URL dates
  const cancelEdit = useCallback(() => {
    setPendingRange({
      start: checkIn ? new Date(checkIn + "T12:00:00") : null,
      end: checkOut ? new Date(checkOut + "T12:00:00") : null,
    });
    setEditingDates(false);
  }, [checkIn, checkOut]);

  // Navigate to new results and clear cart
  const applySearch = useCallback(() => {
    if (!pendingRange.start || !pendingRange.end) return;
    const ci = format(pendingRange.start, "yyyy-MM-dd");
    const co = format(pendingRange.end, "yyyy-MM-dd");
    router.push(`/resultados?checkin=${ci}&checkout=${co}`);
    setEditingDates(false);
    setCartItems([]);
    setCartExpanded(false);
  }, [pendingRange.start, pendingRange.end, router]);

  // Auto-close expanded cart when it empties
  useEffect(() => {
    if (cartItems.length === 0) setCartExpanded(false);
  }, [cartItems.length]);

  // Close editor on Escape
  useEffect(() => {
    if (!editingDates) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") cancelEdit();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [editingDates, cancelEdit]);

  const addToCart = (cabin: Cabin) => {
    if (cartItems.some((item) => item.cabin.id === cabin.id)) return;
    setCartItems((prev) => [
      ...prev,
      { cabin, nights: nightCount, total: cabin.total ?? (Number(cabin.price) || 0) * nightCount },
    ]);
  };

  const removeFromCart = (cabinId: string) => {
    setCartItems((prev) => prev.filter((item) => item.cabin.id !== cabinId));
  };

  const formatShortDate = (dateStr: string) => {
    if (!dateStr) return "";
    return new Date(dateStr + "T12:00:00").toLocaleDateString("es-AR", {
      day: "numeric",
      month: "short",
    });
  };

  const formatDateDisplay = (d: Date | null) =>
    d
      ? d.toLocaleDateString("es-AR", { day: "numeric", month: "short" })
      : "";

  const subtotal = cartItems.reduce((sum, item) => sum + item.total, 0);
  const hasMobileBar = cartItems.length > 0;

  return (
    <div className="min-h-screen bg-background">
      {/* ── Sticky header ── */}
      <div className="sticky top-0 bg-white/95 backdrop-blur-sm border-b border-border z-10">
        <div className="max-w-7xl mx-auto px-4">

          {/* ── Header row ── */}
          <div className="flex items-center gap-2 min-h-14">
            <Link href="/" className="shrink-0 -ml-1.5">
              <Button
                variant="ghost"
                size="sm"
                className="gap-1.5 px-2.5 h-9 text-muted-foreground hover:text-foreground"
              >
                <ArrowLeft className="w-4 h-4 shrink-0" />
                <span className="hidden sm:inline">Volver</span>
              </Button>
            </Link>

            <div className="w-px h-5 bg-border shrink-0" />

            <div className="flex-1 min-w-0 flex items-center gap-2 py-2.5 flex-wrap">
              {/* Page title — desktop */}
              <p className="text-sm font-semibold text-foreground hidden sm:block whitespace-nowrap shrink-0">
                Cabañas disponibles
              </p>

              {/* ── Editable date chip ── */}
              {checkIn && checkOut && (
                <button
                  onClick={() => setEditingDates((v) => !v)}
                  className={cn(
                    "flex items-center gap-1.5 px-3 h-8 rounded-lg text-xs font-medium cursor-pointer",
                    "select-none transition-all duration-150",
                    editingDates
                      ? "bg-primary text-primary-foreground shadow-sm"
                      : "bg-muted hover:bg-muted/80 text-foreground",
                  )}
                >
                  <CalendarDays className="w-3.5 h-3.5 shrink-0" />
                  <span>
                    {formatShortDate(checkIn)} – {formatShortDate(checkOut)}
                  </span>
                  <ChevronDown
                    className={cn(
                      "w-3 h-3 shrink-0 transition-transform duration-200",
                      editingDates && "-rotate-180",
                    )}
                  />
                </button>
              )}

              {/* Availability summary */}
              {!editingDates && !loading && cabins.length > 0 && !error && (
                <span className="text-xs text-muted-foreground hidden sm:inline shrink-0">
                  · {cabins.length} disponibles · {nightCount}{" "}
                  {nightCount === 1 ? "noche" : "noches"}
                </span>
              )}
              {!editingDates && loading && (
                <span className="text-xs text-muted-foreground animate-pulse">
                  buscando…
                </span>
              )}
            </div>
          </div>

          {/* ── Expandable date editor ── */}
          {editingDates && (
            <div className="pb-4 animate-in slide-in-from-top-1 duration-200 ease-out">

              {/* DateRangePicker */}
              <div className="rounded-xl border border-border/70 shadow-sm overflow-visible bg-white mb-3">
                <DateRangePicker
                  value={pendingRange}
                  onChange={setPendingRange}
                  minDate={new Date()}
                />
              </div>

              {/* Action bar */}
              <div className="flex items-center justify-between gap-3">
                <p className="text-xs text-muted-foreground truncate">
                  {pendingRange.start && pendingRange.end ? (
                    <>
                      {formatDateDisplay(pendingRange.start)}
                      {" – "}
                      {formatDateDisplay(pendingRange.end)}
                    </>
                  ) : (
                    "Seleccioná llegada y salida"
                  )}
                </p>

                <div className="flex gap-2 shrink-0">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={cancelEdit}
                    className="h-9"
                  >
                    Cancelar
                  </Button>
                  <Button
                    size="sm"
                    onClick={applySearch}
                    disabled={!pendingRange.start || !pendingRange.end}
                    className="h-9 gap-1.5"
                  >
                    <Search className="w-3.5 h-3.5" />
                    Buscar
                  </Button>
                </div>
              </div>
            </div>
          )}

        </div>
      </div>

      {/* ── Main content ── */}
      <div className="max-w-7xl mx-auto px-4 py-4 sm:py-6">
        <div className="flex flex-col lg:flex-row gap-6 items-start">

          {/* Cabin list */}
          <div className={cn("flex-1 min-w-0", hasMobileBar && "pb-28 lg:pb-0")}>
            {/* Skeleton loader */}
            {loading && (
              <div className="flex flex-col gap-3">
                {[1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="bg-white rounded-xl border border-border/60 overflow-hidden animate-pulse"
                  >
                    <div className="aspect-4/3 sm:hidden bg-muted" />
                    <div className="hidden sm:block h-48 bg-muted" />
                    <div className="p-4 space-y-2.5">
                      <div className="h-4 bg-muted rounded w-1/2" />
                      <div className="h-3 bg-muted rounded w-full" />
                      <div className="h-3 bg-muted rounded w-3/4" />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {error && (
              <div className="text-center py-16">
                <p className="text-sm text-destructive mb-4">{error}</p>
                <Link href="/"><Button>Nueva búsqueda</Button></Link>
              </div>
            )}

            {!loading && !error && cabins.length === 0 && (
              <div className="text-center py-16">
                <p className="text-sm text-muted-foreground mb-4">
                  No hay cabañas disponibles para estas fechas
                </p>
                <Button variant="outline" size="sm" onClick={() => setEditingDates(true)}>
                  <CalendarDays className="w-3.5 h-3.5 mr-1.5" />
                  Cambiar fechas
                </Button>
              </div>
            )}

            {!loading && !error && cabins.length > 0 && (
              <CabinsGrid
                cabins={cabins}
                nightCount={nightCount}
                cartItems={cartItems}
                onAdd={addToCart}
                onRemove={removeFromCart}
              />
            )}
          </div>

          {/* ── Desktop sidebar ── */}
          <div className="hidden lg:block w-80 shrink-0 sticky top-20">
            <div className="bg-white rounded-xl border border-border shadow-sm p-5">
              <h4 className="text-sm font-semibold text-foreground mb-4">
                Resumen de la reserva
              </h4>

              {checkIn && checkOut && (
                <>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
                    <CalendarDays className="w-3.5 h-3.5 shrink-0" />
                    <span>{formatShortDate(checkIn)}</span>
                    <ArrowRight className="w-3 h-3 shrink-0" />
                    <span>{formatShortDate(checkOut)}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-sm text-muted-foreground mb-4">
                    <Moon className="w-3.5 h-3.5" />
                    <span>
                      {nightCount} {nightCount === 1 ? "noche" : "noches"}
                    </span>
                  </div>
                </>
              )}

              <hr className="border-border mb-4" />

              {cartItems.length === 0 ? (
                <p className="text-xs text-muted-foreground text-center py-3">
                  Añadí una cabaña para comenzar
                </p>
              ) : (
                <div className="space-y-3 mb-4">
                  {cartItems.map((item) => (
                    <div key={item.cabin.id} className="flex items-start justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-foreground truncate">
                          {item.cabin.name}
                        </p>
                        <p className="text-xs text-muted-foreground">Tarifa estándar</p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <p className="text-sm font-medium">{formatARS(item.total)}</p>
                        <button
                          onClick={() => removeFromCart(item.cabin.id)}
                          className="text-muted-foreground hover:text-destructive transition-colors cursor-pointer"
                          aria-label="Eliminar"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {cartItems.length > 0 && (
                <>
                  <hr className="border-border mb-3" />
                  <div className="space-y-1.5 mb-4 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Subtotal</span>
                      <span className="font-medium">{formatARS(subtotal)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Impuestos y tasas</span>
                      <span className="font-medium">{formatARS(0)}</span>
                    </div>
                    <div className="flex justify-between font-semibold pt-1">
                      <span>Total</span>
                      <span>{formatARS(subtotal)}</span>
                    </div>
                  </div>
                  <hr className="border-border mb-4" />
                </>
              )}

              <Button className="w-full" size="sm" disabled={cartItems.length === 0}>
                Reservar ahora
              </Button>
              <div className="flex items-center gap-2 mt-3 text-xs text-muted-foreground">
                <Shield className="w-3.5 h-3.5 shrink-0" />
                <span>Reserva segura</span>
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* ── Mobile cart bar ── */}
      {hasMobileBar && (
        <>
          {/* Backdrop */}
          {cartExpanded && (
            <div
              className="fixed inset-0 bg-black/40 z-20 lg:hidden animate-in fade-in-0 duration-200"
              onClick={() => setCartExpanded(false)}
            />
          )}

          <div
            className="fixed bottom-0 left-0 right-0 lg:hidden bg-white border-t border-border z-30"
            style={{
              boxShadow: "0 -4px 20px rgba(0,0,0,0.08)",
              paddingBottom: cartExpanded ? 0 : "max(env(safe-area-inset-bottom), 8px)",
            }}
          >
            {/* Drag handle — visible when expanded */}
            {cartExpanded && (
              <div className="flex justify-center pt-2.5 pb-1">
                <div className="w-8 h-1 rounded-full bg-black/10" />
              </div>
            )}

            {/* Summary row — always visible */}
            <div className="px-4 pt-3 pb-2 flex items-center justify-between gap-4">
              <button
                onClick={() => setCartExpanded((v) => !v)}
                className="flex items-center gap-2 min-w-0 flex-1 text-left cursor-pointer"
              >
                <ChevronUp
                  className={cn(
                    "w-4 h-4 shrink-0 text-muted-foreground transition-transform duration-200",
                    cartExpanded && "rotate-180",
                  )}
                />
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-foreground leading-none">
                    {cartItems.length === 1
                      ? "1 cabaña seleccionada"
                      : `${cartItems.length} cabañas seleccionadas`}
                  </p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Total: {formatARS(subtotal)}
                  </p>
                </div>
              </button>
              <Button size="sm" className="shrink-0 px-6">
                Reservar
              </Button>
            </div>

            {/* Expandable detail panel */}
            {cartExpanded && (
              <div
                className="overflow-y-auto px-4 animate-in slide-in-from-bottom-2 duration-200"
                style={{
                  maxHeight: "55vh",
                  paddingBottom: "max(env(safe-area-inset-bottom), 16px)",
                }}
              >
                {/* Dates */}
                {checkIn && checkOut && (
                  <div className="border-t border-border pt-3 pb-3">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
                      <CalendarDays className="w-3.5 h-3.5 shrink-0" />
                      <span>{formatShortDate(checkIn)}</span>
                      <ArrowRight className="w-3 h-3 shrink-0" />
                      <span>{formatShortDate(checkOut)}</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                      <Moon className="w-3.5 h-3.5" />
                      <span>
                        {nightCount} {nightCount === 1 ? "noche" : "noches"}
                      </span>
                    </div>
                  </div>
                )}

                {/* Cart items */}
                <div className="border-t border-border py-3 space-y-3">
                  {cartItems.map((item) => (
                    <div key={item.cabin.id} className="flex items-start justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-foreground truncate">
                          {item.cabin.name}
                        </p>
                        <p className="text-xs text-muted-foreground">Tarifa estándar</p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <p className="text-sm font-medium">{formatARS(item.total)}</p>
                        <button
                          onClick={() => removeFromCart(item.cabin.id)}
                          className="text-muted-foreground hover:text-destructive transition-colors cursor-pointer"
                          aria-label="Eliminar"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Price breakdown */}
                <div className="border-t border-border pt-3 space-y-1.5 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Subtotal</span>
                    <span className="font-medium">{formatARS(subtotal)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Impuestos y tasas</span>
                    <span className="font-medium">{formatARS(0)}</span>
                  </div>
                  <div className="flex justify-between font-semibold pt-1 pb-1">
                    <span>Total</span>
                    <span>{formatARS(subtotal)}</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
