"use client";

import { useCallback, useEffect, useState } from "react";
import { api } from "@/lib/api";
import { cn } from "@/lib/utils";
import { formatARS, formatDate, nightsBetween } from "@/common/helpers";
import { ReservationStatus } from "@/common/enums";
import type { Reservation } from "@/common/types";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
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
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Pencil, Plus, Trash2, Mail, Phone, CreditCard,
  StickyNote, ChevronLeft, ChevronRight, FileDown, Loader2,
} from "lucide-react";
import { ReservationSheet } from "@/components/reservation-sheet";
import type { CabinOption } from "@/components/cabin-select";
import { exportReservationsPdf } from "@/lib/export-reservations-pdf";

// ── Types ─────────────────────────────────────────────────────────────────

type StatusFilter = "ALL" | ReservationStatus;

type PaginationMeta = {
  total: number;
  totalPages: number;
  currentPage: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
};

// ── GuestCell ─────────────────────────────────────────────────────────────

function GuestCell({ r, isCancelled }: { r: Reservation; isCancelled: boolean }) {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <button className="text-left hover:text-primary transition-colors cursor-pointer group">
          <p className={cn(
            "font-medium text-[13px] leading-none group-hover:underline underline-offset-2 whitespace-nowrap",
            isCancelled && "line-through text-muted-foreground",
          )}>
            {r.guest.firstName} {r.guest.lastName}
          </p>
          <p className={cn(
            "text-[11px] text-muted-foreground mt-1 truncate max-w-40",
            isCancelled && "line-through",
          )}>
            {r.guest.email}
          </p>
        </button>
      </PopoverTrigger>
      <PopoverContent className="w-64 p-4" align="start">
        <div className="space-y-2.5">
          <p className="font-semibold text-sm leading-none">
            {r.guest.firstName} {r.guest.lastName}
          </p>
          <div className="space-y-1.5 text-xs text-muted-foreground">
            <div className="flex items-center gap-2">
              <Mail className="w-3 h-3 shrink-0" />
              <span className="truncate">{r.guest.email}</span>
            </div>
            {r.guest.phone && (
              <div className="flex items-center gap-2">
                <Phone className="w-3 h-3 shrink-0" />
                <span>{r.guest.phone}</span>
              </div>
            )}
            {r.guest.dni && (
              <div className="flex items-center gap-2">
                <CreditCard className="w-3 h-3 shrink-0" />
                <span>DNI {r.guest.dni}</span>
              </div>
            )}
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}

// ── NotesPopover ──────────────────────────────────────────────────────────

function NotesPopover({
  reservationId,
  notes,
  onSaved,
}: {
  reservationId: string;
  notes: string | null;
  onSaved: (id: string, newNotes: string | null) => void;
}) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(notes ?? "");
  const [saving, setSaving] = useState(false);
  const hasNotes = !!notes?.trim();

  // Sync draft when closed externally or notes updated
  useEffect(() => {
    if (!open) setDraft(notes ?? "");
  }, [notes, open]);

  async function handleSave() {
    setSaving(true);
    try {
      const trimmed = draft.trim() || null;
      await api.patch(`/reservations/${reservationId}`, { notes: trimmed });
      onSaved(reservationId, trimmed);
      setOpen(false);
    } finally {
      setSaving(false);
    }
  }

  function handleCancel() {
    setDraft(notes ?? "");
    setOpen(false);
  }

  return (
    <Popover open={open} onOpenChange={(v) => (v ? setOpen(true) : handleCancel())}>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className={cn(
            "h-7 w-7 transition-colors",
            hasNotes
              ? "text-primary/70 hover:text-primary"
              : "text-muted-foreground/30 hover:text-muted-foreground",
          )}
          aria-label={hasNotes ? "Ver/editar nota" : "Agregar nota"}
        >
          <StickyNote className="w-3.5 h-3.5" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-64 p-3" align="end" onOpenAutoFocus={(e) => e.preventDefault()}>
        <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider mb-2">
          Notas
        </p>
        <Textarea
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Agregar nota..."
          rows={3}
          className="text-sm resize-none mb-2.5"
          // eslint-disable-next-line jsx-a11y/no-autofocus
          autoFocus
          onKeyDown={(e) => {
            if (e.key === "Escape") handleCancel();
            if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) handleSave();
          }}
        />
        <div className="flex items-center justify-end gap-1.5">
          <Button
            variant="ghost"
            size="sm"
            className="h-7 text-xs"
            onClick={handleCancel}
            disabled={saving}
          >
            Cancelar
          </Button>
          <Button
            size="sm"
            className="h-7 text-xs gap-1.5"
            onClick={handleSave}
            disabled={saving}
          >
            {saving && <Loader2 className="w-3 h-3 animate-spin" />}
            Guardar
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}

// ── ReservationsTable ─────────────────────────────────────────────────────

interface ReservationsTableProps {
  cabinId?: string;
}

// hasCabinCol=true → 9 cols; false → 8 cols
const COLS = (hasCabinCol: boolean) => (hasCabinCol ? 9 : 8);

export function ReservationsTable({ cabinId }: ReservationsTableProps) {
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [cabins, setCabins] = useState<CabinOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [meta, setMeta] = useState<PaginationMeta | null>(null);
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>(ReservationStatus.CONFIRMED);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [editing, setEditing] = useState<Reservation | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Reservation | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [exporting, setExporting] = useState(false);

  const fetchReservations = useCallback(async (p = page) => {
    const params = new URLSearchParams({ page: String(p), limit: "20" });
    if (statusFilter !== "ALL") params.set("status", statusFilter);
    const url = cabinId
      ? `/reservations/cabin/${cabinId}?${params}`
      : `/reservations?${params}`;
    const result = await api.get<{ data: Reservation[]; meta: PaginationMeta }>(url);
    setReservations(result?.data ?? []);
    setMeta(result?.meta ?? null);
  }, [cabinId, statusFilter, page]);

  const fetchCabins = useCallback(async () => {
    const data = await api.get<CabinOption[]>("/cabin");
    setCabins(data ?? []);
  }, []);

  useEffect(() => {
    setLoading(true);
    Promise.all([fetchReservations(), fetchCabins()]).finally(() => setLoading(false));
  }, [fetchReservations, fetchCabins]);

  function handleStatusChange(v: string) {
    setStatusFilter(v as StatusFilter);
    setPage(1);
  }

  function openCreate() { setEditing(null); setSheetOpen(true); }
  function openEdit(r: Reservation) { setEditing(r); setSheetOpen(true); }

  // Optimistic update after inline note save
  function handleNoteSaved(id: string, newNotes: string | null) {
    setReservations((prev) =>
      prev.map((r) => (r.id === id ? { ...r, notes: newNotes } : r)),
    );
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.delete(`/reservations/${deleteTarget.id}`);
      await fetchReservations(1);
      setPage(1);
    } finally {
      setDeleting(false);
      setDeleteTarget(null);
    }
  }

  async function handleSaved() {
    await fetchReservations(1);
    setPage(1);
  }

  async function handleExport() {
    setExporting(true);
    try {
      const params = new URLSearchParams();
      if (statusFilter !== "ALL") params.set("status", statusFilter);
      const url = cabinId
        ? `/reservations/cabin/${cabinId}/export?${params}`
        : `/reservations/export?${params}`;
      const data = await api.get<Reservation[]>(url);
      await exportReservationsPdf(data ?? [], { status: statusFilter, cabinId });
    } finally {
      setExporting(false);
    }
  }

  const colCount = COLS(!cabinId);

  return (
    <>
      <Card className="overflow-hidden">
        {/* Toolbar */}
        <div className="px-5 py-4 border-b border-border flex flex-col sm:flex-row sm:items-center gap-3 justify-between">
          <div>
            <h3 className="font-semibold text-sm leading-none">Reservas</h3>
            <p className="text-xs text-muted-foreground mt-1">
              {meta ? `${meta.total} ${meta.total === 1 ? "reserva" : "reservas"}` : "…"}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Select value={statusFilter} onValueChange={handleStatusChange}>
              <SelectTrigger className="h-8 w-36 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">Todas</SelectItem>
                <SelectItem value={ReservationStatus.CONFIRMED}>Confirmadas</SelectItem>
                <SelectItem value={ReservationStatus.CANCELLED}>Canceladas</SelectItem>
              </SelectContent>
            </Select>
            <Button
              size="sm"
              variant="outline"
              className="h-8 gap-1.5 text-xs"
              onClick={handleExport}
              disabled={exporting || loading}
            >
              {exporting
                ? <Loader2 className="w-3.5 h-3.5 animate-spin" />
                : <FileDown className="w-3.5 h-3.5" />}
              {exporting ? "Exportando…" : "Exportar PDF"}
            </Button>
            <Button size="sm" className="h-8 gap-1.5 text-xs" onClick={openCreate}>
              <Plus className="w-3.5 h-3.5" />
              Nueva reserva
            </Button>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className="text-[11px] font-semibold whitespace-nowrap min-w-36 text-center">Cliente</TableHead>
                {!cabinId && <TableHead className="text-[11px] font-semibold whitespace-nowrap min-w-24 text-center">Cabaña</TableHead>}
                <TableHead className="text-[11px] font-semibold whitespace-nowrap w-28 text-center">Check-in</TableHead>
                <TableHead className="text-[11px] font-semibold whitespace-nowrap w-28 text-center">Check-out</TableHead>
                <TableHead className="text-[11px] font-semibold whitespace-nowrap w-16 text-center">Noches</TableHead>
                <TableHead className="text-[11px] font-semibold whitespace-nowrap w-28 text-center">Total</TableHead>
                <TableHead className="text-[11px] font-semibold whitespace-nowrap w-28 text-center">Seña</TableHead>
                <TableHead className="text-[11px] font-semibold whitespace-nowrap w-28 text-center">Saldo</TableHead>
                <TableHead className="w-24" />
              </TableRow>
            </TableHeader>

            <TableBody>
              {loading &&
                Array.from({ length: 5 }).map((_, i) => (
                  <TableRow key={i}>
                    {Array.from({ length: colCount }).map((_, j) => (
                      <TableCell key={j}>
                        <Skeleton className="h-4 w-full rounded" />
                      </TableCell>
                    ))}
                  </TableRow>
                ))}

              {!loading && reservations.length === 0 && (
                <TableRow>
                  <TableCell colSpan={colCount} className="py-12 text-center text-sm text-muted-foreground">
                    Sin reservas para mostrar
                  </TableCell>
                </TableRow>
              )}

              {!loading && reservations.map((r) => {
                const nights = nightsBetween(r.checkIn, r.checkOut);
                const remaining = (r.totalAmount ?? 0) - (r.deposit ?? 0);
                const isCancelled = r.status === ReservationStatus.CANCELLED;

                return (
                  <TableRow
                    key={r.id}
                    className={cn(
                      isCancelled && "opacity-60 bg-muted/20",
                    )}
                  >
                    <TableCell>
                      <GuestCell r={r} isCancelled={isCancelled} />
                    </TableCell>

                    {!cabinId && (
                      <TableCell className="text-[13px] text-muted-foreground whitespace-nowrap text-center">
                        {r.cabin.name}
                      </TableCell>
                    )}

                    <TableCell className="text-[13px] tabular-nums whitespace-nowrap text-center">
                      {formatDate(r.checkIn)}
                    </TableCell>
                    <TableCell className="text-[13px] tabular-nums whitespace-nowrap text-center">
                      {formatDate(r.checkOut)}
                    </TableCell>
                    <TableCell className="text-[13px] tabular-nums whitespace-nowrap text-center text-muted-foreground">
                      {nights}
                    </TableCell>
                    <TableCell className="text-[13px] font-medium tabular-nums whitespace-nowrap text-center">
                      {formatARS(r.totalAmount ?? 0)}
                    </TableCell>
                    <TableCell className="text-[13px] tabular-nums whitespace-nowrap text-center text-muted-foreground">
                      {formatARS(r.deposit ?? 0)}
                    </TableCell>
                    <TableCell className={cn(
                      "text-[13px] tabular-nums font-medium whitespace-nowrap text-center",
                      !isCancelled && (remaining > 0 ? "text-amber-600" : "text-emerald-600"),
                    )}>
                      {formatARS(remaining)}
                    </TableCell>

                    <TableCell>
                      <div className="flex items-center justify-center gap-0.5">
                        <NotesPopover
                          reservationId={r.id}
                          notes={r.notes}
                          onSaved={handleNoteSaved}
                        />
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 text-muted-foreground hover:text-foreground"
                          onClick={() => openEdit(r)}
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 text-muted-foreground hover:text-destructive"
                          onClick={() => setDeleteTarget(r)}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>

        {/* Pagination */}
        {meta && meta.totalPages > 1 && (
          <div className="px-5 py-3 border-t border-border flex items-center justify-between gap-4">
            <p className="text-xs text-muted-foreground">
              Página {meta.currentPage} de {meta.totalPages}
            </p>
            <div className="flex items-center gap-1.5">
              <Button
                variant="outline"
                size="sm"
                className="h-7 px-2.5 text-xs gap-1"
                disabled={!meta.hasPreviousPage || loading}
                onClick={() => setPage((p) => p - 1)}
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                Anterior
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="h-7 px-2.5 text-xs gap-1"
                disabled={!meta.hasNextPage || loading}
                onClick={() => setPage((p) => p + 1)}
              >
                Siguiente
                <ChevronRight className="w-3.5 h-3.5" />
              </Button>
            </div>
          </div>
        )}
      </Card>

      <ReservationSheet
        open={sheetOpen}
        onOpenChange={setSheetOpen}
        cabins={cabinId ? cabins.filter((c) => c.id === cabinId) : cabins}
        editing={editing}
        onSaved={handleSaved}
      />

      <AlertDialog open={!!deleteTarget} onOpenChange={(v) => { if (!v) setDeleteTarget(null); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Eliminar reserva</AlertDialogTitle>
            <AlertDialogDescription>
              ¿Eliminar la reserva de{" "}
              <strong>{deleteTarget?.guest.firstName} {deleteTarget?.guest.lastName}</strong>
              {" "}del {deleteTarget ? formatDate(deleteTarget.checkIn) : ""}?
              Esta acción no se puede deshacer.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting}>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={deleting}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deleting ? "Eliminando…" : "Eliminar"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
