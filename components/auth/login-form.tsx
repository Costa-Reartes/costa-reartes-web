"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  GoogleOAuthProvider,
  GoogleLogin,
  type CredentialResponse,
} from "@react-oauth/google";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Loader2 } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { isAdminHost } from "@/lib/admin-host";
import { getPublicConfig } from "@/lib/config";

export function LoginForm() {
  const { loginWithGoogle, user, token, loading: authLoading } = useAuth();
  const searchParams = useSearchParams();
  const redirect = resolveRedirect(searchParams.get("redirect"));

  const [clientId, setClientId] = useState<string | null>(null);
  const [configError, setConfigError] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Si ya hay sesión válida (readSession descarta las expiradas y resincroniza la
  // cookie del middleware), no tiene sentido quedarse en /login.
  useEffect(() => {
    if (!authLoading && user && token) goTo(redirect);
  }, [authLoading, user, token, redirect]);

  useEffect(() => {
    getPublicConfig()
      .then((cfg) => {
        if (cfg.googleClientId) setClientId(cfg.googleClientId);
        else setConfigError(true);
      })
      .catch(() => setConfigError(true));
  }, []);

  async function handleCredential(response: CredentialResponse) {
    if (!response.credential) {
      setError("Google no devolvió una credencial. Intentá de nuevo.");
      return;
    }
    setError("");
    setLoading(true);
    try {
      await loginWithGoogle(response.credential);
      goTo(redirect);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No se pudo iniciar sesión. Verificá que tu cuenta esté autorizada.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader className="text-center">
        <CardTitle className="text-2xl font-bold">Panel de administración</CardTitle>
        <CardDescription>
          Acceso exclusivo para administradores autorizados de Costa Reartes.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {error && (
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {configError && (
          <Alert variant="destructive">
            <AlertDescription>
              El inicio de sesión con Google no está configurado. Falta la variable
              <code className="mx-1">GOOGLE_CLIENT_ID</code>.
            </AlertDescription>
          </Alert>
        )}

        <div className="flex flex-col items-center gap-3 py-2">
          {!clientId && !configError && (
            <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
          )}

          {clientId && (
            <GoogleOAuthProvider clientId={clientId}>
              <div className={loading ? "pointer-events-none opacity-60" : ""}>
                <GoogleLogin
                  onSuccess={handleCredential}
                  onError={() =>
                    setError("Falló el inicio de sesión con Google.")
                  }
                  text="signin_with"
                  shape="pill"
                />
              </div>
            </GoogleOAuthProvider>
          )}

          {loading && (
            <p className="text-sm text-muted-foreground flex items-center gap-2">
              <Loader2 className="h-4 w-4 animate-spin" />
              Verificando acceso…
            </p>
          )}
        </div>

        <p className="text-center text-xs text-muted-foreground">
          Si tu cuenta no está habilitada, pedile a un administrador que te agregue
          desde <span className="font-medium">Administradores</span>.
        </p>
      </CardContent>
    </Card>
  );
}

/**
 * Destino post-login. Solo rutas internas (empiezan con `/`, no con `//`), para
 * no abrir un open redirect. Default: `/` en el subdominio de admin, `/admin` en el resto.
 */
function resolveRedirect(raw: string | null): string {
  if (raw && raw.startsWith("/") && !raw.startsWith("//") && !raw.startsWith("/login")) {
    return raw;
  }
  return typeof window !== "undefined" && isAdminHost(window.location.host) ? "/" : "/admin";
}

/**
 * Navegación completa (no `router.replace`): el router del App Router puede
 * reutilizar un prefetch de la ruta destino hecho *antes* de tener la cookie de
 * sesión, que el middleware respondió con un redirect a `/login` — eso dejaba al
 * usuario clavado en `/login?redirect=%2F`. Un request nuevo ya lleva la cookie.
 */
function goTo(path: string) {
  window.location.replace(path);
}
