import { getBackendUrl } from "./config";
import { clearSession } from "./auth-storage";

export async function apiFetch<T>(
  url: string,
  options: RequestInit = {},
): Promise<T> {
  const token =
    typeof window !== "undefined" ? localStorage.getItem("auth_token") : null;

  // 🔧 Normalizamos los headers a un objeto plano
  const headers: Record<string, string> = {
    ...(options.headers instanceof Headers
      ? Object.fromEntries(options.headers.entries())
      : (options.headers as Record<string, string> | undefined)),
  };

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  // Solo añadimos Content-Type si no es FormData
  if (!(options.body instanceof FormData)) {
    headers["Content-Type"] = "application/json";
  }

  try {
    const baseUrl = await getBackendUrl();

    const res = await fetch(`${baseUrl}${url}`, {
      ...options,
      headers,
    });

    // 401 con token: la sesión ya no es válida → limpiamos y mandamos al login,
    // conservando la ruta actual para volver después.
    // 401 sin token (p. ej. POST /auth/google con un email fuera de la whitelist):
    // es un error del intento de login, se propaga para que el form lo muestre.
    if (res.status === 401 && token) {
      if (typeof window !== "undefined") {
        clearSession();
        const here = window.location.pathname + window.location.search;
        window.location.href = here.startsWith("/login")
          ? "/login"
          : `/login?redirect=${encodeURIComponent(here)}`;
      }
      throw new Error("Sesión expirada. Por favor, inicia sesión nuevamente.");
    }

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      // class-validator devuelve `message` como array: se unen sin repetir.
      const message = Array.isArray(err.message)
        ? Array.from(new Set(err.message as string[])).join(". ")
        : err.message;
      throw new Error(message || `Error ${res.status}: ${res.statusText}`);
    }

    const text = await res.text();
    if (!text) return undefined as T;

    return JSON.parse(text);
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    }
    throw new Error("Error de conexión con el servidor");
  }
}

export const api = {
  get: <T>(url: string, options?: RequestInit) =>
    apiFetch<T>(url, { ...options, method: "GET" }),

  post: <T>(url: string, data?: any, options?: RequestInit) =>
    apiFetch<T>(url, {
      ...options,
      method: "POST",
      body: data instanceof FormData ? data : JSON.stringify(data),
    }),

  put: <T>(url: string, data?: any, options?: RequestInit) =>
    apiFetch<T>(url, {
      ...options,
      method: "PUT",
      body: data instanceof FormData ? data : JSON.stringify(data),
    }),

  patch: <T>(url: string, data?: any, options?: RequestInit) =>
    apiFetch<T>(url, {
      ...options,
      method: "PATCH",
      body: data instanceof FormData ? data : JSON.stringify(data),
    }),

  delete: <T>(url: string, options?: RequestInit) =>
    apiFetch<T>(url, { ...options, method: "DELETE" }),
};

/**
 * Igual que `apiFetch` pero devuelve el cuerpo como `Blob` (p. ej. un PDF
 * generado por el backend). Los errores se leen como JSON si es posible.
 */
export async function apiFetchBlob(
  url: string,
  options: RequestInit = {},
): Promise<Blob> {
  const token =
    typeof window !== "undefined" ? localStorage.getItem("auth_token") : null;
  const headers: Record<string, string> = {
    ...(options.headers as Record<string, string> | undefined),
  };
  if (token) headers["Authorization"] = `Bearer ${token}`;
  if (options.body && !(options.body instanceof FormData)) {
    headers["Content-Type"] = "application/json";
  }

  const baseUrl = await getBackendUrl();
  const res = await fetch(`${baseUrl}${url}`, { ...options, headers });

  if (res.status === 401 && token && typeof window !== "undefined") {
    clearSession();
    const here = window.location.pathname + window.location.search;
    window.location.href = `/login?redirect=${encodeURIComponent(here)}`;
    throw new Error("Sesión expirada. Por favor, inicia sesión nuevamente.");
  }
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    const message = Array.isArray(err.message)
      ? Array.from(new Set(err.message as string[])).join(". ")
      : err.message;
    throw new Error(message || `Error ${res.status}: ${res.statusText}`);
  }
  return res.blob();
}
