"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import {
  AlertTriangle,
  Clock,
  Info,
  Loader2,
  Minus,
  Plus,
  RefreshCw,
  Save,
  Send,
} from "lucide-react";
import { api, apiFetchBlob } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { cn } from "@/lib/utils";
import type {
  CheckinReminderConfig,
  Reservation,
  VoucherSettings,
} from "@/common/types";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const SAMPLE = "__sample__";
const HOURS = Array.from({ length: 24 }, (_, h) => h);
const VARIABLE_CHIPS: Record<string, string> = {
  huesped: "Huésped",
  cabana: "Cabaña",
  checkin: "Check-in",
  checkout: "Check-out",
};

type Form = Pick<
  CheckinReminderConfig,
  "enabled" | "daysBefore" | "sendHour" | "subject" | "body" | "settings"
>;

const hourLabel = (h: number) => `${String(h).padStart(2, "0")}:00 hs`;

function daysLabel(days: number) {
  if (days === 0) return "Se envía el mismo día del check-in";
  if (days === 1) return "Se envía desde 1 día antes del check-in";
  return `Se envía desde ${days} días antes del check-in`;
}

function shortDate(value: string) {
  // Fechas de reserva = medianoche UTC del día calendario.
  return new Date(value).toLocaleDateString("es-AR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    timeZone: "UTC",
  });
}

function toForm(c: CheckinReminderConfig): Form {
  return {
    enabled: c.enabled,
    daysBefore: c.daysBefore,
    sendHour: c.sendHour,
    subject: c.subject,
    body: c.body,
    settings: { ...c.settings },
  };
}

export function CheckinReminderTab() {
  const { user } = useAuth();

  const [config, setConfig] = useState<CheckinReminderConfig | null>(null);
  const [form, setForm] = useState<Form | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [reservationId, setReservationId] = useState<string>(SAMPLE);
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [previewError, setPreviewError] = useState<string | null>(null);
  const previewSeq = useRef(0);

  const [testEmail, setTestEmail] = useState("");
  const [sendingTest, setSendingTest] = useState(false);

  const subjectRef = useRef<HTMLInputElement>(null);
  const bodyRef = useRef<HTMLTextAreaElement>(null);
  const [activeField, setActiveField] = useState<"subject" | "body">("body");

  // ── Carga inicial ──
  useEffect(() => {
    api
      .get<CheckinReminderConfig>("/communications/checkin-reminder")
      .then((c) => {
        setConfig(c);
        setForm(toForm(c));
      })
      .catch((err) =>
        setLoadError(err instanceof Error ? err.message : "No se pudo cargar la configuración."),
      );
    api
      .get<{ data: Reservation[] }>("/reservations?status=CONFIRMED&limit=200")
      .then((res) => setReservations(res?.data ?? []))
      .catch(() => setReservations([]));
  }, []);

  useEffect(() => {
    if (user?.email) setTestEmail((v) => v || user.email);
  }, [user?.email]);

  // ── Vista previa ──
  const refreshPreview = useCallback(
    async (settings: VoucherSettings, resId: string) => {
      const seq = ++previewSeq.current;
      setPreviewLoading(true);
      setPreviewError(null);
      try {
        const blob = await apiFetchBlob("/communications/checkin-reminder/preview", {
          method: "POST",
          body: JSON.stringify({
            settings,
            ...(resId !== SAMPLE && { reservationId: resId }),
          }),
        });
        if (seq !== previewSeq.current) return;
        const url = URL.createObjectURL(blob);
        setPdfUrl((old) => {
          if (old) URL.revokeObjectURL(old);
          return url;
        });
      } catch (err) {
        if (seq !== previewSeq.current) return;
        setPreviewError(err instanceof Error ? err.message : "No se pudo generar la vista previa.");
      } finally {
        if (seq === previewSeq.current) setPreviewLoading(false);
      }
    },
    [],
  );

  // Refresco automático (con debounce) al editar los textos del voucher o cambiar la reserva.
  const settings = form?.settings;
  useEffect(() => {
    if (!settings) return;
    const t = setTimeout(() => refreshPreview(settings, reservationId), 900);
    return () => clearTimeout(t);
  }, [settings, reservationId, refreshPreview]);

  // Libera el último PDF al salir de la pantalla.
  const pdfUrlRef = useRef<string | null>(null);
  pdfUrlRef.current = pdfUrl;
  useEffect(
    () => () => {
      if (pdfUrlRef.current) URL.revokeObjectURL(pdfUrlRef.current);
    },
    [],
  );

  if (loadError) {
    return (
      <Alert variant="destructive">
        <AlertDescription>{loadError}</AlertDescription>
      </Alert>
    );
  }

  if (!form || !config) {
    return (
      <div className="flex items-center gap-2 text-sm text-muted-foreground py-10">
        <Loader2 className="h-4 w-4 animate-spin" /> Cargando…
      </div>
    );
  }

  const dirty = JSON.stringify(form) !== JSON.stringify(toForm(config));

  function update<K extends keyof Form>(key: K, value: Form[K]) {
    setForm((f) => (f ? { ...f, [key]: value } : f));
  }

  function updateSetting(key: keyof VoucherSettings, value: string) {
    setForm((f) => (f ? { ...f, settings: { ...f.settings, [key]: value } } : f));
  }

  function setDays(value: number) {
    update("daysBefore", Math.max(0, Math.min(365, Math.floor(value) || 0)));
  }

  function insertVariable(token: string) {
    const isSubject = activeField === "subject";
    const el = isSubject ? subjectRef.current : bodyRef.current;
    const current = isSubject ? form!.subject : form!.body;
    const start = el?.selectionStart ?? current.length;
    const end = el?.selectionEnd ?? current.length;
    const next = current.slice(0, start) + token + current.slice(end);
    update(isSubject ? "subject" : "body", next);
    requestAnimationFrame(() => {
      el?.focus();
      const pos = start + token.length;
      el?.setSelectionRange(pos, pos);
    });
  }

  async function handleSave() {
    if (!form) return;
    if (!form.subject.trim() || !form.body.trim()) {
      toast.error("El asunto y el cuerpo del email no pueden quedar vacíos.");
      return;
    }
    setSaving(true);
    try {
      const saved = await api.put<CheckinReminderConfig>(
        "/communications/checkin-reminder",
        form,
      );
      setConfig(saved);
      setForm(toForm(saved));
      toast.success("Cambios guardados");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "No se pudieron guardar los cambios.");
    } finally {
      setSaving(false);
    }
  }

  async function handleSendTest(e: React.FormEvent) {
    e.preventDefault();
    if (!form || !testEmail.trim()) return;
    setSendingTest(true);
    try {
      await api.post("/communications/checkin-reminder/test", {
        email: testEmail.trim(),
        subject: form.subject,
        body: form.body,
        settings: form.settings,
        ...(reservationId !== SAMPLE && { reservationId }),
      });
      toast.success(`Mail de prueba enviado a ${testEmail.trim()}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "No se pudo enviar el mail de prueba.");
    } finally {
      setSendingTest(false);
    }
  }

  const s = form.settings;

  return (
    <div className="space-y-6">
      {/* ── Barra de estado y programación ── */}
      <Card className="p-4 sm:p-5">
        <div className="flex flex-col xl:flex-row xl:items-center gap-5 xl:gap-8">
          <div className="flex items-center gap-3 min-w-[220px]">
            <Switch
              id="reminder-enabled"
              checked={form.enabled}
              onCheckedChange={(v) => update("enabled", v)}
            />
            <div>
              <Label htmlFor="reminder-enabled" className="text-sm font-semibold cursor-pointer">
                {form.enabled ? "Envío automático activo" : "Envío automático pausado"}
              </Label>
              <p className="text-xs text-muted-foreground">
                {form.enabled
                  ? "Incluye reservas confirmadas cargadas con menos anticipación."
                  : "No se enviará ningún voucher."}
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-5 sm:gap-8 flex-1">
            <div className="space-y-1.5">
              <Label className="text-xs text-muted-foreground">Anticipación máxima</Label>
              <div className="flex items-center gap-2">
                <div className="flex items-center rounded-md border border-input">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-9 w-9 rounded-r-none"
                    onClick={() => setDays(form.daysBefore - 1)}
                    disabled={form.daysBefore <= 0}
                    aria-label="Restar un día"
                  >
                    <Minus className="h-4 w-4" />
                  </Button>
                  <Input
                    type="number"
                    min={0}
                    max={365}
                    value={form.daysBefore}
                    onChange={(e) => setDays(Number(e.target.value))}
                    className="h-9 w-16 rounded-none border-0 border-x text-center focus-visible:ring-0 [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-9 w-9 rounded-l-none"
                    onClick={() => setDays(form.daysBefore + 1)}
                    aria-label="Sumar un día"
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
                <span className="text-sm text-foreground">{daysLabel(form.daysBefore)}</span>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs text-muted-foreground">Hora de envío (Argentina)</Label>
              <Select
                value={String(form.sendHour)}
                onValueChange={(v) => update("sendHour", Number(v))}
              >
                <SelectTrigger className="w-[140px] h-9">
                  <Clock className="h-4 w-4 text-muted-foreground" />
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="max-h-72">
                  {HOURS.map((h) => (
                    <SelectItem key={h} value={String(h)}>
                      {hourLabel(h)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex items-center gap-3 xl:justify-end">
            {dirty && (
              <span className="text-xs text-amber-600 font-medium">Cambios sin guardar</span>
            )}
            <Button onClick={handleSave} disabled={saving || !dirty}>
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              Guardar cambios
            </Button>
          </div>
        </div>
      </Card>

      {!config.emailConfigured && (
        <Alert className="border-amber-300 bg-amber-50 text-amber-900">
          <AlertTriangle className="h-4 w-4 !text-amber-600" />
          <AlertDescription>
            El servidor no tiene configurada la API key de Resend (<span className="font-semibold">RESEND_API_KEY</span>):
            la vista previa funciona, pero no se enviará ningún email (ni automático ni de prueba).
          </AlertDescription>
        </Alert>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        {/* ── Columna izquierda: configuración ── */}
        <div className="space-y-6">
          <Card className="p-5 space-y-4">
            <div>
              <h3 className="text-sm font-semibold text-foreground">Email</h3>
              <p className="text-xs text-muted-foreground mt-0.5">
                Se envía desde <span className="font-medium">{config.sender}</span> con el voucher PDF
                adjunto.
              </p>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="reminder-subject">Asunto</Label>
              <Input
                id="reminder-subject"
                ref={subjectRef}
                value={form.subject}
                onFocus={() => setActiveField("subject")}
                onChange={(e) => update("subject", e.target.value)}
                maxLength={300}
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Label htmlFor="reminder-body">Cuerpo del email</Label>
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-xs text-muted-foreground">
                    Insertar en {activeField === "subject" ? "asunto" : "cuerpo"}:
                  </span>
                  {config.variables.map((v) => (
                    <button
                      key={v.key}
                      type="button"
                      title={v.label}
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => insertVariable(v.token)}
                      className="rounded-full border border-primary/30 bg-primary/5 px-2 py-0.5 text-xs font-medium text-primary hover:bg-primary/10 transition-colors"
                    >
                      {VARIABLE_CHIPS[v.key] ?? v.token}
                    </button>
                  ))}
                </div>
              </div>
              <Textarea
                id="reminder-body"
                ref={bodyRef}
                value={form.body}
                onFocus={() => setActiveField("body")}
                onChange={(e) => update("body", e.target.value)}
                rows={12}
                className="text-sm leading-relaxed"
              />
              <p className="text-xs text-muted-foreground">
                Variables:{" "}
                {config.variables.map((v, i) => (
                  <span key={v.key}>
                    <span className="font-medium text-foreground">{v.token}</span> {v.label.toLowerCase()}
                    {i < config.variables.length - 1 ? " · " : ""}
                  </span>
                ))}
              </p>
            </div>
          </Card>

          <Card className="p-5 space-y-4">
            <div>
              <h3 className="text-sm font-semibold text-foreground">Voucher PDF</h3>
              <p className="text-xs text-muted-foreground mt-0.5">
                Textos fijos que se imprimen en todos los vouchers.
              </p>
            </div>

            <Alert className="border-primary/25 bg-primary/5">
              <Info className="h-4 w-4 !text-primary" />
              <AlertDescription className="text-xs text-foreground/80">
                Los datos del huésped, las fechas de ingreso y salida, las noches, los montos
                (total, seña y saldo), el nombre de la cabaña, su capacidad, descripción y
                equipamiento se toman <strong>automáticamente de cada reserva</strong>. Si editás
                una cabaña, los próximos vouchers reflejan el cambio.
              </AlertDescription>
            </Alert>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="v-checkin">Horario de ingreso</Label>
                <Input
                  id="v-checkin"
                  value={s.checkInTime}
                  placeholder="15:00 hs"
                  onChange={(e) => updateSetting("checkInTime", e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="v-checkout">Horario de salida</Label>
                <Input
                  id="v-checkout"
                  value={s.checkOutTime}
                  placeholder="10:00 hs"
                  onChange={(e) => updateSetting("checkOutTime", e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="v-services">Servicios del complejo</Label>
              <Textarea
                id="v-services"
                value={s.services}
                rows={6}
                onChange={(e) => updateSetting("services", e.target.value)}
              />
              <p className="text-xs text-muted-foreground">Uno por línea.</p>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="v-rules">Normas y recordatorios importantes</Label>
              <Textarea
                id="v-rules"
                value={s.rules}
                rows={6}
                onChange={(e) => updateSetting("rules", e.target.value)}
              />
              <p className="text-xs text-muted-foreground">
                Uno por línea. Se destacan en un recuadro en el voucher.
              </p>
            </div>

            <div className="space-y-2">
              <Label>Datos de contacto (pie de página)</Label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Input
                  value={s.contactPhone}
                  placeholder="Teléfono de administración"
                  onChange={(e) => updateSetting("contactPhone", e.target.value)}
                />
                <Input
                  value={s.address}
                  placeholder="Dirección"
                  onChange={(e) => updateSetting("address", e.target.value)}
                />
                <Input
                  value={s.instagram}
                  placeholder="Instagram"
                  onChange={(e) => updateSetting("instagram", e.target.value)}
                />
                <Input
                  value={s.website}
                  placeholder="Sitio web"
                  onChange={(e) => updateSetting("website", e.target.value)}
                />
              </div>
            </div>
          </Card>
        </div>

        {/* ── Columna derecha: simulador y prueba ── */}
        <div className="space-y-6 lg:sticky lg:top-4">
          <Card className="p-5 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-sm font-semibold text-foreground">Vista previa del voucher</h3>
                <p className="text-xs text-muted-foreground mt-0.5">
                  PDF real generado por el servidor con los textos actuales (sin guardar).
                </p>
              </div>
              {previewLoading && <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />}
            </div>

            <div className="flex gap-2">
              <Select value={reservationId} onValueChange={setReservationId}>
                <SelectTrigger className="flex-1 min-w-0">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="max-h-80">
                  <SelectItem value={SAMPLE}>Datos de ejemplo</SelectItem>
                  {reservations.map((r) => (
                    <SelectItem key={r.id} value={r.id}>
                      {r.guest.firstName} {r.guest.lastName} · {r.cabin.name} ·{" "}
                      {shortDate(r.checkIn)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button
                type="button"
                variant="outline"
                onClick={() => refreshPreview(form.settings, reservationId)}
                disabled={previewLoading}
              >
                <RefreshCw className={cn("h-4 w-4", previewLoading && "animate-spin")} />
                Refrescar
              </Button>
            </div>

            {previewError && (
              <Alert variant="destructive">
                <AlertDescription>{previewError}</AlertDescription>
              </Alert>
            )}

            <div className="relative rounded-lg border border-border bg-muted/40 overflow-hidden h-[560px] lg:h-[680px]">
              {pdfUrl ? (
                <iframe
                  title="Vista previa del voucher"
                  src={`${pdfUrl}#toolbar=0&navpanes=0&view=FitH`}
                  className={cn(
                    "h-full w-full transition-opacity",
                    previewLoading && "opacity-60",
                  )}
                />
              ) : (
                <div className="absolute inset-0 flex items-center justify-center gap-2 text-sm text-muted-foreground">
                  <Loader2 className="h-4 w-4 animate-spin" /> Generando voucher…
                </div>
              )}
            </div>
          </Card>

          <Card className="p-5 space-y-3">
            <div>
              <h3 className="text-sm font-semibold text-foreground">Enviar mail de prueba</h3>
              <p className="text-xs text-muted-foreground mt-0.5">
                Envía un email real con el asunto, el cuerpo y el voucher actuales (sin guardar),
                usando la reserva seleccionada arriba.
              </p>
            </div>
            <form onSubmit={handleSendTest} className="flex flex-col sm:flex-row gap-2">
              <Input
                type="email"
                required
                placeholder="correo@ejemplo.com"
                value={testEmail}
                onChange={(e) => setTestEmail(e.target.value)}
                className="flex-1"
              />
              <Button type="submit" disabled={sendingTest || !testEmail.trim()}>
                {sendingTest ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
                Enviar prueba
              </Button>
            </form>
          </Card>
        </div>
      </div>
    </div>
  );
}
