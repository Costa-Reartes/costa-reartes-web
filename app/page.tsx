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
} from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-screen bg-gray-100">
      {/* HEADER */}
      <header className="bg-white border-b">
        <div className="max-w-6xl mx-auto px-4 py-4 flex justify-between items-center">
          {/* Logo + Nombre */}
          <div className="flex items-center gap-3">
            <Image
              src="/images/logo.png"
              alt="Costa Reartes"
              width={40}
              height={40}
              style={{ width: 40, height: 'auto' }}
              className="object-contain"
            />
            <h1 className="text-lg font-semibold">Costa Reartes</h1>
          </div>

          {/* Idioma / Moneda */}
          <div className="flex gap-3 text-sm">
            <button className="border px-3 py-1 rounded">ES</button>
            <button className="border px-3 py-1 rounded">ARS</button>
          </div>
        </div>
      </header>

      {/* HERO + SEARCH */}
      <section className="relative h-[400px] md:h-[500px]">
        <Image
          src="/images/hero.jpg"
          alt="Complejo"
          fill
          className="object-cover"
        />

        <div className="absolute inset-0 bg-black/40" />

        {/* Search Card */}
        <div className="absolute bottom-0 left-0 right-0 translate-y-1/2">
          <div className="max-w-5xl mx-auto px-4">
            <SearchBox />
          </div>
        </div>
      </section>

      {/* CONTENT */}
      <main className="max-w-6xl mx-auto px-4 mt-32 space-y-8">
        {/* INFO */}
        <section className="bg-white rounded-xl p-6 shadow">
          <h2 className="text-xl font-semibold mb-4">
            Información de la propiedad
          </h2>
          <div className="text-gray-600 leading-relaxed space-y-4">
            <p>
              Ubicado en uno de los paisajes más hermosos del Valle de
              Calamuchita, nuestro complejo de cabañas te invita a vivir una
              experiencia única frente al cristalino Río Los Reartes. Un entorno
              natural privilegiado donde la tranquilidad, las vistas
              incomparables y el confort se combinan para brindarte el descanso
              que merecés.
            </p>

            <p>
              Nuestras cabañas, amplias y completamente equipadas, tienen
              capacidad para 2 a 6 personas y están diseñadas para que te
              sientas como en casa. Cuentan con cocina completa (vajilla,
              microondas, heladera y horno), sommier matrimonial, camas
              individuales con colchones de resortes, TV LCD con DirecTV, Wi-Fi
              y caja de seguridad individual.
            </p>

            <p>
              Cada unidad dispone además de cochera cubierta y galería privada
              con parrilla, ideal para disfrutar al aire libre en cualquier
              momento del día.
            </p>

            <p>
              El complejo se extiende sobre una hectárea de parque junto al río,
              ofreciendo múltiples espacios de recreación: piscina con hidrojets
              y sector para niños con vista al río, solárium, juegos infantiles,
              cancha de fútbol, beach volley y mesa de ping pong.
            </p>

            <p>
              Pensando en el confort durante todo el año, las cabañas cuentan
              con calefacción, ventiladores o aire acondicionado según la
              unidad. También ofrecemos servicio de mucama, ropa blanca y
              equipamiento para bebés (cuna, bañera y sillitas altas).
            </p>

            <p>
              La ubicación es ideal para explorar la región: a solo 7 km de
              Villa General Belgrano, 3 km del Lago Los Molinos y cerca de
              destinos como Santa Rosa de Calamuchita, La Cumbrecita y Embalse
              de Río Tercero. Además, podrás disfrutar de excursiones,
              caminatas, cabalgatas, trekking y pesca en los alrededores.
            </p>

            <p>
              Nos encontramos en un punto estratégico para vivir las
              tradicionales fiestas de la zona, como la Fiesta de la Cerveza, el
              Chocolate Alpino y la Masa Vienesa.
            </p>

            <p>
              Te esperamos con una atención personalizada de excelencia, para
              que vivas una estadía inolvidable en contacto con la naturaleza.
            </p>
          </div>
        </section>

        {/* AMENITIES */}
        <section className="bg-white rounded-xl p-6 shadow">
          <h2 className="text-xl font-semibold mb-5">Servicios</h2>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm text-gray-700">
            <div className="flex items-center gap-2.5">
              <Wifi className="w-4 h-4 text-gray-400 shrink-0" />
              <span>Wifi</span>
            </div>
            <div className="flex items-center gap-2.5">
              <Waves className="w-4 h-4 text-gray-400 shrink-0" />
              <span>Piscina con hidrojet</span>
            </div>
            <div className="flex items-center gap-2.5">
              <Car className="w-4 h-4 text-gray-400 shrink-0" />
              <span>Cochera cubierta</span>
            </div>
            <div className="flex items-center gap-2.5">
              <Wind className="w-4 h-4 text-gray-400 shrink-0" />
              <span>Aire acondicionado / Calefacción</span>
            </div>
            <div className="flex items-center gap-2.5">
              <UtensilsCrossed className="w-4 h-4 text-gray-400 shrink-0" />
              <span>Cocina completa</span>
            </div>
            <div className="flex items-center gap-2.5">
              <Flame className="w-4 h-4 text-gray-400 shrink-0" />
              <span>Parrilla privada</span>
            </div>
            <div className="flex items-center gap-2.5">
              <Tv className="w-4 h-4 text-gray-400 shrink-0" />
              <span>TV LCD con DirecTV</span>
            </div>
            <div className="flex items-center gap-2.5">
              <Lock className="w-4 h-4 text-gray-400 shrink-0" />
              <span>Caja de seguridad</span>
            </div>
            <div className="flex items-center gap-2.5">
              <BedDouble className="w-4 h-4 text-gray-400 shrink-0" />
              <span>Ropa blanca incluida</span>
            </div>
            <div className="flex items-center gap-2.5">
              <Shirt className="w-4 h-4 text-gray-400 shrink-0" />
              <span>Servicio de mucama</span>
            </div>
            <div className="flex items-center gap-2.5">
              <Baby className="w-4 h-4 text-gray-400 shrink-0" />
              <span>Equipamiento para bebés</span>
            </div>
            <div className="flex items-center gap-2.5">
              <Dumbbell className="w-4 h-4 text-gray-400 shrink-0" />
              <span>Cancha de fútbol y beach volley</span>
            </div>
            <div className="flex items-center gap-2.5">
              <TreePine className="w-4 h-4 text-gray-400 shrink-0" />
              <span>Parque de 1 hectárea</span>
            </div>
            <div className="flex items-center gap-2.5">
              <Users className="w-4 h-4 text-gray-400 shrink-0" />
              <span>Juegos infantiles</span>
            </div>
          </div>
        </section>

        {/* ADDRESS */}
        <section className="bg-white rounded-xl p-6 shadow grid md:grid-cols-2 gap-6">
          <div>
            <h2 className="text-xl font-semibold mb-4">Dirección y contacto</h2>

            <div className="space-y-3 text-gray-600 text-sm">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-gray-400 shrink-0 mt-0.5" />
                <span>Las Heras y Sáenz Peña, Los Reartes, Córdoba, Argentina</span>
              </div>

              <div className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-gray-400 shrink-0" />
                <a href="tel:+543471525223" className="hover:underline">
                  03471-15525223
                </a>
              </div>

              <div className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-gray-400 shrink-0" />
                <a
                  href="mailto:info@costareartes.com.ar"
                  className="hover:underline"
                >
                  info@costareartes.com.ar
                </a>
              </div>
            </div>
          </div>

          <div className="h-64 rounded-lg overflow-hidden">
            <iframe
              src="https://www.google.com/maps?q=R%C3%ADo%20Los%20Reartes%20Costa%20Reartes&output=embed"
              width="100%"
              height="100%"
              style={{ border: 0 }}
              allowFullScreen
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            ></iframe>
          </div>
        </section>

        {/* CHECKIN */}
        <section className="bg-white rounded-xl p-6 shadow">
          <h2 className="text-xl font-semibold mb-4">
            Políticas de check-in y check-out
          </h2>

          <ul className="text-gray-600 space-y-2 text-sm">
            <li>Check-in: 14:00</li>
            <li>Check-out: 10:00</li>
          </ul>
        </section>

        {/* CANCELATION */}
        <section className="bg-white rounded-xl p-6 shadow">
          <h2 className="text-xl font-semibold mb-4">
            Políticas de cancelación
          </h2>
          <div className="text-gray-600 text-sm space-y-4">
            <p>
              Las siguientes políticas de cancelación aplican a todas las
              reservas realizadas en nuestro complejo:
            </p>

            <ul className="list-disc pl-5 space-y-2">
              <li>
                <span className="font-medium">Reserva y seña:</span> Para
                confirmar la reserva se solicita una seña previa. El saldo
                restante se abona al momento del check-in.
              </li>

              <li>
                <span className="font-medium">Cancelaciones:</span> Las
                cancelaciones podrán realizarse hasta 6 días antes de la fecha
                de ingreso.
              </li>

              <li>
                <span className="font-medium">Reprogramaciones:</span> En caso
                de cancelar dentro del plazo permitido, la reserva podrá
                reprogramarse para otra fecha sujeta a disponibilidad.
              </li>

              <li>
                <span className="font-medium">Seña:</span> La seña abonada no es
                reembolsable en ningún caso.
              </li>

              <li>
                <span className="font-medium">
                  Cancelaciones fuera de término:
                </span>{" "}
                Si la cancelación se realiza fuera del plazo establecido, se
                perderá la seña sin posibilidad de reprogramación.
              </li>

              <li>
                <span className="font-medium">No show:</span> En caso de no
                presentarse el día de ingreso sin aviso previo, la reserva será
                cancelada automáticamente y se perderá la seña.
              </li>
            </ul>

            <p>
              Estas condiciones permiten garantizar la disponibilidad y
              organización del complejo para todos nuestros huéspedes.
            </p>
          </div>{" "}
        </section>

        {/* TERMS */}
        <section className="bg-white rounded-xl p-6 shadow">
          <h2 className="text-xl font-semibold mb-4">Términos y condiciones</h2>

          <div className="text-gray-600 text-sm space-y-4">
            <p>
              Al realizar una reserva en nuestro complejo, el huésped acepta las
              siguientes condiciones:
            </p>

            <ul className="list-disc pl-5 space-y-2">
              <li>
                <span className="font-medium">Conducta del huésped:</span> Se
                espera un comportamiento respetuoso hacia otros huéspedes y las
                instalaciones. El establecimiento se reserva el derecho de
                admisión y permanencia.
              </li>

              <li>
                <span className="font-medium">Responsabilidad por daños:</span>{" "}
                El huésped deberá responder por cualquier daño, pérdida o uso
                indebido de los bienes del complejo.
              </li>

              <li>
                <span className="font-medium">Uso de piscina:</span> La piscina
                está habilitada hasta las 22:00 hs. Su uso es bajo
                responsabilidad de los huéspedes, especialmente en el caso de
                menores.
              </li>

              <li>
                <span className="font-medium">Visitas:</span> No se permite el
                ingreso de visitantes ajenos a la reserva dentro del complejo.
              </li>

              <li>
                <span className="font-medium">Silencio y descanso:</span> Se
                solicita respetar los horarios de descanso, evitando ruidos
                molestos especialmente durante la noche.
              </li>

              <li>
                <span className="font-medium">Check-in / Check-out:</span> Los
                horarios establecidos deben respetarse, salvo acuerdo previo con
                la administración.
              </li>

              <li>
                <span className="font-medium">Mascotas:</span> Consultar
                previamente disponibilidad y condiciones en caso de viajar con
                mascotas.
              </li>

              <li>
                <span className="font-medium">Responsabilidad personal:</span>{" "}
                El complejo no se responsabiliza por la pérdida de objetos
                personales dentro de las cabañas o espacios comunes.
              </li>
            </ul>

            <p>
              Estas normas están pensadas para garantizar una estadía segura,
              tranquila y agradable para todos nuestros huéspedes.
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}
