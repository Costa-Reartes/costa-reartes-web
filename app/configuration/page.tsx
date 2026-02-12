"use client";

import { useState } from "react";
import { AuthenticatedHeader } from "@/components/auth/authenticated-header";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Bell,
  Mail,
  MessageSquare,
  Eye,
  Shield,
  Smartphone,
  Globe,
  Moon,
  Volume2,
  CheckCircle2,
} from "lucide-react";

export default function ConfigurationPage() {
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Notification settings
  const [notifications, setNotifications] = useState({
    emailNotifications: true,
    pushNotifications: true,
    smsNotifications: false,
    tournamentUpdates: true,
    predictionReminders: true,
    prizeNotifications: true,
    marketingEmails: false,
  });

  // Privacy settings
  const [privacy, setPrivacy] = useState({
    profileVisible: true,
    showStats: true,
    showRanking: true,
    allowMessages: true,
  });

  // Appearance settings
  const [appearance, setAppearance] = useState({
    darkMode: false,
    compactView: false,
    soundEffects: true,
    language: "es",
  });

  const handleNotificationChange = (key: string) => {
    setNotifications({
      ...notifications,
      [key]: !notifications[key as keyof typeof notifications],
    });
  };

  const handlePrivacyChange = (key: string) => {
    setPrivacy({ ...privacy, [key]: !privacy[key as keyof typeof privacy] });
  };

  const handleAppearanceChange = (key: string) => {
    setAppearance({
      ...appearance,
      [key]: !appearance[key as keyof typeof appearance],
    });
  };

  const handleSaveSettings = () => {
    // TODO: API call to save settings
    console.log("Saving settings:", { notifications, privacy, appearance });
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <AuthenticatedHeader />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900">Configuración</h1>
          <p className="text-gray-600 mt-1">
            Personaliza tu experiencia en Prode360
          </p>
        </div>

        {saveSuccess && (
          <Alert className="mb-6 bg-green-50 border-green-200">
            <CheckCircle2 className="h-4 w-4 text-green-600" />
            <AlertDescription className="text-green-800">
              Configuración guardada exitosamente
            </AlertDescription>
          </Alert>
        )}

        <div className="space-y-6">
          {/* Notifications Settings */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Bell className="h-5 w-5 mr-2" />
                Notificaciones
              </CardTitle>
              <CardDescription>
                Configura cómo quieres recibir notificaciones
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <Mail className="h-5 w-5 text-gray-500" />
                  <div>
                    <Label htmlFor="emailNotifications" className="font-medium">
                      Notificaciones por Email
                    </Label>
                    <p className="text-sm text-gray-500">
                      Recibe actualizaciones por correo electrónico
                    </p>
                  </div>
                </div>
                <Switch
                  id="emailNotifications"
                  checked={notifications.emailNotifications}
                  onCheckedChange={() =>
                    handleNotificationChange("emailNotifications")
                  }
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <Smartphone className="h-5 w-5 text-gray-500" />
                  <div>
                    <Label htmlFor="pushNotifications" className="font-medium">
                      Notificaciones Push
                    </Label>
                    <p className="text-sm text-gray-500">
                      Recibe notificaciones en tu dispositivo
                    </p>
                  </div>
                </div>
                <Switch
                  id="pushNotifications"
                  checked={notifications.pushNotifications}
                  onCheckedChange={() =>
                    handleNotificationChange("pushNotifications")
                  }
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <MessageSquare className="h-5 w-5 text-gray-500" />
                  <div>
                    <Label htmlFor="smsNotifications" className="font-medium">
                      Notificaciones SMS
                    </Label>
                    <p className="text-sm text-gray-500">
                      Recibe mensajes de texto importantes
                    </p>
                  </div>
                </div>
                <Switch
                  id="smsNotifications"
                  checked={notifications.smsNotifications}
                  onCheckedChange={() =>
                    handleNotificationChange("smsNotifications")
                  }
                />
              </div>

              <hr className="my-4" />

              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="tournamentUpdates" className="font-medium">
                    Actualizaciones de Torneos
                  </Label>
                  <p className="text-sm text-gray-500">
                    Nuevas fechas, resultados y cambios
                  </p>
                </div>
                <Switch
                  id="tournamentUpdates"
                  checked={notifications.tournamentUpdates}
                  onCheckedChange={() =>
                    handleNotificationChange("tournamentUpdates")
                  }
                />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="predictionReminders" className="font-medium">
                    Recordatorios de Predicciones
                  </Label>
                  <p className="text-sm text-gray-500">
                    Avisos antes del cierre de predicciones
                  </p>
                </div>
                <Switch
                  id="predictionReminders"
                  checked={notifications.predictionReminders}
                  onCheckedChange={() =>
                    handleNotificationChange("predictionReminders")
                  }
                />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="prizeNotifications" className="font-medium">
                    Notificaciones de Premios
                  </Label>
                  <p className="text-sm text-gray-500">
                    Cuando ganes premios o bonificaciones
                  </p>
                </div>
                <Switch
                  id="prizeNotifications"
                  checked={notifications.prizeNotifications}
                  onCheckedChange={() =>
                    handleNotificationChange("prizeNotifications")
                  }
                />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="marketingEmails" className="font-medium">
                    Emails de Marketing
                  </Label>
                  <p className="text-sm text-gray-500">
                    Promociones y ofertas especiales
                  </p>
                </div>
                <Switch
                  id="marketingEmails"
                  checked={notifications.marketingEmails}
                  onCheckedChange={() =>
                    handleNotificationChange("marketingEmails")
                  }
                />
              </div>
            </CardContent>
          </Card>

          {/* Privacy Settings */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Shield className="h-5 w-5 mr-2" />
                Privacidad
              </CardTitle>
              <CardDescription>
                Controla quién puede ver tu información
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <Eye className="h-5 w-5 text-gray-500" />
                  <div>
                    <Label htmlFor="profileVisible" className="font-medium">
                      Perfil Visible
                    </Label>
                    <p className="text-sm text-gray-500">
                      Permite que otros usuarios vean tu perfil
                    </p>
                  </div>
                </div>
                <Switch
                  id="profileVisible"
                  checked={privacy.profileVisible}
                  onCheckedChange={() => handlePrivacyChange("profileVisible")}
                />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="showStats" className="font-medium">
                    Mostrar Estadísticas
                  </Label>
                  <p className="text-sm text-gray-500">
                    Muestra tus estadísticas públicamente
                  </p>
                </div>
                <Switch
                  id="showStats"
                  checked={privacy.showStats}
                  onCheckedChange={() => handlePrivacyChange("showStats")}
                />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="showRanking" className="font-medium">
                    Aparecer en Rankings
                  </Label>
                  <p className="text-sm text-gray-500">
                    Muestra tu posición en las tablas de clasificación
                  </p>
                </div>
                <Switch
                  id="showRanking"
                  checked={privacy.showRanking}
                  onCheckedChange={() => handlePrivacyChange("showRanking")}
                />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="allowMessages" className="font-medium">
                    Permitir Mensajes
                  </Label>
                  <p className="text-sm text-gray-500">
                    Otros usuarios pueden enviarte mensajes
                  </p>
                </div>
                <Switch
                  id="allowMessages"
                  checked={privacy.allowMessages}
                  onCheckedChange={() => handlePrivacyChange("allowMessages")}
                />
              </div>
            </CardContent>
          </Card>

          {/* Appearance Settings */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Globe className="h-5 w-5 mr-2" />
                Apariencia
              </CardTitle>
              <CardDescription>
                Personaliza cómo se ve la aplicación
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <Moon className="h-5 w-5 text-gray-500" />
                  <div>
                    <Label htmlFor="darkMode" className="font-medium">
                      Modo Oscuro
                    </Label>
                    <p className="text-sm text-gray-500">
                      Activa el tema oscuro
                    </p>
                  </div>
                </div>
                <Switch
                  id="darkMode"
                  checked={appearance.darkMode}
                  onCheckedChange={() => handleAppearanceChange("darkMode")}
                />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="compactView" className="font-medium">
                    Vista Compacta
                  </Label>
                  <p className="text-sm text-gray-500">
                    Muestra más información en menos espacio
                  </p>
                </div>
                <Switch
                  id="compactView"
                  checked={appearance.compactView}
                  onCheckedChange={() => handleAppearanceChange("compactView")}
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <Volume2 className="h-5 w-5 text-gray-500" />
                  <div>
                    <Label htmlFor="soundEffects" className="font-medium">
                      Efectos de Sonido
                    </Label>
                    <p className="text-sm text-gray-500">
                      Reproduce sonidos en la aplicación
                    </p>
                  </div>
                </div>
                <Switch
                  id="soundEffects"
                  checked={appearance.soundEffects}
                  onCheckedChange={() => handleAppearanceChange("soundEffects")}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="language">Idioma</Label>
                <select
                  id="language"
                  value={appearance.language}
                  onChange={(e) =>
                    setAppearance({ ...appearance, language: e.target.value })
                  }
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                >
                  <option value="es">Español</option>
                  <option value="en">English</option>
                  <option value="pt">Português</option>
                </select>
              </div>
            </CardContent>
          </Card>

          {/* Save Button */}
          <div className="flex justify-end">
            <Button
              onClick={handleSaveSettings}
              size="lg"
              className="w-full sm:w-auto"
            >
              <CheckCircle2 className="h-4 w-4 mr-2" />
              Guardar Configuración
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
