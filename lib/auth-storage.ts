export const TOKEN_KEY = "auth_token";
export const USER_KEY = "auth_user";
/** Cookie espejo del token, para que `middleware.ts` pueda proteger el panel en el server. */
export const TOKEN_COOKIE = "cr_admin_token";

export interface StoredUser {
  id: string;
  email: string;
  name: string | null;
  lastName: string | null;
  picture?: string | null;
}

interface JwtPayload {
  sub?: string;
  email?: string;
  exp?: number;
}

/** Decodifica (sin verificar) el payload de un JWT. La verificación la hace el backend. */
export function decodeJwtPayload(token: string): JwtPayload | null {
  try {
    const part = token.split(".")[1];
    if (!part) return null;
    const base64 = part.replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64 + "=".repeat((4 - (base64.length % 4)) % 4);
    return JSON.parse(atob(padded)) as JwtPayload;
  } catch {
    return null;
  }
}

/** Segundos que le quedan al token; 0 si expiró o no se puede leer. */
function secondsUntilExpiry(token: string): number {
  const exp = decodeJwtPayload(token)?.exp;
  if (!exp) return 0;
  return Math.max(0, Math.floor(exp - Date.now() / 1000));
}

function isValidUser(value: unknown): value is StoredUser {
  return (
    typeof value === "object" &&
    value !== null &&
    typeof (value as StoredUser).id === "string" &&
    typeof (value as StoredUser).email === "string"
  );
}

/** Usuario mínimo a partir del JWT (`sub`, `email`), por si la respuesta no trae `user`. */
export function userFromToken(token: string): StoredUser | null {
  const payload = decodeJwtPayload(token);
  if (!payload?.sub || !payload.email) return null;
  return { id: payload.sub, email: payload.email, name: null, lastName: null };
}

function writeCookie(token: string, maxAge: number) {
  const secure = window.location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${TOKEN_COOKIE}=${token}; path=/; max-age=${maxAge}; SameSite=Lax${secure}`;
}

function hasCookie(): boolean {
  return document.cookie.split("; ").some((c) => c.startsWith(`${TOKEN_COOKIE}=`) && c.length > TOKEN_COOKIE.length + 1);
}

/**
 * Guarda la sesión. Nunca persiste `undefined`: si `user` no viene o es inválido,
 * se reconstruye desde el JWT; si tampoco se puede, lanza.
 */
export function persistSession(token: string, user?: StoredUser | null): StoredUser {
  if (typeof window === "undefined") throw new Error("persistSession solo en el cliente");
  if (!token) throw new Error("El servidor no devolvió un token de acceso.");

  const resolvedUser = isValidUser(user) ? user : userFromToken(token);
  if (!resolvedUser) throw new Error("No se pudo leer la sesión devuelta por el servidor.");

  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(resolvedUser));
  // La cookie vive lo mismo que el JWT (1h en el backend).
  writeCookie(token, secondsUntilExpiry(token) || 3600);
  return resolvedUser;
}

export function clearSession() {
  if (typeof window === "undefined") return;
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  document.cookie = `${TOKEN_COOKIE}=; path=/; max-age=0; SameSite=Lax`;
}

/**
 * Lee la sesión de `localStorage`. Devuelve `null` (y limpia) si está corrupta
 * (p. ej. el string `"undefined"`) o si el JWT expiró. Si el token es válido pero
 * la cookie espejo falta, la restaura: así `middleware.ts` y el cliente nunca
 * discrepan sobre si hay sesión (evita loops entre `/login` y el panel).
 */
export function readSession(): { token: string; user: StoredUser } | null {
  if (typeof window === "undefined") return null;

  try {
    const token = localStorage.getItem(TOKEN_KEY);
    const rawUser = localStorage.getItem(USER_KEY);
    if (!token) {
      if (rawUser !== null) clearSession();
      return null;
    }

    const remaining = secondsUntilExpiry(token);
    if (remaining <= 0) {
      clearSession();
      return null;
    }

    let user: unknown = null;
    if (rawUser && rawUser !== "undefined") {
      try {
        user = JSON.parse(rawUser);
      } catch {
        user = null;
      }
    }
    const resolvedUser = isValidUser(user) ? user : userFromToken(token);
    if (!resolvedUser) {
      clearSession();
      return null;
    }

    if (resolvedUser !== user) localStorage.setItem(USER_KEY, JSON.stringify(resolvedUser));
    if (!hasCookie()) writeCookie(token, remaining);

    return { token, user: resolvedUser };
  } catch {
    clearSession();
    return null;
  }
}
