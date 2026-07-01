"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import {
  X,
  ChevronLeft,
  ChevronRight,
  Users,
  UtensilsCrossed,
  ChefHat,
  Flame,
  Car,
  Lock,
  Tv,
  Thermometer,
  Wind,
  Sun,
  Zap,
  Snowflake,
  Wifi,
  Check,
  Plus,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Cabin } from "@/common/types";
import { formatARS } from "@/common/helpers";

interface CabinDetailModalProps {
  cabin: Cabin;
  nightCount: number;
  isInCart: boolean;
  onAdd: () => void;
  onRemove: () => void;
  onClose: () => void;
}

const AMENITY_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  "Vajilla completa": UtensilsCrossed,
  "Cocina 4 hornallas": ChefHat,
  "Heladera con freezer": Snowflake,
  "Microondas": Zap,
  "Asador individual": Flame,
  "Horno a gas": Flame,
  "Cochera cubierta": Car,
  "Caja de seguridad": Lock,
  "DirecTV": Tv,
  "Calefacción tiro balanceado": Thermometer,
  "Ventiladores": Wind,
  "Terraza con vista al río": Sun,
  "Aire acondicionado": Wind,
  "WiFi": Wifi,
};

function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
    </svg>
  );
}

export function CabinDetailModal({
  cabin,
  nightCount,
  isInCart,
  onAdd,
  onRemove,
  onClose,
}: CabinDetailModalProps) {
  const [currentImage, setCurrentImage] = useState(0);
  const touchStartX = useRef<number | null>(null);
  const images = cabin.images?.length ? cabin.images : ["/images/placeholder.jpg"];
  const price = Number(cabin.price) || 0;
  const totalPrice = cabin.total ?? price * nightCount;
  const avgNightlyPrice = nightCount > 0 ? totalPrice / nightCount : price;

  const prev = useCallback(
    () => setCurrentImage((i) => (i - 1 + images.length) % images.length),
    [images.length],
  );
  const next = useCallback(
    () => setCurrentImage((i) => (i + 1) % images.length),
    [images.length],
  );

  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  }, []);

  const handleTouchEnd = useCallback(
    (e: React.TouchEvent) => {
      if (touchStartX.current === null) return;
      const delta = touchStartX.current - e.changedTouches[0].clientX;
      if (Math.abs(delta) > 44) delta > 0 ? next() : prev();
      touchStartX.current = null;
    },
    [next, prev],
  );

  useEffect(() => {
    const saved = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft") prev();
      if (e.key === "ArrowRight") next();
    }
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = saved;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose, prev, next]);

  // JSX snippets reused in both mobile and desktop carousels
  const imageSlides = images.map((src, i) => (
    <Image
      key={`${src}-${i}`}
      src={src}
      alt={`${cabin.name} – imagen ${i + 1}`}
      fill
      className={`object-cover transition-opacity duration-500 ${
        i === currentImage ? "opacity-100" : "opacity-0 pointer-events-none"
      }`}
      unoptimized
    />
  ));

  const dotIndicators = images.length > 1 ? (
    <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5 z-10">
      {images.map((_, i) => (
        <button
          key={i}
          onClick={() => setCurrentImage(i)}
          className={`rounded-full transition-all duration-200 cursor-pointer ${
            i === currentImage
              ? "w-5 h-1.5 bg-white"
              : "w-1.5 h-1.5 bg-white/50 hover:bg-white/80"
          }`}
          aria-label={`Imagen ${i + 1}`}
        />
      ))}
    </div>
  ) : null;

  const modal = (
    <div
      className="fixed inset-0 z-100 flex items-end md:items-center justify-center p-0 md:p-6"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm animate-in fade-in-0 duration-200"
        onClick={onClose}
      />

      {/* ── Sheet ── */}
      <div
        className="relative z-10 bg-white w-full md:max-w-2xl flex flex-col
          rounded-t-3xl md:rounded-2xl shadow-2xl overflow-hidden
          max-h-[95dvh] md:max-h-[88vh]
          animate-in slide-in-from-bottom-8 duration-300 ease-out"
      >

        {/* ╔══════════════════════════════════════╗
            ║  MOBILE-ONLY: fixed header inside    ║
            ╚══════════════════════════════════════╝
            Image lives in the scroll area so it
            doesn't steal viewport height.
            Close button is always reachable here. */}
        <div className="md:hidden shrink-0">
          {/* Drag handle */}
          <div className="flex justify-center pt-3 pb-2">
            <div className="w-10 h-1 rounded-full bg-black/10" />
          </div>
          {/* Header row: [X] — Name — [N pers] */}
          <div className="flex items-center px-3 pb-3 gap-2">
            <button
              onClick={onClose}
              className="w-11 h-11 rounded-full bg-muted/70 hover:bg-muted active:scale-90 flex items-center justify-center text-foreground transition-all shrink-0 cursor-pointer"
              aria-label="Cerrar"
            >
              <X className="w-4.5 h-4.5" />
            </button>
            <h2 className="flex-1 text-sm font-semibold text-foreground text-center truncate px-1">
              {cabin.name}
            </h2>
            <div className="w-11 flex items-center justify-end gap-0.5 text-xs font-medium text-muted-foreground shrink-0">
              <Users className="w-3.5 h-3.5" />
              <span>{cabin.capacity}</span>
            </div>
          </div>
          <div className="h-px bg-border/50 mx-0" />
        </div>

        {/* ╔══════════════════════════════════════╗
            ║  DESKTOP-ONLY: image fixed above     ║
            ║  the scroll area (classic dialog     ║
            ║  layout — image is prominent)        ║
            ╚══════════════════════════════════════╝ */}
        <div
          className="hidden md:block relative shrink-0 w-full aspect-video overflow-hidden bg-muted"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          {imageSlides}
          {dotIndicators}

          {images.length > 1 && (
            <>
              <button
                onClick={prev}
                className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/40 hover:bg-black/70 backdrop-blur-sm flex items-center justify-center text-white transition-all hover:scale-110 cursor-pointer"
                aria-label="Imagen anterior"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                onClick={next}
                className="absolute right-14 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/40 hover:bg-black/70 backdrop-blur-sm flex items-center justify-center text-white transition-all hover:scale-110 cursor-pointer"
                aria-label="Imagen siguiente"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </>
          )}

          {/* Desktop close button — overlaid on image */}
          <button
            onClick={onClose}
            className="absolute top-3 right-3 w-9 h-9 rounded-full bg-black/40 hover:bg-black/70 backdrop-blur-sm flex items-center justify-center text-white transition-all hover:scale-110 cursor-pointer"
            aria-label="Cerrar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* ── Scrollable body ── */}
        <div className="flex-1 overflow-y-auto overscroll-contain">

          {/* ── MOBILE carousel — scrolls with content ── */}
          <div
            className="md:hidden relative w-full aspect-video overflow-hidden bg-muted touch-pan-y select-none"
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
          >
            {imageSlides}
            {dotIndicators}

            {/* Image counter badge — visible affordance for multi-image */}
            {images.length > 1 && (
              <div className="absolute top-3 right-3 bg-black/50 backdrop-blur-sm text-white text-xs font-medium px-2.5 py-1 rounded-full">
                {currentImage + 1} / {images.length}
              </div>
            )}
          </div>

          {/* ── Content sections ── */}
          <div className="px-4 pt-4 pb-8 md:px-6 md:pt-5 md:pb-6 space-y-4 md:space-y-5">

            {/* Header info */}
            <div>
              {/* Mobile: compact price row (name is in fixed header above) */}
              <div className="md:hidden flex items-center justify-between gap-3">
                <div className="flex items-baseline gap-1">
                  <span className="text-xl font-bold text-foreground">{formatARS(avgNightlyPrice)}</span>
                  <span className="text-sm text-muted-foreground">/ noche</span>
                </div>
                <p className="text-xs text-muted-foreground text-right shrink-0">
                  {nightCount} {nightCount === 1 ? "noche" : "noches"}<br />
                  <strong className="text-foreground font-semibold">{formatARS(totalPrice)}</strong> total
                </p>
              </div>

              {/* Desktop: full name + capacity + price */}
              <div className="hidden md:block">
                <div className="flex items-start justify-between gap-3 mb-2">
                  <h2 className="text-xl font-bold text-foreground leading-tight">{cabin.name}</h2>
                  <div className="flex items-center gap-1.5 shrink-0 bg-secondary text-secondary-foreground px-2.5 py-1 rounded-full text-xs font-medium">
                    <Users className="w-3 h-3" />
                    <span>{cabin.capacity} {cabin.capacity === 1 ? "persona" : "personas"}</span>
                  </div>
                </div>
                <div className="flex items-baseline gap-1.5">
                  <span className="text-2xl font-bold text-foreground">{formatARS(avgNightlyPrice)}</span>
                  <span className="text-sm text-muted-foreground">/ noche</span>
                </div>
              </div>
            </div>

            <hr className="border-border" />

            {/* Description */}
            <div>
              <h3 className="text-xs font-semibold text-foreground uppercase tracking-widest mb-2.5">
                Descripción
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {cabin.description}
              </p>
            </div>

            {/* Amenities */}
            {cabin.amenities?.length > 0 && (
              <>
                <hr className="border-border" />
                <div>
                  <h3 className="text-xs font-semibold text-foreground uppercase tracking-widest mb-3">
                    Comodidades
                  </h3>
                  <div className="grid grid-cols-2 gap-x-4 gap-y-3.5">
                    {cabin.amenities.map((amenity, i) => {
                      const Icon = AMENITY_ICONS[amenity];
                      return (
                        <div key={i} className="flex items-center gap-2.5 text-sm text-foreground">
                          {Icon ? (
                            <Icon className="w-4 h-4 text-primary shrink-0" />
                          ) : (
                            <div className="w-4 h-4 rounded-full border-2 border-primary/30 shrink-0" />
                          )}
                          <span className="leading-snug">{amenity}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </>
            )}

            {/* Price breakdown */}
            <hr className="border-border" />
            <div>
              <h3 className="text-xs font-semibold text-foreground uppercase tracking-widest mb-3">
                Detalle de precio
              </h3>
              <div className="bg-secondary/40 rounded-xl p-4 space-y-2.5 text-sm">
                <div className="flex justify-between text-muted-foreground">
                  <span>
                    {formatARS(avgNightlyPrice)} × {nightCount}{" "}
                    {nightCount === 1 ? "noche" : "noches"}
                  </span>
                  <span className="font-medium text-foreground">{formatARS(totalPrice)}</span>
                </div>
                <div className="flex justify-between text-muted-foreground">
                  <span>Impuestos y tasas</span>
                  <span className="font-medium text-foreground">{formatARS(0)}</span>
                </div>
                <hr className="border-border" />
                <div className="flex justify-between font-semibold text-foreground">
                  <span>Total</span>
                  <span>{formatARS(totalPrice)}</span>
                </div>
              </div>
            </div>

          </div>
        </div>

        {/* ── Sticky footer: CTAs ── */}
        <div
          className="shrink-0 border-t border-border bg-white px-4 md:px-5 pt-3"
          style={{ paddingBottom: "max(env(safe-area-inset-bottom), 12px)" }}
        >
          <div className="flex gap-2.5">
            {isInCart ? (
              <Button variant="outline" className="flex-1 h-12" onClick={onRemove}>
                <Check className="w-4 h-4 mr-2" />
                Añadido
              </Button>
            ) : (
              <Button className="flex-1 h-12" onClick={onAdd}>
                <Plus className="w-4 h-4 mr-2" />
                Añadir a la reserva
              </Button>
            )}
            <a
              href="https://wa.me/5493471525223"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 w-12 md:w-auto md:px-5 h-12 rounded-xl text-sm font-semibold text-white bg-[#25D366] hover:bg-[#20c05c] active:scale-95 transition-all shrink-0"
              aria-label="Consultar por WhatsApp"
            >
              <WhatsAppIcon className="w-4 h-4 shrink-0" />
              <span className="hidden md:inline">Consultar</span>
            </a>
          </div>
        </div>

      </div>
    </div>
  );

  return createPortal(modal, document.body);
}
