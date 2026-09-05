export const TOKEN_KEY = "auth_token";
export const USER_KEY = "auth_user";
/** Cookie espejo del token, para que `middleware.ts` pueda proteger `/admin` en el server. */
export const TOKEN_COOKIE = "cr_admin_token";

export interface StoredUser {
  id: string;
  email: string;
  name: string | null;
  lastName: string | null;
  picture?: string | null;
}

export function persistSession(token: string, user: StoredUser) {
  if (typeof window === "undefined") return;
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
  // El JWT del backend expira en 1h; alineamos la cookie.
  document.cookie = `${TOKEN_COOKIE}=${token}; path=/; max-age=3600; SameSite=Lax`;
}

export function clearSession() {
  if (typeof window === "undefined") return;
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  document.cookie = `${TOKEN_COOKIE}=; path=/; max-age=0; SameSite=Lax`;
}

export function readSession(): { token: string; user: StoredUser } | null {
  if (typeof window === "undefined") return null;
  const token = localStorage.getItem(TOKEN_KEY);
  const rawUser = localStorage.getItem(USER_KEY);
  if (!token || !rawUser) return null;

  try {
    return { token, user: JSON.parse(rawUser) as StoredUser };
  } catch {
    // Sesión corrupta (p. ej. el string "undefined" de una versión anterior).
    clearSession();
    return null;
  }
}
