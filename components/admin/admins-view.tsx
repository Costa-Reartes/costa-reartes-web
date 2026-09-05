"use client";

import { useCallback, useEffect, useState } from "react";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Loader2, Trash2, UserPlus } from "lucide-react";

interface Admin {
  id: string;
  email: string;
  name: string | null;
  lastName: string | null;
  picture: string | null;
  createdAt: string;
  lastLoginAt: string | null;
}

function fullName(a: Admin) {
  const n = [a.name, a.lastName].filter(Boolean).join(" ").trim();
  return n || "—";
}

function formatDate(value: string | null) {
  if (!value) return "Nunca ingresó";
  return new Date(value).toLocaleDateString("es-AR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

export function AdminsView() {
  const { user } = useAuth();
  const [admins, setAdmins] = useState<Admin[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [email, setEmail] = useState("");
  const [adding, setAdding] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<Admin | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setError(null);
    try {
      const data = await api.get<Admin[]>("/admins");
      setAdmins(data ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo cargar la lista.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    const value = email.trim().toLowerCase();
    if (!value) return;
    setAdding(true);
    setError(null);
    try {
      await api.post("/admins", { email: value });
      setEmail("");
      await load();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "No se pudo agregar el administrador.",
      );
    } finally {
      setAdding(false);
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    setError(null);
    try {
      await api.delete(`/admins/${deleteTarget.id}`);
      setDeleteTarget(null);
      await load();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "No se pudo eliminar el administrador.",
      );
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  }

  const isLastAdmin = admins.length <= 1;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Administradores</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Solo los correos de esta lista pueden iniciar sesión en el panel con Google.
        </p>
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <Card className="p-6">
        <h3 className="text-sm font-semibold text-foreground mb-3">
          Agregar administrador
        </h3>
        <form onSubmit={handleAdd} className="flex flex-col sm:flex-row gap-3">
          <Input
            type="email"
            required
            placeholder="correo@gmail.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="sm:max-w-sm"
          />
          <Button type="submit" disabled={adding}>
            {adding ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <UserPlus className="h-4 w-4" />
            )}
            Agregar
          </Button>
        </form>
        <p className="text-xs text-muted-foreground mt-2">
          El perfil (nombre y foto) se completa automáticamente en el primer ingreso.
        </p>
      </Card>

      <Card className="p-6">
        <h3 className="text-sm font-semibold text-foreground mb-4">
          Administradores autorizados ({admins.length})
        </h3>

        {loading ? (
          <div className="flex items-center gap-2 text-sm text-muted-foreground py-6">
            <Loader2 className="h-4 w-4 animate-spin" /> Cargando…
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Correo</TableHead>
                  <TableHead>Nombre</TableHead>
                  <TableHead>Último acceso</TableHead>
                  <TableHead className="text-right">Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {admins.map((a) => (
                  <TableRow key={a.id}>
                    <TableCell className="font-medium text-foreground">
                      {a.email}
                      {user?.email === a.email && (
                        <span className="ml-2 text-xs text-muted-foreground">(vos)</span>
                      )}
                    </TableCell>
                    <TableCell>{fullName(a)}</TableCell>
                    <TableCell>{formatDate(a.lastLoginAt)}</TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setDeleteTarget(a)}
                        disabled={isLastAdmin}
                        title={
                          isLastAdmin
                            ? "Debe existir al menos un administrador"
                            : undefined
                        }
                      >
                        <Trash2 className="h-4 w-4" />
                        Eliminar
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}

        {isLastAdmin && !loading && (
          <p className="text-xs text-muted-foreground mt-3">
            Siempre debe quedar al menos un administrador. Agregá otro antes de poder
            eliminar este.
          </p>
        )}
      </Card>

      <AlertDialog
        open={!!deleteTarget}
        onOpenChange={(v) => {
          if (!v) setDeleteTarget(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Eliminar administrador</AlertDialogTitle>
            <AlertDialogDescription>
              <strong>{deleteTarget?.email}</strong> dejará de tener acceso al panel.
              {user?.email === deleteTarget?.email &&
                " Estás por eliminar tu propio acceso."}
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
    </div>
  );
}
