"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { CabinsGrid, type CartItem } from "./cabins-grid";
import { Button } from "@/components/ui/button";
import { ArrowLeft, ArrowRight, Moon, Shield, Trash2 } from "lucide-react";
import Link from "next/link";
import { api } from "@/lib/api";
import { formatCOP } from "@/lib/data";
import type { Cabin } from "@/common/types";

export function BookingResults() {
  const searchParams = useSearchParams();

  const checkIn = searchParams.get("checkin") || "";
  const checkOut = searchParams.get("checkout") || "";

  const [cabins, setCabins] = useState<Cabin[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);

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

  const addToCart = (cabin: Cabin) => {
    if (cartItems.some((item) => item.cabin.id === cabin.id)) return;
    setCartItems((prev) => [
      ...prev,
      { cabin, nights: nightCount, total: cabin.basePrice * nightCount },
    ]);
  };

  const removeFromCart = (cabinId: string) => {
    setCartItems((prev) => prev.filter((item) => item.cabin.id !== cabinId));
  };

  const formatShortDate = (dateStr: string) => {
    if (!dateStr) return "";
    return new Date(dateStr).toLocaleDateString("es-ES", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const subtotal = cartItems.reduce((sum, item) => sum + item.total, 0);

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="sticky top-0 bg-white border-b border-border z-10">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <Link href="/">
            <Button variant="ghost" size="sm" className="mb-3">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Volver
            </Button>
          </Link>
          <div className="space-y-0.5">
            <h1 className="text-2xl font-bold text-foreground">Cabañas disponibles</h1>
            <p className="text-sm text-muted-foreground">
              {formatShortDate(checkIn)} → {formatShortDate(checkOut)}
              {" · "}
              {loading ? "Cargando..." : `${cabins.length} disponibles`}
              {" · "}
              {nightCount} {nightCount === 1 ? "noche" : "noches"}
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex gap-6 items-start">
          {/* Left: cabin list */}
          <div className="flex-1 min-w-0">
            {loading && (
              <p className="text-center py-12 text-muted-foreground">Cargando cabañas...</p>
            )}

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
              <CabinsGrid
                cabins={cabins}
                nightCount={nightCount}
                cartItems={cartItems}
                onAdd={addToCart}
                onRemove={removeFromCart}
              />
            )}
          </div>

          {/* Right: booking summary */}
          <div className="w-80 shrink-0 sticky top-36">
            <div className="bg-white rounded-xl border border-border shadow-md p-5">
              <h4 className="text-base font-semibold text-foreground mb-4">
                Resumen de la reserva
              </h4>

              {checkIn && checkOut && (
                <>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
                    <span>{formatShortDate(checkIn)}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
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

              {/* Cart items */}
              {cartItems.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-4">
                  Aún no añadiste ninguna cabaña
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
                        <p className="text-sm font-medium">{formatCOP(item.total)}</p>
                        <button
                          onClick={() => removeFromCart(item.cabin.id)}
                          className="text-muted-foreground hover:text-destructive transition-colors"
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
                  <div className="space-y-2 mb-4 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Subtotal</span>
                      <span className="font-medium">{formatCOP(subtotal)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Impuestos y tasas</span>
                      <span className="font-medium">{formatCOP(0)}</span>
                    </div>
                    <div className="flex justify-between font-semibold">
                      <span>Total</span>
                      <span>COP {formatCOP(subtotal)}</span>
                    </div>
                  </div>
                  <hr className="border-border mb-4" />
                </>
              )}

              <Button className="w-full" disabled={cartItems.length === 0}>
                Reservar ahora
              </Button>

              <div className="flex items-center gap-2 mt-3 text-xs text-muted-foreground">
                <Shield className="w-3.5 h-3.5 shrink-0" />
                <span>Pago seguro online</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
