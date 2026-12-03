/**
 * Separación del backoffice por subdominio. Compartido entre `middleware.ts`
 * (Edge) y componentes cliente: no importar nada de Node ni de React acá.
 *
 * - Host de admin: empieza con `admin.` o contiene `-admin`
 *   (`admin.costareartes.com.ar`, `costa-reartes-admin.vercel.app`). Ahí el panel
 *   vive en la raíz: `/` → `/admin`, `/cabins` → `/admin/cabins`, etc.
 * - Localhost: modo desarrollo, `/admin/*` funciona como siempre.
 * - Cualquier otro host es el sitio público: `/admin/*` no se sirve.
 */

/** Secciones del panel que en el subdominio de admin se sirven sin prefijo. */
export const ADMIN_SECTIONS = [
  "cabins",
  "guests",
  "statistics",
  "communications",
  "settings",
] as const;

export function isAdminHost(host: string | null | undefined): boolean {
  const hostname = (host ?? "").split(":")[0].toLowerCase();
  return hostname.startsWith("admin.") || hostname.includes("-admin");
}

export function isLocalHost(host: string | null | undefined): boolean {
  const hostname = (host ?? "").split(":")[0].toLowerCase();
  return hostname === "localhost" || hostname === "127.0.0.1" || hostname === "[::1]";
}

/** `/admin/cabins` → `/cabins`, `/admin` → `/`. Deja intactas las rutas sin prefijo. */
export function stripAdminPrefix(pathname: string): string {
  if (pathname === "/admin") return "/";
  return pathname.startsWith("/admin/") ? pathname.slice("/admin".length) : pathname;
}
