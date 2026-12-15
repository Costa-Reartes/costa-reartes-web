"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import {
  AlertCircle,
  ArrowDownToLine,
  BadgeCheck,
  CalendarDays,
  Clock3,
  Globe,
  Instagram,
  MapPin,
  MessageCircle,
  Phone,
  Sparkles,
  Users,
} from "lucide-react";
import { getBackendUrl } from "@/lib/config";

type VoucherSettings = {
  checkInTime: string;
  checkOutTime: string;
  services: string;
  rules: string;
  contactPhone: string;
  address: string;
  instagram: string;
  website: string;
};

type PublicVoucherDetails = {
  guestName: string;
  guestFirstName: string;
  status: "CONFIRMED";
  checkIn: string;
  checkOut: string;
  nights: number;
  cabin: {
    name: string;
    capacity: number;
    description: string | null;
    amenities: string[];
  };
  guestsCount: number;
  totalAmount: number;
  deposit: number;
  balance: number;
  settings: VoucherSettings;
};

type LoadState = "loading" | "ready" | "not-found" | "error";

const MAPS_URL =
  "https://www.google.com/maps/search/?api=1&query=Costa%20Reartes%2C%20Los%20Reartes%2C%20C%C3%B3rdoba%2C%20Argentina";
const WHATSAPP_URL = "https://wa.me/5493471525223";

function responseFileName(disposition: string | null): string {
  const match = disposition?.match(/filename="?([^";\r\n]+)"?/i);
  return match?.[1] ?? "Voucher_Costa_Reartes.pdf";
}

async function responseError(response: Response): Promise<string> {
  const body: unknown = await response.json().catch(() => null);
  if (typeof body === "object" && body !== null && "message" in body) {
    const message = body.message;
    if (typeof message === "string") return message;
    if (Array.isArray(message)) {
      return message.filter((value) => typeof value === "string").join(". ");
    }
  }
  return "No pudimos cargar el pase. Intentá nuevamente en unos minutos.";
}

function formatDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Fecha a confirmar";
  return new Intl.DateTimeFormat("es-AR", {
    timeZone: "UTC",
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

function formatCurrency(value: number): string {
  return new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 0,
  }).format(value);
}

function lines(value: string): string[] {
  return value
    .split(/\r?\n/)
    .map((item) => item.trim().replace(/^[•\-*]\s*/, ""))
    .filter(Boolean);
}

function websiteUrl(value: string): string | undefined {
  const trimmed = value.trim();
  if (!trimmed) return undefined;
  const candidate = /^https?:\/\//i.test(trimmed)
    ? trimmed
    : `https://${trimmed}`;
  try {
    const url = new URL(candidate);
    return url.protocol === "https:" || url.protocol === "http:"
      ? url.toString()
      : undefined;
  } catch {
    return undefined;
  }
}

function instagramUrl(value: string): string | undefined {
  const trimmed = value.trim();
  if (!trimmed) return undefined;
  if (/^https:\/\/(www\.)?instagram\.com\//i.test(trimmed)) return trimmed;
  const handle = trimmed
    .replace(/^@/, "")
    .replace(/^(www\.)?instagram\.com\//i, "")
    .replace(/^\/+|\/+$/g, "");
  return handle
    ? `https://www.instagram.com/${encodeURIComponent(handle)}/`
    : undefined;
}

function DetailCard({
  icon,
  eyebrow,
  title,
  children,
}: {
  icon: React.ReactNode;
  eyebrow: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-3xl border border-[#E9E3D7] bg-white p-5 shadow-[0_12px_34px_-28px_rgba(54,73,58,0.42)] sm:p-7">
      <div className="mb-5 flex items-center gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#EEF3ED] text-[#3E6B55]">
          {icon}
        </div>
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#829083]">
            {eyebrow}
          </p>
          <h2 className="mt-0.5 text-lg font-semibold tracking-tight text-[#28342D]">
            {title}
          </h2>
        </div>
      </div>
      {children}
    </section>
  );
}

function QuickActions({
  onDownload,
  downloading,
}: {
  onDownload: () => void;
  downloading: boolean;
}) {
  return (
    <div className="grid gap-2 sm:grid-cols-[1.25fr_1fr_1fr]">
      <button
        type="button"
        onClick={onDownload}
        disabled={downloading}
        className="inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-[#3E6B55] px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#315640] disabled:cursor-wait disabled:opacity-70"
      >
        <ArrowDownToLine className="h-4 w-4" />
        {downloading ? "Preparando PDF…" : "Descargar Voucher PDF"}
      </button>
      <a
        href={MAPS_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl border border-[#DDE6DC] bg-white px-4 py-3 text-sm font-semibold text-[#3E6B55] transition hover:bg-[#F4F7F2]"
      >
        <MapPin className="h-4 w-4" />
        Cómo llegar
      </a>
      <a
        href={WHATSAPP_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl border border-[#DDE6DC] bg-white px-4 py-3 text-sm font-semibold text-[#3E6B55] transition hover:bg-[#F4F7F2]"
      >
        <MessageCircle className="h-4 w-4" />
        WhatsApp
      </a>
    </div>
  );
}

function ContactLink({
  icon,
  label,
  value,
  href,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  href?: string;
}) {
  const content = (
    <>
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/10 text-[#E4EBDD]">
        {icon}
      </span>
      <span className="min-w-0">
        <span className="block text-[10px] font-semibold uppercase tracking-[0.14em] text-white/55">
          {label}
        </span>
        <span className="mt-0.5 block break-words text-sm font-medium text-white">
          {value}
        </span>
      </span>
    </>
  );

  return href ? (
    <a
      href={href}
      target={href.startsWith("http") ? "_blank" : undefined}
      rel={href.startsWith("http") ? "noopener noreferrer" : undefined}
      className="flex min-w-0 items-center gap-3 rounded-2xl p-2 transition hover:bg-white/5"
    >
      {content}
    </a>
  ) : (
    <div className="flex min-w-0 items-center gap-3 rounded-2xl p-2">
      {content}
    </div>
  );
}

export function PublicVoucherViewer({ token }: { token: string }) {
  const [details, setDetails] = useState<PublicVoucherDetails | null>(null);
  const [backendUrl, setBackendUrl] = useState<string | null>(null);
  const [loadState, setLoadState] = useState<LoadState>("loading");
  const [downloading, setDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function loadDetails() {
      try {
        const baseUrl = (await getBackendUrl()).replace(/\/+$/, "");
        if (!baseUrl) throw new Error("No se pudo conectar con el servidor.");

        const response = await fetch(
          `${baseUrl}/vouchers/${encodeURIComponent(token)}/details`,
          { cache: "no-store", credentials: "omit" },
        );
        if (response.status === 404) {
          if (active) setLoadState("not-found");
          return;
        }
        if (!response.ok) throw new Error(await responseError(response));

        const result = (await response.json()) as PublicVoucherDetails;
        if (active) {
          setBackendUrl(baseUrl);
          setDetails(result);
          setLoadState("ready");
        }
      } catch {
        if (active) setLoadState("error");
      }
    }

    void loadDetails();
    return () => {
      active = false;
    };
  }, [token]);

  async function downloadVoucher() {
    if (!backendUrl || downloading) return;
    setDownloading(true);
    setDownloadError(null);
    try {
      const response = await fetch(
        `${backendUrl}/vouchers/${encodeURIComponent(token)}?download=1`,
        { cache: "no-store", credentials: "omit" },
      );
      if (!response.ok) throw new Error(await responseError(response));

      const blob = await response.blob();
      if (!blob.type.toLowerCase().includes("application/pdf")) {
        throw new Error("El servidor no devolvió un voucher PDF válido.");
      }
      const objectUrl = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = objectUrl;
      link.download = responseFileName(
        response.headers.get("content-disposition"),
      );
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
    } catch (reason) {
      setDownloadError(
        reason instanceof Error
          ? reason.message
          : "No se pudo descargar el voucher.",
      );
    } finally {
      setDownloading(false);
    }
  }

  if (loadState !== "ready" || !details) {
    const missing = loadState === "not-found";
    const loading = loadState === "loading";
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F7F4EC] px-4 py-10">
        <section
          role={loading ? "status" : "alert"}
          className="w-full max-w-md rounded-3xl border border-[#E9E3D7] bg-white p-7 text-center shadow-sm sm:p-9"
        >
          <Image
            src="/images/logo.png"
            alt="Costa Reartes"
            width={64}
            height={64}
            className="mx-auto h-16 w-16 object-contain"
          />
          {loading ? (
            <p className="mt-5 text-sm text-[#69766C]">
              Preparando tu pase de estadía…
            </p>
          ) : (
            <>
              <AlertCircle className="mx-auto mt-5 h-8 w-8 text-[#A36B4F]" />
              <h1 className="mt-3 text-xl font-semibold text-[#28342D]">
                {missing
                  ? "Este pase no está disponible"
                  : "No pudimos abrir tu pase"}
              </h1>
              <p className="mt-2 text-sm leading-6 text-[#69766C]">
                {missing
                  ? "El enlace puede ser incorrecto o la reserva ya no está vigente. Escribinos y te ayudamos."
                  : "Revisá tu conexión e intentá nuevamente. Si el problema continúa, estamos para ayudarte."}
              </p>
              <a
                href={WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-6 inline-flex min-h-11 items-center justify-center gap-2 rounded-2xl bg-[#3E6B55] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#315640]"
              >
                <MessageCircle className="h-4 w-4" />
                Contactar a Administración
              </a>
            </>
          )}
          <p className="mt-6 text-xs text-[#8A938A]">
            Costa Reartes · Los Reartes, Córdoba
          </p>
        </section>
      </main>
    );
  }

  const services = lines(details.settings.services);
  const rules = lines(details.settings.rules);
  const siteUrl = websiteUrl(details.settings.website);
  const socialUrl = instagramUrl(details.settings.instagram);
  const phoneHref = details.settings.contactPhone.replace(/[^\d+]/g, "");

  return (
    <main className="min-h-screen overflow-hidden bg-[#F7F4EC] px-4 py-5 text-[#28342D] sm:px-6 sm:py-9">
      <div className="pointer-events-none fixed -left-24 top-24 h-64 w-64 rounded-full bg-[#E5EBDD]/70 blur-3xl" />
      <div className="pointer-events-none fixed -right-28 bottom-20 h-72 w-72 rounded-full bg-[#EFE4D1]/60 blur-3xl" />

      <div className="relative mx-auto flex max-w-3xl flex-col gap-4 sm:gap-5">
        <header className="flex items-center justify-between rounded-3xl border border-[#E9E3D7] bg-white/90 px-4 py-3 shadow-sm sm:px-6">
          <div className="flex items-center gap-3">
            <Image
              src="/images/logo.png"
              alt="Costa Reartes"
              width={48}
              height={48}
              className="h-12 w-12 object-contain"
              priority
            />
            <div>
              <p className="text-sm font-bold tracking-tight text-[#2F4938]">
                Costa Reartes
              </p>
              <p className="text-xs text-[#7B857B]">Los Reartes · Córdoba</p>
            </div>
          </div>
          <span className="hidden items-center gap-1.5 rounded-full bg-[#EDF4EB] px-3 py-1.5 text-xs font-semibold text-[#3E6B55] sm:inline-flex">
            <BadgeCheck className="h-4 w-4" />
            Pase digital
          </span>
        </header>

        <section className="relative overflow-hidden rounded-[2rem] bg-[#355B46] px-5 py-7 text-white shadow-[0_22px_55px_-35px_rgba(34,58,42,0.8)] sm:px-8 sm:py-9">
          <div className="absolute -right-10 -top-14 h-48 w-48 rounded-full border border-white/10" />
          <div className="absolute -right-1 top-5 h-28 w-28 rounded-full border border-white/10" />
          <div className="relative">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-medium text-white/90">
              <BadgeCheck className="h-4 w-4 text-[#D8E6CB]" />
              {details.status === "CONFIRMED"
                ? "Reserva confirmada"
                : "Estado de reserva"}
            </div>
            <p className="mt-5 text-xs font-semibold uppercase tracking-[0.2em] text-[#D0DDCE]">
              Tu pase de estadía
            </p>
            <h1 className="mt-2 max-w-xl text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">
              ¡Te esperamos, {details.guestFirstName}!
            </h1>
            <p className="mt-3 max-w-lg text-sm leading-6 text-white/75 sm:text-base">
              Guardá esta tarjeta para tener a mano los detalles de tu descanso
              en Costa Reartes.
            </p>
          </div>
        </section>

        <QuickActions onDownload={downloadVoucher} downloading={downloading} />
        {downloadError && (
          <p
            role="alert"
            className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
          >
            {downloadError}
          </p>
        )}

        <DetailCard
          icon={<CalendarDays className="h-5 w-5" />}
          eyebrow="Tu próxima escapada"
          title="La estadía"
        >
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl bg-[#F7F5EF] p-4">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-[#718071]">
                <span className="h-2 w-2 rounded-full bg-[#6B9674]" />
                Ingreso
              </div>
              <p className="mt-2 text-base font-semibold capitalize text-[#2F4938]">
                {formatDate(details.checkIn)}
              </p>
              <p className="mt-1 flex items-center gap-1.5 text-sm text-[#6D776E]">
                <Clock3 className="h-4 w-4" />
                Desde las {details.settings.checkInTime}
              </p>
            </div>
            <div className="rounded-2xl bg-[#F7F5EF] p-4">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-[#718071]">
                <span className="h-2 w-2 rounded-full bg-[#BE9C6B]" />
                Egreso
              </div>
              <p className="mt-2 text-base font-semibold capitalize text-[#2F4938]">
                {formatDate(details.checkOut)}
              </p>
              <p className="mt-1 flex items-center gap-1.5 text-sm text-[#6D776E]">
                <Clock3 className="h-4 w-4" />
                Hasta las {details.settings.checkOutTime}
              </p>
            </div>
          </div>
          <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-[#E5EBDD] bg-[#F7FAF5] px-3.5 py-2 text-sm font-medium text-[#45634C]">
            <Sparkles className="h-4 w-4" />
            {details.nights} {details.nights === 1 ? "noche" : "noches"} para
            disfrutar
          </div>
        </DetailCard>

        <DetailCard
          icon={<MapPin className="h-5 w-5" />}
          eyebrow="Tu refugio"
          title="Tu cabaña"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-2xl font-semibold tracking-tight text-[#2F4938]">
              {details.cabin.name}
            </h3>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F3F1E9] px-3 py-1.5 text-sm font-medium text-[#69766C]">
              <Users className="h-4 w-4" />
              {details.guestsCount}{" "}
              {details.guestsCount === 1 ? "huésped" : "huéspedes"}
            </span>
          </div>
          <p className="mt-2 text-sm text-[#7B857B]">
            Capacidad de la cabaña: {details.cabin.capacity} personas
          </p>
          {details.cabin.description && (
            <p className="mt-4 text-sm leading-6 text-[#5D695F]">
              {details.cabin.description}
            </p>
          )}
          {details.cabin.amenities.length > 0 && (
            <div className="mt-5 border-t border-[#EEECE5] pt-4">
              <p className="mb-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#829083]">
                Equipamiento incluido
              </p>
              <div className="flex flex-wrap gap-2">
                {details.cabin.amenities.map((amenity) => (
                  <span
                    key={amenity}
                    className="rounded-full border border-[#E2E9DF] bg-[#F5F8F3] px-3 py-1.5 text-xs font-medium text-[#4E6954]"
                  >
                    {amenity}
                  </span>
                ))}
              </div>
            </div>
          )}
        </DetailCard>

        <DetailCard
          icon={<Sparkles className="h-5 w-5" />}
          eyebrow="Todo claro"
          title="Resumen de pago"
        >
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-4 text-sm">
              <span className="text-[#69766C]">Total de la estadía</span>
              <span className="font-semibold text-[#2F4938]">
                {formatCurrency(details.totalAmount)}
              </span>
            </div>
            <div className="flex items-center justify-between gap-4 text-sm">
              <span className="text-[#69766C]">Seña abonada</span>
              <span className="font-semibold text-[#2F4938]">
                {formatCurrency(details.deposit)}
              </span>
            </div>
            <div className="rounded-2xl bg-[#EDF4EB] p-4">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-[#52715A]">
                    Saldo al ingresar
                  </p>
                  <p className="mt-1 text-xs text-[#718071]">
                    A abonar al momento del check-in
                  </p>
                </div>
                <p className="text-xl font-bold tracking-tight text-[#315640]">
                  {formatCurrency(details.balance)}
                </p>
              </div>
            </div>
          </div>
        </DetailCard>

        {services.length > 0 && (
          <DetailCard
            icon={<Sparkles className="h-5 w-5" />}
            eyebrow="Para disfrutar"
            title="Servicios del complejo"
          >
            <ul className="grid gap-2 sm:grid-cols-2">
              {services.map((service) => (
                <li
                  key={service}
                  className="flex gap-2.5 rounded-xl bg-[#F8F7F2] px-3 py-2.5 text-sm leading-5 text-[#5D695F]"
                >
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#719273]" />
                  {service}
                </li>
              ))}
            </ul>
          </DetailCard>
        )}

        {rules.length > 0 && (
          <DetailCard
            icon={<Clock3 className="h-5 w-5" />}
            eyebrow="Antes de llegar"
            title="Recordatorios importantes"
          >
            <ul className="space-y-2.5">
              {rules.map((rule) => (
                <li
                  key={rule}
                  className="flex gap-2.5 text-sm leading-6 text-[#5D695F]"
                >
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#BE9C6B]" />
                  {rule}
                </li>
              ))}
            </ul>
          </DetailCard>
        )}

        <footer className="rounded-3xl bg-[#263D30] p-5 text-white shadow-sm sm:p-7">
          <div className="mb-4">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#C7D5C5]">
              Estamos cerca
            </p>
            <h2 className="mt-1 text-lg font-semibold">¿Necesitás algo?</h2>
          </div>
          <div className="grid gap-1 sm:grid-cols-2">
            {details.settings.address && (
              <ContactLink
                icon={<MapPin className="h-4 w-4" />}
                label="Encontranos"
                value={details.settings.address}
                href={MAPS_URL}
              />
            )}
            {details.settings.contactPhone && (
              <ContactLink
                icon={<Phone className="h-4 w-4" />}
                label="Teléfono"
                value={details.settings.contactPhone}
                href={phoneHref ? `tel:${phoneHref}` : undefined}
              />
            )}
            {details.settings.instagram && (
              <ContactLink
                icon={<Instagram className="h-4 w-4" />}
                label="Instagram"
                value={details.settings.instagram}
                href={socialUrl}
              />
            )}
            {details.settings.website && (
              <ContactLink
                icon={<Globe className="h-4 w-4" />}
                label="Web"
                value={details.settings.website}
                href={siteUrl}
              />
            )}
          </div>
          <div className="mt-5 border-t border-white/10 pt-5">
            <QuickActions
              onDownload={downloadVoucher}
              downloading={downloading}
            />
          </div>
          {downloadError && (
            <p role="alert" className="mt-3 text-sm text-[#FFD9CF]">
              {downloadError}
            </p>
          )}
          <p className="mt-5 text-center text-xs text-white/45">
            Costa Reartes · Tu descanso junto al río
          </p>
        </footer>
      </div>
    </main>
  );
}
