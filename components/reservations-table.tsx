"use client";

import { useEffect, useMemo, useState } from "react";
import { api } from "@/lib/api";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatDate, nightsBetween } from "@/common/helpers";
import { Guest, Reservation } from "@/common/types";
import { Pencil, Trash2 } from "lucide-react";

type Cabin = {
  id: string;
  name: string;
  basePrice: number;
};

export function ReservationsTable({ cabinId }: { cabinId?: string }) {
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [cabins, setCabins] = useState<Cabin[]>([]);
  const [loading, setLoading] = useState(true);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Reservation | null>(null);

  const [guestSuggestions, setGuestSuggestions] = useState<Guest[]>([]);

  const [form, setForm] = useState({
    email: "",
    firstName: "",
    lastName: "",
    cabinId: cabinId || "",
    checkin: "",
    checkout: "",
    totalAmount: "",
    deposit: "",
  });

  /* ================= FETCH ================= */

  async function fetchReservations() {
    const url = cabinId ? `/reservations/cabin/${cabinId}` : `/reservations`;
    const data = await api.get<Reservation[]>(url);
    setReservations(data);
  }

  async function fetchCabins() {
    const data = await api.get<Cabin[]>("/cabin");
    setCabins(data);
  }

  useEffect(() => {
    Promise.all([fetchReservations(), fetchCabins()]).finally(() =>
      setLoading(false)
    );
  }, [cabinId]);

  /* ================= AUTOCOMPLETE ================= */

  useEffect(() => {
    if (!form.email) return;

    const timeout = setTimeout(async () => {
      const data = await api.get<Guest[]>(
        `/guests/search?email=${form.email}`
      );
      setGuestSuggestions(data);
    }, 300);

    return () => clearTimeout(timeout);
  }, [form.email]);

  function selectGuest(g: Guest) {
    setForm((prev) => ({
      ...prev,
      email: g.email,
      firstName: g.firstName,
      lastName: g.lastName,
    }));
    setGuestSuggestions([]);
  }

  /* ================= PRICE SUGGESTION ================= */

  const suggestedTotal = useMemo(() => {
    if (!form.cabinId || !form.checkin || !form.checkout) return 0;

    const cabin = cabins.find((c) => c.id === form.cabinId);
    if (!cabin) return 0;

    const nights = nightsBetween(form.checkin, form.checkout);
    return nights * cabin.basePrice;
  }, [form.cabinId, form.checkin, form.checkout, cabins]);

  /* ================= ACTIONS ================= */

  function openCreate() {
    setEditing(null);
    setForm({
      email: "",
      firstName: "",
      lastName: "",
      cabinId: cabinId || "",
      checkin: "",
      checkout: "",
      totalAmount: "",
      deposit: "",
    });
    setDialogOpen(true);
  }

  function openEdit(r: Reservation) {
    setEditing(r);
    setForm({
      email: r.guest.email,
      firstName: r.guest.firstName,
      lastName: r.guest.lastName,
      cabinId: r.cabinId,
      checkin: r.checkIn.split("T")[0],
      checkout: r.checkOut.split("T")[0],
      totalAmount: String(r.totalAmount ?? ""),
      deposit: String(r.deposit ?? ""),
    });
    setDialogOpen(true);
  }

  const isValid =
    form.email &&
    form.firstName &&
    form.lastName &&
    form.checkin &&
    form.checkout &&
    form.cabinId &&
    form.totalAmount;

  async function handleSave() {
    if (!isValid) return;

    const payload = {
      email: form.email,
      firstName: form.firstName,
      lastName: form.lastName,
      cabinId: form.cabinId,
      checkIn: form.checkin,
      checkOut: form.checkout,
      totalAmount: Number(form.totalAmount),
      deposit: Number(form.deposit || 0),
    };

    if (editing) {
      await api.patch(`/reservations/${editing.id}`, payload);
    } else {
      await api.post("/reservations", payload);
    }

    await fetchReservations();
    setDialogOpen(false);
  }

  async function handleDelete(id: string) {
    await api.delete(`/reservations/${id}`);
    await fetchReservations();
  }

  /* ================= RENDER ================= */

  return (
    <Card className="p-5">
      <div className="flex justify-between mb-4">
        <h3 className="font-semibold">Reservaciones</h3>
        {cabinId && <Button onClick={openCreate}>Nueva reserva</Button>}
      </div>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Huésped</TableHead>
            {!cabinId && <TableHead>Cabaña</TableHead>}
            <TableHead>Check-in</TableHead>
            <TableHead>Check-out</TableHead>
            <TableHead>Noches</TableHead>
            <TableHead>Total</TableHead>
            <TableHead>Seña</TableHead>
            <TableHead>Restante</TableHead>
            <TableHead />
          </TableRow>
        </TableHeader>

        <TableBody>
          {reservations.map((r) => {
            const remaining = (r.totalAmount ?? 0) - (r.deposit ?? 0);

            return (
              <TableRow key={r.id}>
                <TableCell>
                  {r.guest.firstName} {r.guest.lastName}
                </TableCell>

                {!cabinId && <TableCell>{r.cabin.name}</TableCell>}

                <TableCell>{formatDate(r.checkIn)}</TableCell>
                <TableCell>{formatDate(r.checkOut)}</TableCell>
                <TableCell>
                  {nightsBetween(r.checkIn, r.checkOut)}
                </TableCell>

                <TableCell>${r.totalAmount ?? 0}</TableCell>
                <TableCell>${r.deposit ?? 0}</TableCell>
                <TableCell className="font-medium">
                  ${remaining}
                </TableCell>

                <TableCell className="text-right">
                  <div className="flex justify-end">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => openEdit(r)}
                    >
                      <Pencil className="w-4 h-4" />
                    </Button>

                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDelete(r.id)}
                      className="text-destructive"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>

      {/* ================= MODAL ================= */}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editing ? "Editar reserva" : "Nueva reserva"}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            {/* EMAIL */}
            <div className="space-y-2">
              <label className="text-sm font-medium">Email</label>
              <Input
                value={form.email}
                autoComplete="off"
                onChange={(e) =>
                  setForm({ ...form, email: e.target.value })
                }
              />

              {guestSuggestions.length > 0 && (
                <div className="border rounded shadow bg-white">
                  {guestSuggestions.map((g) => (
                    <div
                      key={g.id}
                      className="px-3 py-2 hover:bg-muted cursor-pointer text-sm"
                      onClick={() => selectGuest(g)}
                    >
                      {g.email}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* NOMBRE */}
            <div className="space-y-2">
              <label className="text-sm font-medium">Nombre</label>
              <Input
                value={form.firstName}
                onChange={(e) =>
                  setForm({ ...form, firstName: e.target.value })
                }
              />
            </div>

            {/* APELLIDO */}
            <div className="space-y-2">
              <label className="text-sm font-medium">Apellido</label>
              <Input
                value={form.lastName}
                onChange={(e) =>
                  setForm({ ...form, lastName: e.target.value })
                }
              />
            </div>

            {/* FECHAS */}
            <div className="grid grid-cols-2 gap-3">
              <Input
                type="date"
                value={form.checkin}
                onChange={(e) =>
                  setForm({ ...form, checkin: e.target.value })
                }
              />
              <Input
                type="date"
                value={form.checkout}
                onChange={(e) =>
                  setForm({ ...form, checkout: e.target.value })
                }
              />
            </div>

            {/* SUGERENCIA */}
            {suggestedTotal > 0 && (
              <div className="text-sm text-muted-foreground">
                Sugerido: <strong>${suggestedTotal}</strong> ({nightsBetween(form.checkin, form.checkout)} noches)
                <Button
                  variant="link"
                  size="sm"
                  onClick={() =>
                    setForm((prev) => ({
                      ...prev,
                      totalAmount: String(suggestedTotal),
                    }))
                  }
                >
                  usar
                </Button>
              </div>
            )}

            {/* TOTAL */}
            <div className="space-y-2">
              <label className="text-sm font-medium">Monto total</label>
              <Input
                type="number"
                value={form.totalAmount}
                onChange={(e) =>
                  setForm({ ...form, totalAmount: e.target.value })
                }
              />
            </div>

            {/* SEÑA */}
            <div className="space-y-2">
              <label className="text-sm font-medium">Seña</label>
              <Input
                type="number"
                value={form.deposit}
                onChange={(e) =>
                  setForm({ ...form, deposit: e.target.value })
                }
              />
            </div>
          </div>

          <DialogFooter>
            <Button onClick={handleSave}>Guardar</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  );
}