"use client";

import { useCallback, useEffect, useState } from "react";
import { api } from "@/lib/api";
import { formatARS, formatDate, nightsBetween } from "@/common/helpers";
import { ReservationStatus } from "@/common/enums";
import type { Reservation } from "@/common/types";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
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
import { Pencil, Plus, Trash2, Mail, Phone, CreditCard, StickyNote } from "lucide-react";
import { ReservationSheet } from "@/components/reservation-sheet";
import type { CabinOption } from "@/components/cabin-select";

type StatusFilter = "ALL" | ReservationStatus;

const STATUS_LABEL: Record<ReservationStatus, string> = {
  [ReservationStatus.CONFIRMED]: "Confirmada",
  [ReservationStatus.CANCELLED]: "Cancelada",
};

function StatusBadge({ status }: { status: ReservationStatus }) {
  if (status === ReservationStatus.CONFIRMED) {
    return (
      <Badge className="bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-50 font-medium text-[11px] whitespace-nowrap">
        Confirmada
      </Badge>
    );
  }
  return (
    <Badge variant="outline" className="text-muted-foreground font-medium text-[11px] whitespace-nowrap">
      Cancelada
    </Badge>
  );
}

function GuestCell({ r }: { r: Reservation }) {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <button className="text-left hover:text-primary transition-colors cursor-pointer group">
          <p className="font-medium text-[13px] leading-none group-hover:underline underline-offset-2 whitespace-nowrap">
            {r.guest.firstName} {r.guest.lastName}
          </p>
          <p className="text-[11px] text-muted-foreground mt-1 truncate max-w-40">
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

interface ReservationsTableProps {
  cabinId?: string;
}

export function ReservationsTable({ cabinId }: ReservationsTableProps) {
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [cabins, setCabins] = useState<CabinOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");

  const [sheetOpen, setSheetOpen] = useState(false);
  const [editing, setEditing] = useState<Reservation | null>(null);

  const [deleteTarget, setDeleteTarget] = useState<Reservation | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchReservations = useCallback(async () => {
    const url = cabinId ? `/reservations/cabin/${cabinId}` : `/reservations`;
    const data = await api.get<Reservation[]>(url);
    setReservations(data ?? []);
  }, [cabinId]);

  const fetchCabins = useCallback(async () => {
    const data = await api.get<CabinOption[]>("/cabin");
    setCabins(data ?? []);
  }, []);

  useEffect(() => {
    setLoading(true);
    Promise.all([fetchReservations(), fetchCabins()]).finally(() => setLoading(false));
  }, [fetchReservations, fetchCabins]);

  function openCreate() {
    setEditing(null);
    setSheetOpen(true);
  }

  function openEdit(r: Reservation) {
    setEditing(r);
    setSheetOpen(true);
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.delete(`/reservations/${deleteTarget.id}`);
      await fetchReservations();
    } finally {
      setDeleting(false);
      setDeleteTarget(null);
    }
  }

  const filtered = reservations.filter((r) =>
    statusFilter === "ALL" ? true : r.status === statusFilter
  );

  return (
    <>
      <Card className="overflow-hidden">
        {/* Header */}
        <div className="px-5 py-4 border-b border-border flex flex-col sm:flex-row sm:items-center gap-3 justify-between">
          <div>
            <h3 className="font-semibold text-sm leading-none">Reservas</h3>
            <p className="text-xs text-muted-foreground mt-1">
              {filtered.length} {filtered.length === 1 ? "reserva" : "reservas"}
              {statusFilter !== "ALL" && ` · ${STATUS_LABEL[statusFilter as ReservationStatus]}`}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Select
              value={statusFilter}
              onValueChange={(v) => setStatusFilter(v as StatusFilter)}
            >
              <SelectTrigger className="h-8 w-36 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">Todas</SelectItem>
                <SelectItem value={ReservationStatus.CONFIRMED}>Confirmadas</SelectItem>
                <SelectItem value={ReservationStatus.CANCELLED}>Canceladas</SelectItem>
              </SelectContent>
            </Select>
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
                <TableHead className="text-[11px] font-semibold whitespace-nowrap w-28 text-center">Estado</TableHead>
                <TableHead className="w-20" />
              </TableRow>
            </TableHeader>

            <TableBody>
              {loading &&
                Array.from({ length: 4 }).map((_, i) => (
                  <TableRow key={i}>
                    {Array.from({ length: cabinId ? 8 : 9 }).map((_, j) => (
                      <TableCell key={j}>
                        <Skeleton className="h-4 w-full rounded" />
                      </TableCell>
                    ))}
                  </TableRow>
                ))}

              {!loading && filtered.length === 0 && (
                <TableRow>
                  <TableCell
                    colSpan={cabinId ? 9 : 10}
                    className="py-10 text-center text-sm text-muted-foreground"
                  >
                    Sin reservas para mostrar
                  </TableCell>
                </TableRow>
              )}

              {!loading &&
                filtered.map((r) => {
                  const nights = nightsBetween(r.checkIn, r.checkOut);
                  const remaining = (r.totalAmount ?? 0) - (r.deposit ?? 0);
                  const isCancelled = r.status === ReservationStatus.CANCELLED;

                  return (
                    <TableRow
                      key={r.id}
                      className={isCancelled ? "opacity-50" : undefined}
                    >
                      <TableCell>
                        <GuestCell r={r} />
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
                      <TableCell
                        className={`text-[13px] tabular-nums font-medium whitespace-nowrap text-center ${
                          remaining > 0 ? "text-amber-600" : "text-emerald-600"
                        }`}
                      >
                        {formatARS(remaining)}
                      </TableCell>
                      <TableCell className="text-center">
                        <StatusBadge status={r.status as ReservationStatus} />
                      </TableCell>

                      <TableCell>
                        <div className="flex items-center justify-center gap-0.5">
                          {r.notes && (
                            <Popover>
                              <PopoverTrigger asChild>
                                <Button variant="ghost" size="icon" className="h-7 w-7 text-muted-foreground hover:text-foreground">
                                  <StickyNote className="w-3.5 h-3.5" />
                                </Button>
                              </PopoverTrigger>
                              <PopoverContent className="w-56 text-sm p-3" align="end">
                                <p className="font-medium text-xs text-muted-foreground mb-1">Notas</p>
                                <p className="text-sm">{r.notes}</p>
                              </PopoverContent>
                            </Popover>
                          )}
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
      </Card>

      {/* Reservation Sheet */}
      <ReservationSheet
        open={sheetOpen}
        onOpenChange={setSheetOpen}
        cabins={cabinId ? cabins.filter((c) => c.id === cabinId) : cabins}
        editing={editing}
        onSaved={fetchReservations}
      />

      {/* Delete Confirmation */}
      <AlertDialog
        open={!!deleteTarget}
        onOpenChange={(v) => { if (!v) setDeleteTarget(null); }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Eliminar reserva</AlertDialogTitle>
            <AlertDialogDescription>
              ¿Eliminar la reserva de{" "}
              <strong>
                {deleteTarget?.guest.firstName} {deleteTarget?.guest.lastName}
              </strong>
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
