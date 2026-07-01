"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { api } from "@/lib/api";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Plus, Pencil, Trash2, Users, X, ImagePlus, Star } from "lucide-react";
import { Cabin } from "@/common/types/cabin.type";
import { formatCOP } from "@/common/helpers";
import { CabinPricingSection } from "@/components/cabin-pricing-section";

type CabinFormData = {
  name: string;
  description: string;
  capacity: number;
  basePrice: number;
  image: string;
  images: string[];
  amenities: string[];
};

const emptyForm: CabinFormData = {
  name: "",
  description: "",
  capacity: 2,
  basePrice: 0,
  image: "",
  images: [],
  amenities: [],
};

export default function AdminCabinsPage() {
  const [cabins, setCabins] = useState<Cabin[]>([]);
  const [amenitiesOptions, setAmenitiesOptions] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

  const [editingCabin, setEditingCabin] = useState<Cabin | null>(null);
  const [cabinToDelete, setCabinToDelete] = useState<Cabin | null>(null);

  const [form, setForm] = useState<CabinFormData>(emptyForm);

  const [amenityInput, setAmenityInput] = useState("");
  const [newImageUrl, setNewImageUrl] = useState("");


  const isFormValid =
    form.name.trim().length > 0 && form.capacity >= 1 && form.basePrice > 0;

  useEffect(() => {
    fetchAll();
  }, []);

  async function fetchAll() {
    try {
      setLoading(true);
      const [cabinsData, amenitiesData] = await Promise.all([
        api.get<Cabin[]>("/cabin"),
        api.get<string[]>("/amenity"),
      ]);
      setCabins(cabinsData);
      setAmenitiesOptions(amenitiesData);
    } finally {
      setLoading(false);
    }
  }

  // ---------------- DIALOGS ----------------

  const openCreateDialog = () => {
    setEditingCabin(null);
    setForm(emptyForm);
    setDialogOpen(true);
  };

  const openEditDialog = (cabin: Cabin) => {
    setEditingCabin(cabin);

    setForm({
      name: cabin.name,
      description: cabin.description || "",
      capacity: cabin.capacity,
      basePrice: cabin.basePrice ?? 0,
      image: cabin.images?.[0] || "",
      images: cabin.images || [],
      amenities: cabin.amenities || [],
    });

    setDialogOpen(true);
  };

  const openDeleteDialog = (cabin: Cabin) => {
    setCabinToDelete(cabin);
    setDeleteDialogOpen(true);
  };

  // ---------------- SAVE ----------------

  async function handleSave() {
    if (!isFormValid) return;
    
    if (!form.name.trim()) return;

    const payload = {
      name: form.name,
      description: form.description,
      capacity: form.capacity,
      basePrice: form.basePrice,
      images: form.images,
      amenities: form.amenities,
    };

    if (editingCabin) {
      await api.patch(`/cabin/${editingCabin.id}`, payload);
    } else {
      await api.post("/cabin", payload);
    }

    await fetchAll();

    setDialogOpen(false);
    setForm(emptyForm);
    setEditingCabin(null);
  }

  async function handleDelete() {
    if (!cabinToDelete) return;

    await api.delete(`/cabin/${cabinToDelete.id}`);
    await fetchAll();

    setDeleteDialogOpen(false);
    setCabinToDelete(null);
  }

  // ---------------- AMENITIES ----------------

  const filteredAmenities = amenitiesOptions.filter(
    (a) =>
      a.toLowerCase().includes(amenityInput.toLowerCase()) &&
      !form.amenities.includes(a),
  );

  const addAmenity = (name: string) => {
    if (!name.trim()) return;

    if (!form.amenities.includes(name)) {
      setForm({
        ...form,
        amenities: [...form.amenities, name],
      });
    }

    setAmenityInput("");
  };

  const removeAmenity = (name: string) => {
    setForm({
      ...form,
      amenities: form.amenities.filter((a) => a !== name),
    });
  };

  // ---------------- IMAGES ----------------

  const addImage = () => {
    if (!newImageUrl.trim()) return;

    if (!form.images.includes(newImageUrl)) {
      setForm({
        ...form,
        images: [...form.images, newImageUrl],
      });
    }

    setNewImageUrl("");
  };

  const removeImage = (url: string) => {
    setForm({
      ...form,
      images: form.images.filter((img) => img !== url),
    });
  };

  const setMainImage = (url: string) => {
    setForm({
      ...form,
      image: url,
    });
  };
    
  if (loading) {
    return <div className="p-6 text-sm">Cargando...</div>;
  }

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div className="flex justify-between">
        <div>
          <h1 className="text-2xl font-bold">Cabañas</h1>
          <p className="text-muted-foreground">Gestión del complejo</p>
        </div>

        <Button onClick={openCreateDialog}>
          <Plus className="w-4 h-4 mr-2" />
          Nueva
        </Button>
      </div>

      {/* TABLE */}
      <Card className="p-0 overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Imagen</TableHead>
              <TableHead>Nombre</TableHead>
              <TableHead>Capacidad</TableHead>
              <TableHead>Precio</TableHead>
              <TableHead>Amenities</TableHead>
              <TableHead />
            </TableRow>
          </TableHeader>

          <TableBody>
            {cabins.map((cabin) => (
              <TableRow key={cabin.id}>
                <TableCell>
                  <div className="relative w-16 h-12">
                    {cabin.images?.[0] ? (
                      <Image
                        src={cabin.images[0]}
                        alt=""
                        fill
                        className="object-cover rounded"
                      />
                    ) : (
                      <div className="w-full h-full bg-muted rounded flex items-center justify-center text-xs text-muted-foreground">
                        Sin imagen
                      </div>
                    )}
                  </div>
                </TableCell>

                <TableCell>{cabin.name}</TableCell>

                <TableCell>
                  <div className="flex items-center gap-1">
                    <Users className="w-4 h-4" />
                    {cabin.capacity}
                  </div>
                </TableCell>

                <TableCell>{formatCOP(cabin.basePrice ?? 0)}</TableCell>

                <TableCell>
                  <div className="flex flex-wrap gap-1">
                    {cabin.amenities?.slice(0, 3).map((a) => (
                      <Badge key={a}>{a}</Badge>
                    ))}
                  </div>
                </TableCell>

                <TableCell className="text-right">
                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={() => openEditDialog(cabin)}
                  >
                    <Pencil className="w-4 h-4" />
                  </Button>

                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={() => openDeleteDialog(cabin)}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>

      {/* MODAL */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingCabin ? "Editar Cabaña" : "Nueva Cabaña"}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-6 py-2">
            {/* INFO BASICA */}
            <div className="space-y-4">
              <h4 className="text-sm font-semibold text-muted-foreground">
                Información básica
              </h4>

              <div className="space-y-2">
                <label className="text-sm font-medium">Nombre</label>
                <Input
                  placeholder="Ej: Cabaña El Roble"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Descripción</label>
                <Textarea
                  placeholder="Describe la cabaña..."
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">
                    Capacidad (personas)
                  </label>

                  <Input
                    type="number"
                    min={1}
                    value={form.capacity}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        capacity: Math.max(1, Number(e.target.value)),
                      })
                    }
                  />

                  {form.capacity < 1 && (
                    <p className="text-xs text-destructive">
                      Debe ser al menos 1 huésped
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">
                    Precio base por noche
                  </label>

                  <Input
                    type="number"
                    min={0}
                    placeholder="Ej: 15000"
                    value={form.basePrice === 0 ? "" : form.basePrice}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        basePrice: Number(e.target.value),
                      })
                    }
                  />

                  {form.basePrice <= 0 && (
                    <p className="text-xs text-destructive">
                      El precio debe ser mayor a 0
                    </p>
                  )}

                  <p className="text-xs text-muted-foreground">
                    Precio base sin descuentos ni extras.
                  </p>
                </div>
              </div>
            </div>

            {/* PRECIOS POR FECHA */}
            <div className="space-y-4">
              <h4 className="text-sm font-semibold text-muted-foreground">
                Precios por fecha
              </h4>

              {editingCabin ? (
                <CabinPricingSection
                  cabinId={editingCabin.id}
                  basePrice={form.basePrice}
                />
              ) : (
                <p className="text-xs text-muted-foreground">
                  Guardá la cabaña primero para poder asignar precios especiales por fecha.
                </p>
              )}
            </div>

            {/* AMENITIES */}
            <div className="space-y-4">
              <h4 className="text-sm font-semibold text-muted-foreground">
                Amenities
              </h4>

              <div className="space-y-2">
                <label className="text-sm font-medium">Agregar amenity</label>

                <Input
                  placeholder="Ej: WiFi, Piscina..."
                  value={amenityInput}
                  onChange={(e) => setAmenityInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addAmenity(amenityInput);
                    }
                  }}
                />

                {amenityInput && filteredAmenities.length > 0 && (
                  <div className="border rounded bg-white shadow-sm mt-1">
                    {filteredAmenities.map((a) => (
                      <div
                        key={a}
                        className="px-3 py-2 text-sm hover:bg-muted cursor-pointer"
                        onClick={() => addAmenity(a)}
                      >
                        {a}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex flex-wrap gap-2">
                {form.amenities.map((a) => (
                  <Badge
                    key={a}
                    variant="secondary"
                    className="flex items-center gap-1"
                  >
                    {a}
                    <X
                      className="w-3 h-3 cursor-pointer"
                      onClick={() => removeAmenity(a)}
                    />
                  </Badge>
                ))}
              </div>
            </div>

            {/* IMAGENES */}
            <div className="space-y-4">
              <h4 className="text-sm font-semibold text-muted-foreground">
                Imágenes
              </h4>

              <div className="flex gap-2">
                <Input
                  placeholder="URL de imagen"
                  value={newImageUrl}
                  onChange={(e) => setNewImageUrl(e.target.value)}
                />
                <Button onClick={addImage} type="button">
                  <ImagePlus className="w-4 h-4" />
                </Button>
              </div>

              <div className="grid grid-cols-4 gap-2">
                {form.images.map((img) => (
                  <div key={img} className="relative group">
                    {img && (
                      <>
                        <Image
                          src={img}
                          alt=""
                          width={100}
                          height={60}
                          className="rounded object-cover"
                        />

                        <button
                          onClick={() => removeImage(img)}
                          className="absolute top-1 right-1 bg-black/60 text-white rounded-full p-1 opacity-0 group-hover:opacity-100"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              Cancelar
            </Button>

            <Button onClick={handleSave} disabled={!isFormValid}>
              {editingCabin ? "Guardar cambios" : "Crear cabaña"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* DELETE */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Eliminar</AlertDialogTitle>
            <AlertDialogDescription>¿Seguro?</AlertDialogDescription>
          </AlertDialogHeader>

          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete}>
              Eliminar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
