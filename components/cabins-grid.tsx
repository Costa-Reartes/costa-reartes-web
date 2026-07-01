"use client";

import { useState } from "react";
import Image from "next/image";
import { Users, Plus, Check, Eye, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Cabin } from "@/common/types";
import { formatARS } from "@/common/helpers";
import { CabinDetailModal } from "./cabin-detail-modal";

export type CartItem = {
  cabin: Cabin;
  nights: number;
  total: number;
};

interface CabinsGridProps {
  cabins: Cabin[];
  nightCount: number;
  cartItems: CartItem[];
  onAdd: (cabin: Cabin) => void;
  onRemove: (cabinId: string) => void;
}

export function CabinsGrid({ cabins, nightCount, cartItems, onAdd, onRemove }: CabinsGridProps) {
  const [selectedCabin, setSelectedCabin] = useState<Cabin | null>(null);

  const isInCart = (cabinId: string) => cartItems.some((item) => item.cabin.id === cabinId);

  return (
    <>
      <div className="flex flex-col gap-3 sm:gap-4">
        {cabins.map((cabin) => {
          const added = isInCart(cabin.id);
          const price = Number(cabin.price) || 0;
          const totalPrice = cabin.total ?? price * nightCount;
          const avgNightlyPrice = nightCount > 0 ? totalPrice / nightCount : price;
          const imageUrl = cabin.images?.[0] || "/placeholder.jpg";

          return (
            <div
              key={cabin.id}
              className="group bg-white rounded-xl border border-border/80 overflow-hidden shadow-sm hover:shadow-md transition-shadow duration-200"
            >
              {/* ── Card body: stacked on mobile, side-by-side on sm+ ── */}
              <div className="flex flex-col sm:flex-row">
                {/* Mobile image — full-width 4:3, tap to open modal */}
                <div
                  className="relative w-full aspect-4/3 sm:hidden overflow-hidden cursor-pointer"
                  onClick={() => setSelectedCabin(cabin)}
                >
                  <Image
                    src={imageUrl}
                    alt={cabin.name}
                    fill
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                    unoptimized
                  />
                </div>

                {/* Desktop image — fixed width, stretches to row height */}
                <div
                  className="hidden sm:block relative w-44 md:w-52 shrink-0 overflow-hidden cursor-pointer min-h-44"
                  onClick={() => setSelectedCabin(cabin)}
                >
                  <Image
                    src={imageUrl}
                    alt={cabin.name}
                    fill
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                    unoptimized
                  />
                </div>

                {/* Info */}
                <div className="flex flex-col flex-1 min-w-0 p-4 sm:px-5 sm:py-4 gap-2">
                  {/* Name + capacity */}
                  <div className="flex items-start justify-between gap-2">
                    <h3
                      className="text-base font-semibold text-foreground leading-snug cursor-pointer hover:text-primary transition-colors"
                      onClick={() => setSelectedCabin(cabin)}
                    >
                      {cabin.name}
                    </h3>
                    <div className="flex items-center gap-1 shrink-0 bg-secondary text-secondary-foreground px-2 py-0.5 rounded-full text-xs font-medium">
                      <Users className="w-3 h-3" />
                      <span>{cabin.capacity}</span>
                    </div>
                  </div>

                  {/* Description */}
                  <p className="text-sm text-muted-foreground line-clamp-2 leading-relaxed">
                    {cabin.description}
                  </p>

                  {/* Amenity tags */}
                  {cabin.amenities?.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {cabin.amenities.slice(0, 3).map((amenity, i) => (
                        <span
                          key={i}
                          className="text-xs border border-border text-muted-foreground px-2 py-0.5 rounded-md bg-muted/40"
                        >
                          {amenity}
                        </span>
                      ))}
                      {cabin.amenities.length > 3 && (
                        <span className="text-xs text-muted-foreground/60 self-center">
                          +{cabin.amenities.length - 3} más
                        </span>
                      )}
                    </div>
                  )}

                  {/* Mobile "Ver detalles" link — hidden on sm+ (rate row handles it) */}
                  <button
                    onClick={() => setSelectedCabin(cabin)}
                    className="sm:hidden self-start flex items-center gap-0.5 text-xs font-medium text-primary mt-0.5 cursor-pointer"
                  >
                    Ver detalles
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* ── Rate row ── */}
              <div className="border-t border-border/60 px-4 py-3 flex items-center justify-between gap-3 bg-muted/20">
                {/* "Ver detalles" — desktop only */}
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setSelectedCabin(cabin)}
                  className="hidden sm:flex text-muted-foreground hover:text-foreground text-xs gap-1.5 px-2 h-8"
                >
                  <Eye className="w-3.5 h-3.5" />
                  Ver detalles
                </Button>

                {/* Price + CTA */}
                <div className="flex items-center gap-3 ml-auto">
                  <div className="text-right">
                    <p className="text-sm font-bold text-foreground leading-none">
                      {formatARS(totalPrice)}
                    </p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {formatARS(avgNightlyPrice)} / noche
                    </p>
                  </div>

                  {added ? (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => onRemove(cabin.id)}
                      className="shrink-0 h-9 px-3 border-primary/40 text-primary hover:bg-primary/5"
                    >
                      <Check className="w-3.5 h-3.5 mr-1.5" />
                      Añadido
                    </Button>
                  ) : (
                    <Button
                      size="sm"
                      onClick={() => onAdd(cabin)}
                      className="shrink-0 h-9 px-3"
                    >
                      <Plus className="w-3.5 h-3.5 mr-1.5" />
                      Añadir
                    </Button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {selectedCabin && (
        <CabinDetailModal
          cabin={selectedCabin}
          nightCount={nightCount}
          isInCart={isInCart(selectedCabin.id)}
          onAdd={() => {
            onAdd(selectedCabin);
            setSelectedCabin(null);
          }}
          onRemove={() => {
            onRemove(selectedCabin.id);
            setSelectedCabin(null);
          }}
          onClose={() => setSelectedCabin(null)}
        />
      )}
    </>
  );
}
