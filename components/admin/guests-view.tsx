"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { isAdminHost } from "@/lib/admin-host";
import { api } from "@/lib/api";
import type { Guest } from "@/common/types";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
import { CalendarDays, Info, Loader2, Pencil, Search, Trash2, UserPlus, X } from "lucide-react";

type GuestRow = Guest & { _count: { reservations: number } };

function reservationsLabel(n: number) {
  return `${n} ${n === 1 ? "reserva registrada" : "reservas registradas"}`;
}

type GuestForm = {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  dni: string;
};

const EMPTY_FORM: GuestForm = { firstName: "", lastName: "", email: "", phone: "", dni: "" };
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Minúsculas y sin acentos, para buscar "gomez" y encontrar "Gómez". */
function normalize(value: string | null | undefined): string {
  return (value ?? "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();
}

function validate(form: GuestForm): Partial<Record<keyof GuestForm, string>> {
  const errors: Partial<Record<keyof GuestForm, string>> = {};
  if (!form.firstName.trim()) errors.firstName = "El nombre es obligatorio";
  if (!form.lastName.trim()) errors.lastName = "El apellido es obligatorio";
  if (!form.email.trim()) errors.email = "El email es obligatorio";
  else if (!EMAIL_RE.test(form.email.trim())) errors.email = "El email no es válido";
  return errors;
}

export function GuestsView() {
  const [guests, setGuests] = useState<GuestRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [query, setQuery] = useState("");

  // Alta / edición
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<GuestRow | null>(null);
  const [form, setForm] = useState<GuestForm>(EMPTY_FORM);
  const [touched, setTouched] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Borrado
  const [deleteTarget, setDeleteTarget] = useState<GuestRow | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  // Aviso cuando se intenta borrar un huésped con reservas
  const [blockedTarget, setBlockedTarget] = useState<GuestRow | null>(null);

  const router = useRouter();

  const load = useCallback(async () => {
    setLoadError(null);
    try {
      const data = await api.get<GuestRow[]>("/guests");
      setGuests(data ?? []);
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : "No se pudo cargar la lista de huéspedes.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = useMemo(() => {
    const q = normalize(query);
    if (!q) return guests;
    return guests.filter((g) =>
      [g.firstName, g.lastName, `${g.firstName} ${g.lastName}`, g.email, g.dni].some((field) =>
        normalize(field).includes(q),
      ),
    );
  }, [guests, query]);

  const errors = validate(form);
  const hasErrors = Object.keys(errors).length > 0;

  function openCreate() {
    setEditing(null);
    setForm(EMPTY_FORM);
    setTouched(false);
    setFormError(null);
    setFormOpen(true);
  }

  function openEdit(g: GuestRow) {
    setEditing(g);
    setForm({
      firstName: g.firstName,
      lastName: g.lastName,
      email: g.email,
      phone: g.phone ?? "",
      dni: g.dni ?? "",
    });
    setTouched(false);
    setFormError(null);
    setFormOpen(true);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setTouched(true);
    if (hasErrors) return;

    setSaving(true);
    setFormError(null);
    const payload = {
      firstName: form.firstName.trim(),
      lastName: form.lastName.trim(),
      email: form.email.trim(),
      // En la edición, `null` borra el dato; en el alta, se omite.
      phone: form.phone.trim() || (editing ? null : undefined),
      dni: form.dni.trim() || (editing ? null : undefined),
    };

    try {
      if (editing) await api.patch(`/guests/${editing.id}`, payload);
      else await api.post("/guests", payload);
      setFormOpen(false);
      await load();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "No se pudo guardar el huésped.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    setDeleteError(null);
    try {
      await api.delete(`/guests/${deleteTarget.id}`);
      setDeleteTarget(null);
      await load();
    } catch (err) {
      // Ej.: "No se puede eliminar a X porque tiene 2 reservas vinculadas."
      setDeleteError(err instanceof Error ? err.message : "No se pudo eliminar el huésped.");
    } finally {
      setDeleting(false);
    }
  }

  function requestDelete(g: GuestRow) {
    if (g._count.reservations > 0) {
      setBlockedTarget(g);
      return;
    }
    setDeleteError(null);
    setDeleteTarget(g);
  }

  /**
   * Lleva a la pantalla de Reservas filtrada por el huésped (`?guestId=`).
   * En el subdominio de admin el panel vive en `/`; en el resto, en `/admin`.
   */
  function goToReservations(g: GuestRow) {
    const base = isAdminHost(window.location.host) ? "/" : "/admin";
    router.push(`${base}?guestId=${encodeURIComponent(g.id)}`);
  }

  const fieldError = (key: keyof GuestForm) =>
    touched && errors[key] ? <p className="text-xs text-destructive mt-1">{errors[key]}</p> : null;

  return (
    <TooltipProvider delayDuration={150}>
    <div className="space-y-6">
      {/* Encabezado */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Huéspedes</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Datos de contacto de los huéspedes y sus reservas.
          </p>
        </div>
        <Button onClick={openCreate} className="gap-2 self-start sm:self-auto">
          <UserPlus className="w-4 h-4" />
          Nuevo huésped
        </Button>
      </div>

      {loadError && (
        <Alert variant="destructive">
          <AlertDescription>{loadError}</AlertDescription>
        </Alert>
      )}

      <Card className="overflow-hidden p-0">
        {/* Buscador */}
        <div className="px-5 py-4 border-b border-border flex flex-col sm:flex-row sm:items-center gap-3 justify-between">
          <div className="relative w-full sm:max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar por nombre, apellido, email o DNI"
              className="pl-9 pr-9 h-9"
              aria-label="Buscar huéspedes"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
                aria-label="Limpiar búsqueda"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
          <p className="text-xs text-muted-foreground">
            {loading
              ? "…"
              : query
                ? `${filtered.length} de ${guests.length} ${guests.length === 1 ? "huésped" : "huéspedes"}`
                : `${guests.length} ${guests.length === 1 ? "huésped" : "huéspedes"}`}
          </p>
        </div>

        {/* Tabla */}
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className="text-[11px] font-semibold whitespace-nowrap">Nombre y apellido</TableHead>
                <TableHead className="text-[11px] font-semibold whitespace-nowrap">Email</TableHead>
                <TableHead className="text-[11px] font-semibold whitespace-nowrap">Teléfono</TableHead>
                <TableHead className="text-[11px] font-semibold whitespace-nowrap">DNI</TableHead>
                <TableHead className="text-[11px] font-semibold whitespace-nowrap text-center">Reservas</TableHead>
                <TableHead className="w-24" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading && (
                <TableRow>
                  <TableCell colSpan={6} className="py-10">
                    <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
                      <Loader2 className="w-4 h-4 animate-spin" /> Cargando huéspedes…
                    </div>
                  </TableCell>
                </TableRow>
              )}

              {!loading && filtered.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} className="py-12 text-center text-sm text-muted-foreground">
                    {query ? "Ningún huésped coincide con la búsqueda" : "Todavía no hay huéspedes cargados"}
                  </TableCell>
                </TableRow>
              )}

              {!loading &&
                filtered.map((g) => (
                  <TableRow key={g.id}>
                    <TableCell className="text-[13px] font-medium whitespace-nowrap">
                      {g.firstName} {g.lastName}
                    </TableCell>
                    <TableCell className="text-[13px] text-muted-foreground">{g.email}</TableCell>
                    <TableCell className="text-[13px] text-muted-foreground whitespace-nowrap">
                      {g.phone || "—"}
                    </TableCell>
                    <TableCell className="text-[13px] text-muted-foreground tabular-nums whitespace-nowrap">
                      {g.dni || "—"}
                    </TableCell>
                    <TableCell className="text-center">
                      <Badge variant={g._count.reservations > 0 ? "secondary" : "outline"} className="tabular-nums">
                        {g._count.reservations}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center justify-end gap-0.5">
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 text-muted-foreground hover:text-foreground"
                              onClick={() => goToReservations(g)}
                              aria-label={`Ver reservas de ${g.firstName} ${g.lastName}`}
                            >
                              <CalendarDays className="w-3.5 h-3.5" />
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent>Ver reservas</TooltipContent>
                        </Tooltip>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 text-muted-foreground hover:text-foreground"
                              onClick={() => openEdit(g)}
                              aria-label={`Editar a ${g.firstName} ${g.lastName}`}
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent>Editar</TooltipContent>
                        </Tooltip>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 text-muted-foreground hover:text-destructive"
                              onClick={() => requestDelete(g)}
                              aria-label={`Eliminar a ${g.firstName} ${g.lastName}`}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent>Eliminar</TooltipContent>
                        </Tooltip>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
            </TableBody>
          </Table>
        </div>
      </Card>

      {/* Alta / edición */}
      <Dialog open={formOpen} onOpenChange={(v) => !saving && setFormOpen(v)}>
        <DialogContent className="max-w-lg">
          <form onSubmit={handleSave} noValidate>
            <DialogHeader>
              <DialogTitle>{editing ? "Editar huésped" : "Nuevo huésped"}</DialogTitle>
              <DialogDescription>
                {editing
                  ? "Los cambios se reflejan en todas sus reservas."
                  : "El huésped queda disponible para asignarlo al crear una reserva."}
              </DialogDescription>
            </DialogHeader>

            <div className="grid gap-4 py-4 sm:grid-cols-2">
              <div>
                <label htmlFor="g-first" className="text-sm font-medium">Nombre *</label>
                <Input
                  id="g-first"
                  className="mt-1.5"
                  value={form.firstName}
                  onChange={(e) => setForm({ ...form, firstName: e.target.value })}
                  autoFocus
                />
                {fieldError("firstName")}
              </div>
              <div>
                <label htmlFor="g-last" className="text-sm font-medium">Apellido *</label>
                <Input
                  id="g-last"
                  className="mt-1.5"
                  value={form.lastName}
                  onChange={(e) => setForm({ ...form, lastName: e.target.value })}
                />
                {fieldError("lastName")}
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="g-email" className="text-sm font-medium">Email *</label>
                <Input
                  id="g-email"
                  type="email"
                  className="mt-1.5"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                />
                {fieldError("email")}
              </div>
              <div>
                <label htmlFor="g-phone" className="text-sm font-medium">Teléfono</label>
                <Input
                  id="g-phone"
                  type="tel"
                  className="mt-1.5"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="Opcional"
                />
              </div>
              <div>
                <label htmlFor="g-dni" className="text-sm font-medium">DNI</label>
                <Input
                  id="g-dni"
                  className="mt-1.5"
                  value={form.dni}
                  onChange={(e) => setForm({ ...form, dni: e.target.value })}
                  placeholder="Opcional"
                />
              </div>
            </div>

            {formError && (
              <Alert variant="destructive" className="mb-4">
                <AlertDescription>{formError}</AlertDescription>
              </Alert>
            )}

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setFormOpen(false)} disabled={saving}>
                Cancelar
              </Button>
              <Button type="submit" disabled={saving || (touched && hasErrors)} className="gap-2">
                {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                {editing ? "Guardar cambios" : "Crear huésped"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Confirmación de borrado */}
      <AlertDialog
        open={!!deleteTarget}
        onOpenChange={(v) => {
          if (!v && !deleting) setDeleteTarget(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Eliminar huésped</AlertDialogTitle>
            <AlertDialogDescription>
              ¿Eliminar a{" "}
              <strong>
                {deleteTarget?.firstName} {deleteTarget?.lastName}
              </strong>
              ? Esta acción no se puede deshacer.
            </AlertDialogDescription>
          </AlertDialogHeader>

          {deleteError && (
            <Alert variant="destructive">
              <AlertDescription>{deleteError}</AlertDescription>
            </Alert>
          )}

          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting}>{deleteError ? "Cerrar" : "Cancelar"}</AlertDialogCancel>
            {!deleteError && (
              <AlertDialogAction
                onClick={(e) => {
                  e.preventDefault(); // mantener abierto para mostrar el error si lo hay
                  handleDelete();
                }}
                disabled={deleting}
                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              >
                {deleting ? "Eliminando…" : "Eliminar"}
              </AlertDialogAction>
            )}
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Aviso: no se puede eliminar (tiene reservas) */}
      <AlertDialog open={!!blockedTarget} onOpenChange={(v) => !v && setBlockedTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <Info className="w-4 h-4 text-primary" />
              No se puede eliminar este huésped
            </AlertDialogTitle>
            <AlertDialogDescription>
              <strong>
                {blockedTarget?.firstName} {blockedTarget?.lastName}
              </strong>{" "}
              tiene {blockedTarget ? reservationsLabel(blockedTarget._count.reservations) : ""}. Para
              conservar el historial, los huéspedes con reservas asociadas no se pueden eliminar.
              Podés revisarlas (y editarlas, cancelarlas o eliminarlas) desde Reservas.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cerrar</AlertDialogCancel>
            <Button className="gap-2" onClick={() => blockedTarget && goToReservations(blockedTarget)}>
              <CalendarDays className="w-4 h-4" />
              Ver reservas
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

    </div>
    </TooltipProvider>
  );
}
