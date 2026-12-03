"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import {
  Ban,
  CalendarClock,
  FileText,
  Loader2,
  Paperclip,
  Send,
  Trash2,
  Upload,
  Users,
  X,
  Zap,
} from "lucide-react";
import { api, apiFetchBlob } from "@/lib/api";
import { cn } from "@/lib/utils";
import type { EmailCampaign, EmailCampaignStatus } from "@/common/types";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

const MAX_PDF_BYTES = 10 * 1024 * 1024;

const STATUS: Record<EmailCampaignStatus, { label: string; className: string }> = {
  SCHEDULED: { label: "Programado", className: "bg-sky-100 text-sky-800 border-sky-200" },
  PROCESSING: { label: "Enviando", className: "bg-amber-100 text-amber-800 border-amber-200" },
  SENT: { label: "Enviado", className: "bg-emerald-100 text-emerald-800 border-emerald-200" },
  FAILED: { label: "Error", className: "bg-red-100 text-red-800 border-red-200" },
  CANCELLED: { label: "Cancelado", className: "bg-muted text-muted-foreground border-border" },
};

function formatDateTime(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString("es-AR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatSize(bytes: number | null) {
  if (!bytes) return "";
  return bytes < 1024 * 1024
    ? `${Math.max(1, Math.round(bytes / 1024))} KB`
    : `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

/** `Date` → valor para `<input type="datetime-local">` (hora local del navegador). */
function toLocalInput(date: Date) {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(
    date.getHours(),
  )}:${pad(date.getMinutes())}`;
}

function defaultSchedule() {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  d.setHours(10, 0, 0, 0);
  return toLocalInput(d);
}

type Mode = "schedule" | "now";

export function CampaignsTab() {
  const [campaigns, setCampaigns] = useState<EmailCampaign[]>([]);
  const [loading, setLoading] = useState(true);
  const [recipientCount, setRecipientCount] = useState<number | null>(null);

  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const [mode, setMode] = useState<Mode>("schedule");
  const [scheduledAt, setScheduledAt] = useState(defaultSchedule);
  const [submitting, setSubmitting] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);

  const [actionTarget, setActionTarget] = useState<{
    campaign: EmailCampaign;
    action: "cancel" | "delete";
  } | null>(null);
  const [acting, setActing] = useState(false);

  const load = useCallback(async () => {
    try {
      const data = await api.get<EmailCampaign[]>("/communications/campaigns");
      setCampaigns(data ?? []);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "No se pudo cargar el historial.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
    api
      .get<{ count: number }>("/communications/campaigns/recipients")
      .then((r) => setRecipientCount(r?.count ?? 0))
      .catch(() => setRecipientCount(null));
  }, [load]);

  // Mientras haya envíos en curso (o programados que vencen pronto), refresca el historial.
  const hasActive = campaigns.some(
    (c) =>
      c.status === "PROCESSING" ||
      (c.status === "SCHEDULED" && new Date(c.scheduledAt).getTime() - Date.now() < 2 * 60_000),
  );
  useEffect(() => {
    if (!hasActive) return;
    const t = setInterval(load, 5000);
    return () => clearInterval(t);
  }, [hasActive, load]);

  function pickFile(f: File | undefined | null) {
    if (!f) return;
    const isPdf = f.type === "application/pdf" || /\.pdf$/i.test(f.name);
    if (!isPdf) {
      toast.error("El archivo adjunto debe ser un PDF.");
      return;
    }
    if (f.size > MAX_PDF_BYTES) {
      toast.error("El PDF no puede superar los 10 MB.");
      return;
    }
    setFile(f);
  }

  function validate(): string | null {
    if (!title.trim()) return "Ingresá un título interno.";
    if (!subject.trim()) return "Ingresá el asunto del mail.";
    if (!body.trim()) return "Escribí el mensaje.";
    if (mode === "schedule") {
      const when = new Date(scheduledAt);
      if (!scheduledAt || Number.isNaN(when.getTime())) return "Elegí fecha y hora de envío.";
      if (when.getTime() < Date.now()) return "La fecha programada debe ser futura.";
    }
    if (!recipientCount) return "No hay huéspedes con email para enviar.";
    return null;
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const error = validate();
    if (error) {
      toast.error(error);
      return;
    }
    setConfirmOpen(true);
  }

  async function submit() {
    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append("title", title.trim());
      fd.append("subject", subject.trim());
      fd.append("body", body);
      if (mode === "now") fd.append("sendNow", "true");
      else fd.append("scheduledAt", new Date(scheduledAt).toISOString());
      if (file) fd.append("attachment", file);

      await api.post("/communications/campaigns", fd);
      toast.success(mode === "now" ? "Envío iniciado" : "Envío programado");
      setTitle("");
      setSubject("");
      setBody("");
      setFile(null);
      setMode("schedule");
      setScheduledAt(defaultSchedule());
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "No se pudo crear el envío.");
    } finally {
      setSubmitting(false);
      setConfirmOpen(false);
    }
  }

  async function handleAction() {
    if (!actionTarget) return;
    const { campaign, action } = actionTarget;
    setActing(true);
    try {
      if (action === "cancel") {
        await api.post(`/communications/campaigns/${campaign.id}/cancel`);
        toast.success("Envío cancelado");
      } else {
        await api.delete(`/communications/campaigns/${campaign.id}`);
        toast.success("Envío eliminado");
      }
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "No se pudo completar la acción.");
    } finally {
      setActing(false);
      setActionTarget(null);
    }
  }

  async function openAttachment(c: EmailCampaign) {
    try {
      const blob = await apiFetchBlob(`/communications/campaigns/${c.id}/attachment`);
      const url = URL.createObjectURL(blob);
      window.open(url, "_blank", "noopener");
      setTimeout(() => URL.revokeObjectURL(url), 60_000);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "No se pudo abrir el PDF.");
    }
  }

  return (
    <div className="space-y-6">
      {/* ── Nuevo envío ── */}
      <Card className="p-5">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 mb-5">
          <div>
            <h3 className="text-sm font-semibold text-foreground">Nuevo envío especial</h3>
            <p className="text-xs text-muted-foreground mt-0.5">
              Un email individual a cada huésped registrado con email (sin repetidos).
            </p>
          </div>
          <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1.5 text-sm font-medium text-primary">
            <Users className="h-4 w-4" />
            {recipientCount === null
              ? "Calculando destinatarios…"
              : `${recipientCount} ${recipientCount === 1 ? "huésped recibirá" : "huéspedes recibirán"} este correo`}
          </div>
        </div>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="c-title">Título interno</Label>
              <Input
                id="c-title"
                value={title}
                maxLength={150}
                placeholder="Saludo Año Nuevo 2027"
                onChange={(e) => setTitle(e.target.value)}
              />
              <p className="text-xs text-muted-foreground">Solo se ve en este panel.</p>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="c-subject">Asunto del mail</Label>
              <Input
                id="c-subject"
                value={subject}
                maxLength={300}
                placeholder="¡Feliz Año Nuevo desde Costa Reartes!"
                onChange={(e) => setSubject(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="c-body">Mensaje</Label>
              <Textarea
                id="c-body"
                value={body}
                rows={9}
                placeholder={"¡Hola {{huesped}}!\n\nQueremos desearte…"}
                onChange={(e) => setBody(e.target.value)}
              />
              <p className="text-xs text-muted-foreground">
                Podés usar <span className="font-medium text-foreground">{"{{huesped}}"}</span> para el nombre
                de cada huésped.
              </p>
            </div>
          </div>

          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label>PDF adjunto (opcional)</Label>
              {file ? (
                <div className="flex items-center gap-3 rounded-lg border border-border bg-muted/30 p-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-red-50 text-red-600">
                    <FileText className="h-5 w-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-foreground">{file.name}</p>
                    <p className="text-xs text-muted-foreground">{formatSize(file.size)}</p>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => setFile(null)}
                    aria-label="Quitar adjunto"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => fileInput.current?.click()}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDragOver(true);
                  }}
                  onDragLeave={() => setDragOver(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setDragOver(false);
                    pickFile(e.dataTransfer.files?.[0]);
                  }}
                  className={cn(
                    "flex w-full flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed px-4 py-8 text-center transition-colors",
                    dragOver
                      ? "border-primary bg-primary/5"
                      : "border-border hover:border-primary/50 hover:bg-muted/30",
                  )}
                >
                  <Upload className="h-6 w-6 text-muted-foreground" />
                  <span className="text-sm font-medium text-foreground">
                    Arrastrá un PDF o hacé click para elegirlo
                  </span>
                  <span className="text-xs text-muted-foreground">Máximo 10 MB</span>
                </button>
              )}
              <input
                ref={fileInput}
                type="file"
                accept="application/pdf,.pdf"
                className="hidden"
                onChange={(e) => {
                  pickFile(e.target.files?.[0]);
                  e.target.value = "";
                }}
              />
            </div>

            <div className="space-y-2">
              <Label>¿Cuándo se envía?</Label>
              <div className="grid grid-cols-2 gap-2">
                {(
                  [
                    { value: "schedule", label: "Programar fecha y hora", icon: CalendarClock },
                    { value: "now", label: "Enviar ahora", icon: Zap },
                  ] as const
                ).map((opt) => {
                  const Icon = opt.icon;
                  const active = mode === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setMode(opt.value)}
                      className={cn(
                        "flex items-center gap-2 rounded-lg border px-3 py-2.5 text-sm font-medium transition-colors",
                        active
                          ? "border-primary bg-primary/5 text-primary"
                          : "border-border text-muted-foreground hover:bg-muted/40",
                      )}
                    >
                      <Icon className="h-4 w-4" />
                      {opt.label}
                    </button>
                  );
                })}
              </div>
              {mode === "schedule" ? (
                <div className="space-y-1">
                  <Input
                    type="datetime-local"
                    value={scheduledAt}
                    min={toLocalInput(new Date())}
                    onChange={(e) => setScheduledAt(e.target.value)}
                  />
                  <p className="text-xs text-muted-foreground">Hora local de tu dispositivo.</p>
                </div>
              ) : (
                <p className="text-xs text-muted-foreground">
                  El envío comienza apenas confirmes. Puede tardar unos minutos según la cantidad
                  de destinatarios.
                </p>
              )}
            </div>

            <div className="pt-1">
              <Button type="submit" className="w-full" disabled={submitting}>
                {submitting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : mode === "now" ? (
                  <Send className="h-4 w-4" />
                ) : (
                  <CalendarClock className="h-4 w-4" />
                )}
                {mode === "now" ? "Enviar ahora" : "Programar envío"}
              </Button>
            </div>
          </div>
        </form>
      </Card>

      {/* ── Historial ── */}
      <Card className="p-5">
        <h3 className="text-sm font-semibold text-foreground mb-4">Historial de envíos</h3>
        {loading ? (
          <div className="flex items-center gap-2 text-sm text-muted-foreground py-6">
            <Loader2 className="h-4 w-4 animate-spin" /> Cargando…
          </div>
        ) : campaigns.length === 0 ? (
          <p className="text-sm text-muted-foreground py-6 text-center">
            Todavía no hay envíos especiales.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Título</TableHead>
                  <TableHead>Asunto</TableHead>
                  <TableHead>Adjunto</TableHead>
                  <TableHead>Fecha</TableHead>
                  <TableHead className="text-right">Destinatarios</TableHead>
                  <TableHead>Estado</TableHead>
                  <TableHead className="text-right">Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {campaigns.map((c) => {
                  const st = STATUS[c.status];
                  const date = c.sentAt ?? c.scheduledAt;
                  return (
                    <TableRow key={c.id}>
                      <TableCell className="font-medium text-foreground max-w-[200px] truncate">
                        {c.title}
                      </TableCell>
                      <TableCell className="max-w-[240px] truncate" title={c.subject}>
                        {c.subject}
                      </TableCell>
                      <TableCell>
                        {c.attachmentName ? (
                          <button
                            type="button"
                            onClick={() => openAttachment(c)}
                            className="inline-flex max-w-[180px] items-center gap-1.5 text-xs text-primary hover:underline"
                            title={c.attachmentName}
                          >
                            <Paperclip className="h-3.5 w-3.5 shrink-0" />
                            <span className="truncate">{c.attachmentName}</span>
                          </button>
                        ) : (
                          <span className="text-xs text-muted-foreground">—</span>
                        )}
                      </TableCell>
                      <TableCell className="whitespace-nowrap">
                        <div className="text-sm">{formatDateTime(date)}</div>
                        <div className="text-xs text-muted-foreground">
                          {c.sentAt ? "Enviado" : "Programado"}
                        </div>
                      </TableCell>
                      <TableCell className="text-right tabular-nums">
                        {c.status === "SCHEDULED" || c.status === "CANCELLED" ? (
                          <span className="text-muted-foreground">—</span>
                        ) : (
                          <>
                            {c.recipientCount}
                            {c.failedCount > 0 && (
                              <span className="block text-xs text-red-600">
                                {c.failedCount} con error
                              </span>
                            )}
                          </>
                        )}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant="outline"
                          className={cn("font-medium", st.className)}
                          title={c.errorMessage ?? undefined}
                        >
                          {c.status === "PROCESSING" && (
                            <Loader2 className="mr-1 h-3 w-3 animate-spin" />
                          )}
                          {st.label}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right whitespace-nowrap">
                        {c.status === "SCHEDULED" && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setActionTarget({ campaign: c, action: "cancel" })}
                          >
                            <Ban className="h-4 w-4" />
                            Cancelar
                          </Button>
                        )}
                        {(c.status === "SCHEDULED" || c.status === "CANCELLED") && (
                          <Button
                            variant="ghost"
                            size="sm"
                            className="ml-1 text-muted-foreground hover:text-destructive"
                            onClick={() => setActionTarget({ campaign: c, action: "delete" })}
                            aria-label="Eliminar"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        )}
      </Card>

      {/* ── Confirmación de envío ── */}
      <AlertDialog open={confirmOpen} onOpenChange={(o) => !submitting && setConfirmOpen(o)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {mode === "now" ? "¿Enviar ahora?" : "¿Programar el envío?"}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {mode === "now"
                ? `Se enviará "${subject.trim()}" a ${recipientCount} huéspedes. Esta acción no se puede deshacer.`
                : `Se enviará "${subject.trim()}" a todos los huéspedes con email el ${formatDateTime(
                    scheduledAt,
                  )}. Podés cancelarlo hasta ese momento.`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={submitting}>Volver</AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => {
                e.preventDefault();
                submit();
              }}
              disabled={submitting}
            >
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              {mode === "now" ? "Enviar" : "Programar"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* ── Cancelar / eliminar ── */}
      <AlertDialog open={!!actionTarget} onOpenChange={(o) => !o && !acting && setActionTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {actionTarget?.action === "cancel" ? "¿Cancelar el envío?" : "¿Eliminar el envío?"}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {actionTarget?.action === "cancel"
                ? `"${actionTarget?.campaign.title}" no se enviará. Quedará en el historial como cancelado.`
                : `"${actionTarget?.campaign.title}" se eliminará del historial.`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={acting}>Volver</AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => {
                e.preventDefault();
                handleAction();
              }}
              disabled={acting}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {acting && <Loader2 className="h-4 w-4 animate-spin" />}
              {actionTarget?.action === "cancel" ? "Cancelar envío" : "Eliminar"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
