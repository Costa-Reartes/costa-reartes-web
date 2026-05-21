"use client";

import Image from "next/image";
import { Users, Plus, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Cabin } from "@/common/types";
import { formatCOP } from "@/lib/data";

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
  const isInCart = (cabinId: string) => cartItems.some((item) => item.cabin.id === cabinId);

  return (
    <div className="flex flex-col gap-4">
      {cabins.map((cabin) => {
        const added = isInCart(cabin.id);
        const totalPrice = cabin.basePrice * nightCount;
        const imageUrl = cabin.images?.[0] || "/placeholder.jpg";

        return (
          <div
            key={cabin.id}
            className="bg-white rounded-lg border border-border overflow-hidden shadow-sm hover:shadow-md transition-shadow"
          >
            <div className="flex flex-row">
              {/* Image */}
              <div className="relative w-56 shrink-0 min-h-50">
                <Image
                  src={imageUrl}
                  alt={cabin.name}
                  fill
                  className="object-cover"
                  unoptimized
                />
              </div>

              {/* Info */}
              <div className="flex flex-col flex-1 p-5 gap-3">
                <div>
                  <h3 className="text-lg font-semibold text-foreground mb-1">{cabin.name}</h3>
                  <div className="flex items-center gap-1.5 text-sm text-muted-foreground mb-2">
                    <Users className="w-4 h-4" />
                    <span>
                      {cabin.capacity} {cabin.capacity === 1 ? "huésped" : "huéspedes"}
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground line-clamp-3">{cabin.description}</p>
                </div>

                {cabin.amenities?.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {cabin.amenities.slice(0, 4).map((amenity, i) => (
                      <span
                        key={i}
                        className="text-xs bg-secondary text-secondary-foreground px-2 py-0.5 rounded"
                      >
                        {amenity}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Rate row */}
            <div className="border-t border-border px-5 py-3 flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-foreground">Tarifa estándar</p>
                <p className="text-xs text-muted-foreground">
                  {nightCount} {nightCount === 1 ? "noche" : "noches"}
                </p>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-right">
                  <p className="text-lg font-bold text-foreground">{formatCOP(totalPrice)}</p>
                  <p className="text-xs text-muted-foreground">{formatCOP(cabin.basePrice)} / noche</p>
                </div>
                {added ? (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => onRemove(cabin.id)}
                    className="min-w-25"
                  >
                    <Check className="w-4 h-4 mr-1.5" />
                    Añadido
                  </Button>
                ) : (
                  <Button size="sm" onClick={() => onAdd(cabin)} className="min-w-25">
                    <Plus className="w-4 h-4 mr-1.5" />
                    Añadir
                  </Button>
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
