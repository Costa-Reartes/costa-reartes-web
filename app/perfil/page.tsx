"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth";

import {
  User,
  Mail,
  CreditCard,
  Building,
  Hash,
  Shield,
  Camera,
  Save,
  Trophy,
  Target,
  TrendingUp,
  Award,
  CheckCircle2,
  Phone,
  MapPin,
  Award as IdCard,
  Plus,
  Trash2,
  Star,
} from "lucide-react";

import { AuthenticatedHeader } from "@/components/auth/authenticated-header";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { api, apiFetch } from "@/lib/api";

type UserProfile = {
  firstName: string;
  lastName: string;
  email: string;
  avatarUrl?: string;
  dni?: string;
  phone?: string;
  country: string;
  province?: string;
  city?: string;
};

type UserStats = {
  totalPredictions: number;
  accuracy: number;
  bestRanking: number;
  totalEarnings: number;
};

type BankAccount = {
  id: string;
  entity: string;
  cbuCvu?: string;
  alias?: string;
  isDefault: boolean;
};

export default function ProfilePage() {
  const { user, setUser } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const [profileData, setProfileData] = useState<UserProfile>({
    firstName: "",
    lastName: "",
    email: "",
    avatarUrl: "",
    dni: "",
    phone: "",
    country: "Argentina",
    province: "",
    city: "",
  });

  const [stats, setStats] = useState<UserStats>({
    totalPredictions: 0,
    accuracy: 0,
    bestRanking: 0,
    totalEarnings: 0,
  });

  const [bankAccounts, setBankAccounts] = useState<BankAccount[]>([]);
  const [newAccount, setNewAccount] = useState({
    entity: "MercadoPago" as const,
    cbuCvu: "",
    alias: "",
  });
  const [isAddingAccount, setIsAddingAccount] = useState(false);

  // 🧭 Fetch de perfil, stats y cuentas al montar
  useEffect(() => {
    async function fetchData() {
      try {
        const [profile, statsData, accounts] = await Promise.all([
          apiFetch<UserProfile>("/user/me/profile"),
          apiFetch<UserStats>("/user/me/stats"),
          apiFetch<BankAccount[]>("/user/me/bank-accounts"),
        ]);

        setProfileData({
          firstName: profile.firstName,
          lastName: profile.lastName,
          email: profile.email,
          avatarUrl: profile.avatarUrl || "",
          dni: profile.dni || "",
          phone: profile.phone || "",
          country: profile.country || "Argentina",
          province: profile.province || "",
          city: profile.city || "",
        });
        setStats(statsData);
        setBankAccounts(accounts);
      } catch (err) {
        console.error("Error loading profile:", err);
      }
    }

    fetchData();
  }, []);

  // 🔹 Manejadores
  const handleProfileChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    setProfileData({ ...profileData, [e.target.name]: e.target.value });
  };

  const handleSaveProfile = async () => {
    try {
      await apiFetch("/user/me/profile", {
        method: "PATCH",
        body: JSON.stringify({
          firstName: profileData.firstName,
          lastName: profileData.lastName,
          phone: profileData.phone,
          dni: profileData.dni,
          country: profileData.country,
          province: profileData.province,
          city: profileData.city,
        }),
      });
      setSaveSuccess(true);
      setIsEditing(false);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (error) {
      console.error("Error saving profile:", error);
    }
  };
  const handleUploadAvatar = async (file: File) => {
    const formData = new FormData();
    formData.append("avatar", file);

    const data = await api.patch<{ avatarUrl: string }>(
      `/user/me/avatar`,
      formData
    );

    if (user) {
      const updatedUser = { ...user, avatarUrl: data.avatarUrl };
      setUser(updatedUser);
    }

    setProfileData({ ...profileData, avatarUrl: data.avatarUrl });

    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  const handleNewAccountChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    setNewAccount({ ...newAccount, [e.target.name]: e.target.value });
  };

  const handleAddAccount = async () => {
    if (!newAccount.cbuCvu && !newAccount.alias) {
      alert("Debes ingresar un CBU/CVU o un alias");
      return;
    }

    try {
      const created = await apiFetch<BankAccount>("/user/me/bank-accounts", {
        method: "POST",
        body: JSON.stringify(newAccount),
      });
      setBankAccounts([...bankAccounts, created]);
      setNewAccount({ entity: "MercadoPago", cbuCvu: "", alias: "" });
      setIsAddingAccount(false);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (err) {
      console.error("Error creating account:", err);
    }
  };

  const handleDeleteAccount = async (id: string) => {
    try {
      await apiFetch(`/user/me/bank-accounts/${id}`, {
        method: "DELETE",
      });
      setBankAccounts(bankAccounts.filter((acc) => acc.id !== id));
    } catch (err) {
      console.error("Error deleting account:", err);
    }
  };

  const handleSetDefault = async (id: string) => {
    try {
      await apiFetch(`/user/me/bank-accounts/${id}/default`, {
        method: "PATCH",
      });
      setBankAccounts(
        bankAccounts.map((acc) => ({
          ...acc,
          isDefault: acc.id === id,
        }))
      );
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (err) {
      console.error("Error setting default:", err);
    }
  };

  // Subida de avatar al seleccionar archivo
  const handleAvatarSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const preview = URL.createObjectURL(file);
      setProfileData({ ...profileData, avatarUrl: preview });
      handleUploadAvatar(file);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <AuthenticatedHeader />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {saveSuccess && (
          <Alert className="mb-6 bg-green-50 border-green-200">
            <CheckCircle2 className="h-4 w-4 text-green-600" />
            <AlertDescription className="text-green-800">
              Cambios guardados exitosamente
            </AlertDescription>
          </Alert>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Profile Overview */}
          <div className="lg:col-span-1 space-y-6">
            <Card>
              <CardContent className="pt-6">
                <div className="flex flex-col items-center text-center">
                  <div className="relative">
                    {/* Avatar */}
                    <Avatar className="h-24 w-24">
                      <AvatarImage
                        src={profileData.avatarUrl || "/placeholder.svg"}
                        alt="Avatar"
                      />
                      <AvatarFallback className="text-2xl">
                        {profileData.firstName?.[0]}
                        {profileData.lastName?.[0]}
                      </AvatarFallback>
                    </Avatar>

                    {/* Ícono de cámara con input funcional */}
                    <button
                      type="button"
                      className="absolute bottom-0 right-0 bg-white rounded-full p-1 shadow-md hover:bg-gray-100"
                      onClick={() =>
                        document.getElementById("avatarInput")?.click()
                      }
                    >
                      <Camera className="h-4 w-4 text-gray-700" />
                    </button>

                    {/* Input file real (oculto) */}
                    <input
                      id="avatarInput"
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handleAvatarSelect}
                    />
                  </div>

                  <h2 className="mt-4 text-xl font-bold">
                    {profileData.firstName} {profileData.lastName}
                  </h2>
                  <p className="text-sm text-gray-600">{profileData.email}</p>
                </div>
              </CardContent>
            </Card>

            {/* Stats Card */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center">
                  <Trophy className="h-5 w-5 mr-2 text-green-600" />
                  Estadísticas
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <Target className="h-5 w-5 mr-2 text-blue-600" />
                    <span className="text-sm">Predicciones</span>
                  </div>
                  <span className="font-bold">{stats.totalPredictions}</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <TrendingUp className="h-5 w-5 mr-2 text-green-600" />
                    <span className="text-sm">Precisión</span>
                  </div>
                  <span className="font-bold">{stats.accuracy}%</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <Award className="h-5 w-5 mr-2 text-yellow-600" />
                    <span className="text-sm">Mejor Ranking</span>
                  </div>
                  <span className="font-bold">#{stats.bestRanking}</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <CreditCard className="h-5 w-5 mr-2 text-purple-600" />
                    <span className="text-sm">Ganancias</span>
                  </div>
                  <span className="font-bold text-green-600">
                    ${stats.totalEarnings}
                  </span>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right Column - Profile Details */}
          <div className="lg:col-span-2">
            <Tabs defaultValue="personal" className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="personal">Información Personal</TabsTrigger>
                <TabsTrigger value="banking">Datos Bancarios</TabsTrigger>
              </TabsList>

              {/* Personal Information Tab */}
              <TabsContent value="personal">
                <Card>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle>Información Personal</CardTitle>
                        <CardDescription>
                          Actualiza tus datos personales
                        </CardDescription>
                      </div>
                      {!isEditing && (
                        <Button
                          onClick={() => setIsEditing(true)}
                          variant="outline"
                        >
                          <User className="h-4 w-4 mr-2" />
                          Editar
                        </Button>
                      )}
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="firstName">Nombre</Label>
                        <div className="relative">
                          <User className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                          <Input
                            id="firstName"
                            name="firstName"
                            value={profileData.firstName}
                            onChange={handleProfileChange}
                            disabled={!isEditing}
                            className="pl-10"
                          />
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="lastName">Apellido</Label>
                        <div className="relative">
                          <User className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                          <Input
                            id="lastName"
                            name="lastName"
                            value={profileData.lastName}
                            onChange={handleProfileChange}
                            disabled={!isEditing}
                            className="pl-10"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="email">Email</Label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                        <Input
                          id="email"
                          name="email"
                          type="email"
                          value={profileData.email}
                          onChange={handleProfileChange}
                          disabled={!isEditing}
                          className="pl-10"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="dni">DNI</Label>
                        <div className="relative">
                          <IdCard className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                          <Input
                            id="dni"
                            name="dni"
                            value={profileData.dni}
                            onChange={handleProfileChange}
                            disabled={!isEditing}
                            placeholder="12345678"
                            className="pl-10"
                          />
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="phone">Teléfono</Label>
                        <div className="relative">
                          <Phone className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                          <Input
                            id="phone"
                            name="phone"
                            value={profileData.phone}
                            onChange={handleProfileChange}
                            disabled={!isEditing}
                            placeholder="+54 11 1234-5678"
                            className="pl-10"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="country">País</Label>
                      <div className="relative">
                        <MapPin className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                        <select
                          id="country"
                          name="country"
                          value={profileData.country}
                          onChange={handleProfileChange}
                          disabled={!isEditing}
                          className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm pl-10"
                        >
                          <option value="Argentina">Argentina</option>
                          <option value="Uruguay">Uruguay</option>
                          <option value="Chile">Chile</option>
                          <option value="Brasil">Brasil</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="province">Provincia</Label>
                        <div className="relative">
                          <MapPin className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                          <Input
                            id="province"
                            name="province"
                            value={profileData.province}
                            onChange={handleProfileChange}
                            disabled={!isEditing}
                            placeholder="Buenos Aires"
                            className="pl-10"
                          />
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="city">Ciudad</Label>
                        <div className="relative">
                          <MapPin className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                          <Input
                            id="city"
                            name="city"
                            value={profileData.city}
                            onChange={handleProfileChange}
                            disabled={!isEditing}
                            placeholder="CABA"
                            className="pl-10"
                          />
                        </div>
                      </div>
                    </div>

                    {isEditing && (
                      <div className="flex gap-3 pt-4">
                        <Button onClick={handleSaveProfile} className="flex-1">
                          <Save className="h-4 w-4 mr-2" />
                          Guardar Cambios
                        </Button>
                        <Button
                          onClick={() => setIsEditing(false)}
                          variant="outline"
                          className="flex-1"
                        >
                          Cancelar
                        </Button>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="banking">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <CreditCard className="h-5 w-5 mr-2" />
                      Datos Bancarios
                    </CardTitle>
                    <CardDescription>
                      Gestiona tus cuentas bancarias para recibir premios. Debes
                      tener al menos una cuenta configurada para poder cobrar
                      tus ganancias.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <Alert className="bg-blue-50 border-blue-200">
                      <Shield className="h-4 w-4 text-blue-600" />
                      <AlertDescription className="text-blue-800">
                        Tus datos bancarios están protegidos y encriptados. Solo
                        se utilizarán para transferir tus premios.
                      </AlertDescription>
                    </Alert>

                    {/* Existing accounts list */}
                    {bankAccounts.length > 0 && (
                      <div className="space-y-3">
                        <Label className="text-base font-semibold">
                          Cuentas Configuradas
                        </Label>
                        {bankAccounts.map((account) => (
                          <Card key={account.id} className="relative">
                            <CardContent className="pt-6">
                              {account.isDefault && (
                                <Badge className="absolute top-3 right-3 bg-green-100 text-green-800">
                                  <Star className="h-3 w-3 mr-1" />
                                  Predeterminada
                                </Badge>
                              )}
                              <div className="space-y-2">
                                <div className="flex items-center">
                                  <Building className="h-4 w-4 mr-2 text-gray-500" />
                                  <span className="font-semibold">
                                    {account.entity}
                                  </span>
                                </div>
                                {account.cbuCvu && (
                                  <div className="flex items-center text-sm text-gray-600">
                                    <Hash className="h-4 w-4 mr-2" />
                                    <span>CBU/CVU: {account.cbuCvu}</span>
                                  </div>
                                )}
                                {account.alias && (
                                  <div className="flex items-center text-sm text-gray-600">
                                    <Hash className="h-4 w-4 mr-2" />
                                    <span>Alias: {account.alias}</span>
                                  </div>
                                )}
                              </div>
                              <div className="flex gap-2 mt-4">
                                {!account.isDefault && (
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => handleSetDefault(account.id)}
                                    className="flex-1"
                                  >
                                    <Star className="h-4 w-4 mr-2" />
                                    Usar por defecto
                                  </Button>
                                )}
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() =>
                                    handleDeleteAccount(account.id)
                                  }
                                  className="text-red-600 hover:text-red-700"
                                >
                                  <Trash2 className="h-4 w-4 mr-2" />
                                  Eliminar
                                </Button>
                              </div>
                            </CardContent>
                          </Card>
                        ))}
                      </div>
                    )}

                    {/* Add new account form */}
                    {isAddingAccount ? (
                      <Card className="border-2 border-dashed">
                        <CardContent className="pt-6">
                          <div className="space-y-4">
                            <div className="space-y-2">
                              <Label htmlFor="entity">Entidad Bancaria</Label>
                              <select
                                id="entity"
                                name="entity"
                                value={newAccount.entity}
                                onChange={handleNewAccountChange}
                                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                              >
                                <option value="MercadoPago">
                                  Mercado Pago
                                </option>
                                <option value="Banco Galicia">
                                  Banco Galicia
                                </option>
                                <option value="Banco Santander">
                                  Banco Santander
                                </option>
                              </select>
                            </div>

                            <div className="space-y-2">
                              <Label htmlFor="cbuCvu">CBU / CVU</Label>
                              <div className="relative">
                                <Hash className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                                <Input
                                  id="cbuCvu"
                                  name="cbuCvu"
                                  value={newAccount.cbuCvu}
                                  onChange={handleNewAccountChange}
                                  placeholder="0123456789012345678901"
                                  className="pl-10"
                                />
                              </div>
                            </div>

                            <div className="space-y-2">
                              <Label htmlFor="alias">Alias (opcional)</Label>
                              <div className="relative">
                                <Hash className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                                <Input
                                  id="alias"
                                  name="alias"
                                  value={newAccount.alias}
                                  onChange={handleNewAccountChange}
                                  placeholder="MI.ALIAS.PRODE"
                                  className="pl-10"
                                />
                              </div>
                            </div>

                            <div className="flex gap-2">
                              <Button
                                onClick={handleAddAccount}
                                className="flex-1"
                              >
                                <Save className="h-4 w-4 mr-2" />
                                Guardar Cuenta
                              </Button>
                              <Button
                                variant="outline"
                                onClick={() => setIsAddingAccount(false)}
                                className="flex-1"
                              >
                                Cancelar
                              </Button>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ) : (
                      <Button
                        onClick={() => setIsAddingAccount(true)}
                        variant="outline"
                        className="w-full"
                      >
                        <Plus className="h-4 w-4 mr-2" />
                        Agregar Cuenta Bancaria
                      </Button>
                    )}

                    {bankAccounts.length === 0 && !isAddingAccount && (
                      <Alert className="bg-yellow-50 border-yellow-200">
                        <AlertDescription className="text-yellow-800">
                          No tienes cuentas bancarias configuradas. Debes
                          agregar al menos una cuenta para poder recibir
                          premios.
                        </AlertDescription>
                      </Alert>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </div>
    </div>
  );
}
