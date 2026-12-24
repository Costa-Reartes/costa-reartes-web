"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type MouseEvent } from "react";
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
  StickyNote, ChevronLeft, ChevronRight, FileDown, Loader2, Users, Wallet, Eye,
} from "lucide-react";
import { ReservationSheet } from "@/components/reservation-sheet";
import { ReservationDetailDialog } from "@/components/reservation-detail-dialog";
import { VoucherTrackingBadge } from "@/components/admin/voucher-tracking";
import type { CabinOption } from "@/components/cabin-select";
import { exportReservationsPdf } from "@/lib/export-reservations-pdf";
import { ReservationDateFilterBar } from "@/components/admin/reservation-date-filter-bar";
import {
  DEFAULT_DATE_FILTER,
  applyDateParams,
  describeDateFilter,
  isValidRange,
  type DateFilter,
} from "@/lib/reservation-date-filter";

/** Reservas por página (coincide con el default del backend). */
const PAGE_SIZE = 50;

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

// ── PaginationBar ─────────────────────────────────────────────────────────

function PaginationBar({
  meta,
  pageSize,
  disabled,
  onPageChange,
  className,
}: {
  meta: PaginationMeta;
  pageSize: number;
  disabled: boolean;
  onPageChange: (page: number) => void;
  className?: string;
}) {
  const first = meta.total === 0 ? 0 : (meta.currentPage - 1) * pageSize + 1;
  const last = Math.min(meta.currentPage * pageSize, meta.total);

  return (
    <div className={cn("px-5 py-2.5 flex flex-wrap items-center justify-between gap-x-4 gap-y-2", className)}>
      <p className="text-xs text-muted-foreground tabular-nums">
        {meta.total === 0
          ? "Sin resultados"
          : <>Mostrando <span className="font-medium text-foreground">{first}–{last}</span> de{" "}
              <span className="font-medium text-foreground">{meta.total}</span>{" "}
              {meta.total === 1 ? "reserva" : "reservas"}</>}
      </p>
      <div className="flex items-center gap-1.5">
        <Button
          variant="outline"
          size="sm"
          className="h-7 px-2.5 text-xs gap-1"
          disabled={!meta.hasPreviousPage || disabled}
          onClick={() => onPageChange(meta.currentPage - 1)}
        >
          <ChevronLeft className="w-3.5 h-3.5" />
          Anterior
        </Button>
        <span className="text-xs text-muted-foreground tabular-nums px-1.5 whitespace-nowrap">
          Página <span className="font-medium text-foreground">{meta.currentPage}</span> de {meta.totalPages}
        </span>
        <Button
          variant="outline"
          size="sm"
          className="h-7 px-2.5 text-xs gap-1"
          disabled={!meta.hasNextPage || disabled}
          onClick={() => onPageChange(meta.currentPage + 1)}
        >
          Siguiente
          <ChevronRight className="w-3.5 h-3.5" />
        </Button>
      </div>
    </div>
  );
}

// ── ReservationsTable ─────────────────────────────────────────────────────

interface ReservationsTableProps {
  cabinId?: string;
  /** Solo reservas de este huésped (sin filtro de fechas: todas, pasadas incluidas). */
  guestId?: string;
  /** Nombre del huésped filtrado (para el PDF). */
  guestName?: string;
  /** Filtro de fechas (controlado por `ReservationsView`, compartido con el calendario). */
  dateFilter?: DateFilter;
  onDateFilterChange?: (filter: DateFilter) => void;
}

/**
 * Clic en una fila → abre el detalle, salvo que el clic venga de un control
 * propio de la fila (popover del huésped, notas, editar, eliminar) o de algo
 * renderizado en un portal (los eventos de React atraviesan portales, pero esos
 * nodos no están dentro de la fila en el DOM), o si se estaba seleccionando texto.
 */
function isRowActivation(e: MouseEvent<HTMLElement> | KeyboardEvent<HTMLElement>): boolean {
  const target = e.target as HTMLElement;
  if (!e.currentTarget.contains(target)) return false;
  if (target !== e.currentTarget && target.closest("button, a, input, textarea, select, [role='button'], [role='combobox']")) return false;
  if (e.type === "click" && window.getSelection()?.toString()) return false;
  return true;
}

// hasCabinCol=true → 12 cols; false → 11 cols
const COLS = (hasCabinCol: boolean) => (hasCabinCol ? 12 : 11);

export function ReservationsTable({
  cabinId,
  guestId,
  guestName,
  dateFilter = DEFAULT_DATE_FILTER,
  onDateFilterChange,
}: ReservationsTableProps) {
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [cabins, setCabins] = useState<CabinOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [meta, setMeta] = useState<PaginationMeta | null>(null);
  const [error, setError] = useState<string | null>(null);
  // Con filtro por huésped se muestran todos los estados (para poder gestionar
  // también las canceladas); sin él, el default sigue siendo "Confirmadas".
  const [statusFilter, setStatusFilter] = useState<StatusFilter>(
    guestId ? "ALL" : ReservationStatus.CONFIRMED,
  );
  const [statusFor, setStatusFor] = useState(guestId);
  if (statusFor !== guestId) {
    setStatusFor(guestId);
    setStatusFilter(guestId ? "ALL" : ReservationStatus.CONFIRMED);
  }
  const [reloadToken, setReloadToken] = useState(0);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [editing, setEditing] = useState<Reservation | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Reservation | null>(null);
  const [viewing, setViewing] = useState<Reservation | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [exporting, setExporting] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);
  const requestId = useRef(0);

  const rangeValid = isValidRange(dateFilter);
  const from = dateFilter.preset === "upcoming" ? undefined : dateFilter.from;
  const to = dateFilter.preset === "upcoming" ? undefined : dateFilter.to;

  // La página queda atada a los filtros: si cambia cabaña, estado o fechas,
  // vuelve sola a 1 (sin un fetch intermedio con la página vieja).
  const filterKey = JSON.stringify([cabinId ?? null, guestId ?? null, statusFilter, from ?? null, to ?? null]);
  const [pageState, setPageState] = useState({ key: filterKey, page: 1 });
  const page = pageState.key === filterKey ? pageState.page : 1;
  const setPage = (p: number) => setPageState({ key: filterKey, page: p });

  function buildParams(): URLSearchParams {
    const params = new URLSearchParams();
    if (statusFilter !== "ALL") params.set("status", statusFilter);
    if (guestId) params.set("guestId", guestId);
    applyDateParams(params, dateFilter);
    return params;
  }

  useEffect(() => {
    if (!rangeValid) return;
    const id = ++requestId.current;
    const params = buildParams();
    params.set("page", String(page));
    params.set("limit", String(PAGE_SIZE));
    const url = cabinId
      ? `/reservations/cabin/${cabinId}?${params}`
      : `/reservations?${params}`;

    setLoading(true);
    setError(null);
    api
      .get<{ data: Reservation[]; meta: PaginationMeta }>(url)
      .then((result) => {
        if (id !== requestId.current) return; // respuesta vieja: la ignora
        setReservations(result?.data ?? []);
        setMeta(result?.meta ?? null);
      })
      .catch((err: unknown) => {
        if (id !== requestId.current) return;
        // No ocultar el error como "sin reservas": un 400 del backend (p. ej. un
        // backend viejo que no conoce `from`/`to`) tiene que verse.
        setReservations([]);
        setMeta(null);
        setError(err instanceof Error ? err.message : "No se pudieron cargar las reservas");
      })
      .finally(() => {
        if (id === requestId.current) setLoading(false);
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cabinId, guestId, statusFilter, from, to, page, rangeValid, reloadToken]);

  useEffect(() => {
    api.get<CabinOption[]>("/cabin").then((data) => setCabins(data ?? []));
  }, []);

  function handleStatusChange(v: string) {
    setStatusFilter(v as StatusFilter);
  }

  function goToPage(p: number, scroll = false) {
    setPage(p);
    if (scroll) cardRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function reloadFirstPage() {
    setPage(1);
    setReloadToken((t) => t + 1);
  }

  function openCreate() { setEditing(null); setSheetOpen(true); }
  function openEdit(r: Reservation) { setEditing(r); setSheetOpen(true); }
  function openDetail(r: Reservation) { setViewing(r); }
  function editFromDetail(r: Reservation) { setViewing(null); openEdit(r); }

  // Optimistic update after inline note save
  function handleNoteSaved(id: string, newNotes: string | null) {
    setReservations((prev) =>
      prev.map((r) => (r.id === id ? { ...r, notes: newNotes } : r)),
    );
  }

  function handleVoucherSent(updated: Reservation) {
    setReservations((prev) =>
      prev.map((r) => (r.id === updated.id ? updated : r)),
    );
    setViewing((current) => (current?.id === updated.id ? updated : current));
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.delete(`/reservations/${deleteTarget.id}`);
      reloadFirstPage();
    } finally {
      setDeleting(false);
      setDeleteTarget(null);
    }
  }

  function handleSaved() {
    reloadFirstPage();
  }

  async function handleExport() {
    setExporting(true);
    try {
      const params = buildParams();
      const url = cabinId
        ? `/reservations/cabin/${cabinId}/export?${params}`
        : `/reservations/export?${params}`;
      const data = await api.get<Reservation[]>(url);
      await exportReservationsPdf(data ?? [], {
        status: statusFilter,
        cabinId,
        cabins: cabins.map(({ id, name }) => ({ id, name })),
        dateLabel: [guestName && `Huésped: ${guestName}`, describeDateFilter(dateFilter, !!guestId)]
          .filter(Boolean)
          .join("  ·  "),
        from,
        to,
      });
    } finally {
      setExporting(false);
    }
  }

  const colCount = COLS(!cabinId);

  return (
    <>
      <Card ref={cardRef} className="overflow-hidden scroll-mt-4">
        {/* Toolbar */}
        <div className="px-5 py-4 border-b border-border flex flex-col sm:flex-row sm:items-center gap-3 justify-between">
          <div>
            <h3 className="font-semibold text-sm leading-none">Reservas</h3>
            <p className="text-xs text-muted-foreground mt-1">
              {!rangeValid ? "—" : meta ? `${meta.total} ${meta.total === 1 ? "reserva" : "reservas"}` : "…"}
              {" · "}
              {describeDateFilter(dateFilter, !!guestId) || "Rango personalizado"}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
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
              disabled={exporting || loading || !rangeValid}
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

        {onDateFilterChange && (
          <ReservationDateFilterBar
            value={dateFilter}
            onChange={onDateFilterChange}
            guestActive={!!guestId}
          />
        )}

        {rangeValid && meta && meta.total > 0 && (
          <PaginationBar
            meta={meta}
            pageSize={PAGE_SIZE}
            disabled={loading}
            onPageChange={(p) => goToPage(p)}
            className="border-b border-border"
          />
        )}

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
                <TableHead className="text-[11px] font-semibold whitespace-nowrap w-20 text-center">Huéspedes</TableHead>
                <TableHead className="text-[11px] font-semibold whitespace-nowrap w-28 text-center">Total</TableHead>
                <TableHead className="text-[11px] font-semibold whitespace-nowrap w-28 text-center">Seña</TableHead>
                <TableHead className="text-[11px] font-semibold whitespace-nowrap min-w-28 text-center">Medio de pago</TableHead>
                <TableHead className="text-[11px] font-semibold whitespace-nowrap w-28 text-center">Saldo</TableHead>
                <TableHead className="text-[11px] font-semibold whitespace-nowrap w-28 text-center">Voucher</TableHead>
                <TableHead className="w-28" />
              </TableRow>
            </TableHeader>

            <TableBody>
              {loading && rangeValid &&
                Array.from({ length: 5 }).map((_, i) => (
                  <TableRow key={i}>
                    {Array.from({ length: colCount }).map((_, j) => (
                      <TableCell key={j}>
                        <Skeleton className="h-4 w-full rounded" />
                      </TableCell>
                    ))}
                  </TableRow>
                ))}

              {(!loading || !rangeValid) && (reservations.length === 0 || !rangeValid) && (
                <TableRow>
                  <TableCell colSpan={colCount} className="py-12 text-center text-sm text-muted-foreground">
                    {!rangeValid ? (
                      "Corregí el rango de fechas para ver reservas"
                    ) : error ? (
                      <span className="text-destructive">
                        Error al cargar las reservas: {error}
                      </span>
                    ) : (
                      "Sin reservas para mostrar con estos filtros"
                    )}
                  </TableCell>
                </TableRow>
              )}

              {!loading && rangeValid && reservations.map((r) => {
                const nights = nightsBetween(r.checkIn, r.checkOut);
                const remaining = (r.totalAmount ?? 0) - (r.deposit ?? 0);
                const isCancelled = r.status === ReservationStatus.CANCELLED;

                return (
                  <TableRow
                    key={r.id}
                    tabIndex={0}
                    aria-label={`Ver detalle de la reserva de ${r.guest.firstName} ${r.guest.lastName}`}
                    onClick={(e) => isRowActivation(e) && openDetail(r)}
                    onKeyDown={(e) => {
                      if ((e.key === "Enter" || e.key === " ") && e.target === e.currentTarget) {
                        e.preventDefault();
                        openDetail(r);
                      }
                    }}
                    className={cn(
                      "cursor-pointer transition-colors hover:bg-primary/[0.04] focus-visible:outline-none focus-visible:bg-primary/[0.06]",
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
                    <TableCell
                      className={cn(
                        "text-[13px] tabular-nums whitespace-nowrap text-center text-muted-foreground",
                        !isCancelled && (r.guestsCount ?? 1) > r.cabin.capacity && "text-amber-600",
                      )}
                      title={
                        (r.guestsCount ?? 1) > r.cabin.capacity
                          ? `Supera la capacidad habitual (${r.cabin.capacity})`
                          : `Capacidad habitual: ${r.cabin.capacity}`
                      }
                    >
                      <span className="inline-flex items-center gap-1">
                        <Users className="w-3.5 h-3.5" />
                        {r.guestsCount ?? 1} pers.
                      </span>
                    </TableCell>
                    <TableCell className="text-[13px] font-medium tabular-nums whitespace-nowrap text-center">
                      {formatARS(r.totalAmount ?? 0)}
                    </TableCell>
                    <TableCell className="text-[13px] tabular-nums whitespace-nowrap text-center text-muted-foreground">
                      {formatARS(r.deposit ?? 0)}
                    </TableCell>
                    <TableCell className="text-[13px] whitespace-nowrap text-center text-muted-foreground">
                      {r.paymentMethod ? (
                        <span className="inline-flex items-center gap-1 max-w-36" title={r.paymentMethod.name}>
                          <Wallet className="w-3.5 h-3.5 shrink-0" />
                          <span className="truncate">{r.paymentMethod.name}</span>
                        </span>
                      ) : (
                        <span className="text-muted-foreground/50">—</span>
                      )}
                    </TableCell>
                    <TableCell className={cn(
                      "text-[13px] tabular-nums font-medium whitespace-nowrap text-center",
                      !isCancelled && (remaining > 0 ? "text-amber-600" : "text-emerald-600"),
                    )}>
                      {formatARS(remaining)}
                    </TableCell>
                    <TableCell className="text-center">
                      <VoucherTrackingBadge reservation={r} />
                    </TableCell>

                    <TableCell>
                      <div className="flex items-center justify-center gap-0.5">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 text-muted-foreground hover:text-primary"
                          onClick={() => openDetail(r)}
                          aria-label="Ver detalle"
                          title="Ver detalle"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </Button>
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
                          aria-label="Editar reserva"
                          title="Editar reserva"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 text-muted-foreground hover:text-destructive"
                          onClick={() => setDeleteTarget(r)}
                          aria-label="Eliminar reserva"
                          title="Eliminar reserva"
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

        {/* Pagination (pie) */}
        {rangeValid && meta && meta.total > 0 && (
          <PaginationBar
            meta={meta}
            pageSize={PAGE_SIZE}
            disabled={loading}
            onPageChange={(p) => goToPage(p, true)}
            className="border-t border-border"
          />
        )}
      </Card>

      <ReservationDetailDialog
        reservation={viewing}
        onOpenChange={(v) => { if (!v) setViewing(null); }}
        onEdit={editFromDetail}
        onVoucherSent={handleVoucherSent}
      />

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
