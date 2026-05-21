"use client";

import SearchBox from "@/components/search-box";
import Image from "next/image";
import {
  Wifi,
  Waves,
  Car,
  Wind,
  UtensilsCrossed,
  Flame,
  Tv,
  Lock,
  BedDouble,
  Baby,
  Shirt,
  MapPin,
  Phone,
  Mail,
  Dumbbell,
  TreePine,
  Users,
  Clock,
  ChevronDown,
} from "lucide-react";

const AMENITIES = [
  { icon: Wifi, label: "Wifi" },
  { icon: Waves, label: "Piscina con hidrojet" },
  { icon: Car, label: "Cochera cubierta" },
  { icon: Wind, label: "Aire acond. / Calefacción" },
  { icon: UtensilsCrossed, label: "Cocina completa" },
  { icon: Flame, label: "Parrilla privada" },
  { icon: Tv, label: "TV LCD con DirecTV" },
  { icon: Lock, label: "Caja de seguridad" },
  { icon: BedDouble, label: "Ropa blanca incluida" },
  { icon: Shirt, label: "Servicio de mucama" },
  { icon: Baby, label: "Equipamiento para bebés" },
  { icon: Dumbbell, label: "Fútbol y beach volley" },
  { icon: TreePine, label: "Parque de 1 hectárea" },
  { icon: Users, label: "Juegos infantiles" },
];

function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
    </svg>
  );
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <div className="mb-8">
      <h2 className="text-2xl font-bold text-foreground tracking-tight">{children}</h2>
      <div className="mt-2 w-10 h-0.5 bg-primary rounded-full" />
    </div>
  );
}

export default function Home() {
  return (
    <div className="min-h-screen bg-[oklch(0.97_0.006_95)]">
      {/* ── HEADER ───────────────────────────────────────────────────────── */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-md border-b border-white/60 shadow-sm">
        <div className="max-w-6xl mx-auto px-5 py-3.5 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl overflow-hidden bg-primary/10 flex items-center justify-center shrink-0">
              <Image
                src="/images/logo.png"
                alt="Costa Reartes"
                width={36}
                height={36}
                style={{ width: 36, height: "auto" }}
                className="object-contain"
              />
            </div>
            <div>
              <p className="text-sm font-bold text-foreground leading-tight">Costa Reartes</p>
              <p className="text-[10px] text-muted-foreground leading-tight">Los Reartes, Córdoba</p>
            </div>
          </div>

          <nav className="flex items-center gap-2">
            <a
              href="#info"
              className="hidden md:block text-xs font-medium text-muted-foreground hover:text-foreground transition-colors px-3 py-1.5 rounded-lg hover:bg-muted"
            >
              Servicios
            </a>
            <a
              href="#contacto"
              className="hidden md:block text-xs font-medium text-muted-foreground hover:text-foreground transition-colors px-3 py-1.5 rounded-lg hover:bg-muted"
            >
              Contacto
            </a>
            <a
              href="https://wa.me/5493471525223"
              target="_blank"
              rel="noopener noreferrer"
              className={[
                "ml-2 flex items-center gap-2 px-4 py-2 rounded-xl",
                "text-xs font-semibold text-white",
                "bg-[#25D366] hover:bg-[#20c05c] active:scale-95",
                "shadow-sm shadow-[#25D366]/30 hover:shadow-md hover:shadow-[#25D366]/25",
                "transition-all duration-150",
              ].join(" ")}
            >
              <WhatsAppIcon className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden sm:inline">WhatsApp</span>
            </a>
          </nav>
        </div>
      </header>

      {/* ── HERO ─────────────────────────────────────────────────────────── */}
      <section className="relative h-svh min-h-145 max-h-205">
        <Image
          src="/images/hero.jpg"
          alt="Complejo Costa Reartes"
          fill
          priority
          className="object-cover"
        />
        {/* Layered gradient overlay */}
        <div className="absolute inset-0 bg-linear-to-b from-black/20 via-black/30 to-black/65" />

        {/* Hero copy */}
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-5 pt-16 pb-48">
          <div className="inline-flex items-center gap-2 bg-white/15 backdrop-blur-sm text-white/90 text-xs font-semibold px-4 py-1.5 rounded-full border border-white/25 mb-5 tracking-wide uppercase">
            <MapPin className="w-3.5 h-3.5" />
            Los Reartes, Valle de Calamuchita
          </div>
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold text-white leading-[1.1] tracking-tight mb-5 drop-shadow-lg max-w-2xl">
            Tu refugio frente al río
          </h1>
          <p className="text-white/80 text-base sm:text-lg max-w-md leading-relaxed mb-2 drop-shadow">
            11 cabañas equipadas, piscina con hidrojets y una hectárea de parque natural en Córdoba.
          </p>
        </div>

        {/* Search card — anchored at bottom */}
        <div className="absolute bottom-0 left-0 right-0 px-4 pb-10">
          <div className="max-w-3xl mx-auto">
            <p className="text-center text-white/70 text-xs font-medium mb-3 tracking-wide uppercase">
              Verificá disponibilidad
            </p>
            <SearchBox />
          </div>
        </div>

        {/* Scroll hint */}
        <div className="absolute bottom-5 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1 text-white/40 animate-bounce">
          <ChevronDown className="w-5 h-5" />
        </div>
      </section>

      {/* ── MAIN CONTENT ─────────────────────────────────────────────────── */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-20 space-y-16">

        {/* PROPERTY INFO */}
        <section id="info" className="scroll-mt-20">
          <div className="grid md:grid-cols-2 gap-10 items-center">
            <div>
              <SectionTitle>Bienvenidos a Costa Reartes</SectionTitle>
              <div className="space-y-4 text-[15px] text-muted-foreground leading-relaxed">
                <p>
                  Ubicado en uno de los paisajes más hermosos del Valle de Calamuchita, nuestro
                  complejo te invita a vivir una experiencia única frente al cristalino Río Los
                  Reartes. Un entorno natural privilegiado donde la tranquilidad y el confort se
                  combinan para darte el descanso que merecés.
                </p>
                <p>
                  Nuestras 11 cabañas, amplias y completamente equipadas, tienen capacidad para 2
                  a 6 personas. Cocina completa, sommier matrimonial, TV con DirecTV, Wi-Fi y caja
                  de seguridad individual.
                </p>
                <p>
                  Cada unidad tiene cochera cubierta y galería privada con parrilla. El complejo
                  extiende sobre una hectárea con piscina, solárium, juegos infantiles, fútbol,
                  beach volley y ping pong.
                </p>
              </div>

              <div className="grid grid-cols-3 gap-4 mt-8">
                {[
                  { value: "11", label: "Cabañas" },
                  { value: "1 ha", label: "De parque" },
                  { value: "2–6", label: "Personas" },
                ].map(({ value, label }) => (
                  <div
                    key={label}
                    className="bg-white rounded-xl p-4 text-center border border-border shadow-sm"
                  >
                    <p className="text-2xl font-extrabold text-primary">{value}</p>
                    <p className="text-xs text-muted-foreground mt-1">{label}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {["/images/costa-reartes-3.jpeg", "/images/costa-reartes-2.jpeg", "/images/costa-reartes-5.jpeg", "/images/costa-reartes-4.jpeg",].map(
                (src, i) => (
                  <div
                    key={src}
                    className={`relative overflow-hidden rounded-2xl bg-muted ${
                      i === 0 ? "col-span-2 h-52" : "h-36"
                    }`}
                  >
                    <Image
                      src={src}
                      alt={`Cabaña ${i + 1}`}
                      fill
                      className="object-cover hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                ),
              )}
            </div>
          </div>
        </section>

        {/* AMENITIES */}
        <section>
          <SectionTitle>Servicios e instalaciones</SectionTitle>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            {AMENITIES.map(({ icon: Icon, label }) => (
              <div
                key={label}
                className="flex items-center gap-3 bg-white rounded-xl px-4 py-3.5 border border-border shadow-sm hover:border-primary/30 hover:shadow-md transition-all group"
              >
                <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center shrink-0 group-hover:bg-primary/20 transition-colors">
                  <Icon className="w-4 h-4 text-primary" />
                </div>
                <span className="text-sm font-medium text-foreground leading-tight">{label}</span>
              </div>
            ))}
          </div>
        </section>

        {/* CHECK-IN / POLICIES */}
        <section className="grid md:grid-cols-2 gap-6">
          <div className="bg-white rounded-2xl p-7 border border-border shadow-sm">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center">
                <Clock className="w-4.5 h-4.5 text-primary" />
              </div>
              <h2 className="text-lg font-bold">Check-in & check-out</h2>
            </div>
            <div className="space-y-3">
              {[
                { label: "Check-in", time: "14:00 hs", note: "Recepción con llave" },
                { label: "Check-out", time: "10:00 hs", note: "Horario máximo de salida" },
              ].map(({ label, time, note }) => (
                <div
                  key={label}
                  className="flex items-center justify-between py-3 border-b border-border last:border-0"
                >
                  <div>
                    <p className="text-sm font-semibold text-foreground">{label}</p>
                    <p className="text-xs text-muted-foreground">{note}</p>
                  </div>
                  <span className="text-lg font-bold text-primary">{time}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-2xl p-7 border border-border shadow-sm">
            <h2 className="text-lg font-bold mb-5">Políticas de cancelación</h2>
            <ul className="space-y-3 text-sm text-muted-foreground">
              {[
                { bold: "Seña:", text: "Requerida para confirmar la reserva. No reembolsable." },
                { bold: "Cancelación:", text: "Hasta 6 días antes del ingreso." },
                { bold: "Reprogramación:", text: "Posible dentro del plazo, sujeto a disponibilidad." },
                { bold: "No show:", text: "Reserva cancelada automáticamente con pérdida de seña." },
              ].map(({ bold, text }) => (
                <li key={bold} className="flex gap-2 items-start">
                  <span className="w-1.5 h-1.5 rounded-full bg-primary mt-2 shrink-0" />
                  <p>
                    <span className="font-semibold text-foreground">{bold}</span> {text}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* TERMS */}
        <section className="bg-white rounded-2xl p-7 border border-border shadow-sm">
          <h2 className="text-lg font-bold mb-5">Términos y condiciones</h2>
          <div className="grid sm:grid-cols-2 gap-3 text-sm text-muted-foreground">
            {[
              { bold: "Conducta:", text: "Se espera un comportamiento respetuoso. El establecimiento se reserva el derecho de admisión." },
              { bold: "Daños:", text: "El huésped responde por daños, pérdidas o uso indebido de las instalaciones." },
              { bold: "Piscina:", text: "Habilitada hasta las 22:00 hs. Uso bajo responsabilidad del huésped." },
              { bold: "Visitas:", text: "No se permite el ingreso de personas ajenas a la reserva." },
              { bold: "Silencio:", text: "Respetar horarios de descanso, especialmente durante la noche." },
              { bold: "Mascotas:", text: "Consultar previamente disponibilidad y condiciones." },
            ].map(({ bold, text }) => (
              <div key={bold} className="flex gap-2 items-start py-2">
                <span className="w-1.5 h-1.5 rounded-full bg-accent mt-2 shrink-0" />
                <p>
                  <span className="font-semibold text-foreground">{bold}</span> {text}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* CONTACT + MAP */}
        <section id="contacto" className="scroll-mt-20">
          <SectionTitle>Dirección y contacto</SectionTitle>
          <div className="grid md:grid-cols-2 gap-8 items-start">
            <div className="bg-white rounded-2xl p-7 border border-border shadow-sm space-y-5">
              <div className="flex items-start gap-4">
                <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center shrink-0 mt-0.5">
                  <MapPin className="w-4 h-4 text-primary" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-0.5">
                    Dirección
                  </p>
                  <p className="text-sm font-medium text-foreground">
                    Las Heras y Sáenz Peña
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Los Reartes, Córdoba, Argentina
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                  <Phone className="w-4 h-4 text-primary" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-0.5">
                    Teléfono
                  </p>
                  <a
                    href="tel:+543471525223"
                    className="text-sm font-medium text-foreground hover:text-primary transition-colors"
                  >
                    03471-15525223
                  </a>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                  <Mail className="w-4 h-4 text-primary" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-0.5">
                    Email
                  </p>
                  <a
                    href="mailto:info@costareartes.com.ar"
                    className="text-sm font-medium text-foreground hover:text-primary transition-colors"
                  >
                    info@costareartes.com.ar
                  </a>
                </div>
              </div>

              <div className="pt-2 border-t border-border">
                <p className="text-xs text-muted-foreground leading-relaxed">
                  A solo <strong className="text-foreground">7 km</strong> de Villa General Belgrano,
                  cerca del Lago Los Molinos, La Cumbrecita y Santa Rosa de Calamuchita.
                </p>
              </div>
            </div>

            <div className="h-72 md:h-full min-h-64 rounded-2xl overflow-hidden border border-border shadow-sm">
              <iframe
                src="https://www.google.com/maps?q=R%C3%ADo%20Los%20Reartes%20Costa%20Reartes&output=embed"
                width="100%"
                height="100%"
                style={{ border: 0 }}
                allowFullScreen
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>
        </section>
      </main>

      {/* ── FOOTER ───────────────────────────────────────────────────────── */}
      <footer className="border-t border-border bg-white mt-8">
        <div className="max-w-6xl mx-auto px-5 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-md overflow-hidden">
              <Image src="/images/logo.png" alt="Costa Reartes" width={24} height={24} />
            </div>
            <span className="font-semibold text-foreground">Costa Reartes</span>
            <span>· Los Reartes, Córdoba</span>
          </div>
          <p>© {new Date().getFullYear()} Todos los derechos reservados.</p>
        </div>
      </footer>
    </div>
  );
}
