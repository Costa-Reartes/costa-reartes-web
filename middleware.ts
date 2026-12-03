import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { TOKEN_COOKIE } from "@/lib/auth-storage";
import { ADMIN_SECTIONS, isAdminHost, isLocalHost, stripAdminPrefix } from "@/lib/admin-host";

/**
 * 1. Separa el backoffice por subdominio (ver `lib/admin-host.ts`):
 *    - Host de admin: `/` y `/cabins|guests|statistics|communications|settings` se reescriben a
 *      `/admin/...` (la URL del navegador no cambia). `/login`, `/api/*` y
 *      `/admin/*` pasan tal cual.
 *    - Host público: `/admin/*` redirige a `ADMIN_HOST` si está definida; si no, 404.
 *    - Localhost: sin separación, `/admin/*` se sirve directo (desarrollo).
 * 2. Primera barrera del backoffice: sin cookie de sesión no se sirve el HTML
 *    del panel — redirige a `/login`. La verificación real del token la hace el
 *    backend en cada request (AuthGuard); `ProtectedRoute` es la segunda capa.
 */
export function middleware(request: NextRequest) {
  const host = request.headers.get("host");
  const { pathname, search } = request.nextUrl;
  const isAdminPath = pathname === "/admin" || pathname.startsWith("/admin/");

  if (isAdminHost(host)) {
    if (pathname === "/login" || pathname.startsWith("/api/")) {
      return NextResponse.next();
    }

    let target: string | null = null;
    if (isAdminPath) {
      target = pathname;
    } else if (pathname === "/") {
      target = "/admin";
    } else {
      const section = pathname.split("/")[1];
      if ((ADMIN_SECTIONS as readonly string[]).includes(section)) {
        target = `/admin${pathname}`;
      }
    }

    // Rutas que no son del panel (assets, etc.) pasan sin tocar.
    if (!target) return NextResponse.next();

    const unauthenticated = requireSession(request, pathname + search);
    if (unauthenticated) return unauthenticated;

    if (target === pathname) return NextResponse.next();
    const url = request.nextUrl.clone();
    url.pathname = target;
    return NextResponse.rewrite(url);
  }

  if (!isAdminPath) return NextResponse.next();

  if (isLocalHost(host)) {
    return requireSession(request, pathname + search) ?? NextResponse.next();
  }

  // Dominio público: el panel no se sirve acá.
  const adminHost = process.env.ADMIN_HOST;
  if (adminHost) {
    return NextResponse.redirect(
      new URL(stripAdminPrefix(pathname) + search, `https://${adminHost}`),
    );
  }
  const notFound = request.nextUrl.clone();
  notFound.pathname = "/404";
  return NextResponse.rewrite(notFound, { status: 404 });
}

/** Redirige a `/login?redirect=<path>` si no hay cookie de sesión; `null` si la hay. */
function requireSession(request: NextRequest, returnTo: string): NextResponse | null {
  if (request.cookies.get(TOKEN_COOKIE)?.value) return null;
  const loginUrl = new URL("/login", request.url);
  loginUrl.searchParams.set("redirect", returnTo);
  return NextResponse.redirect(loginUrl);
}

export const config = {
  // Todo salvo assets de Next y archivos estáticos con extensión (imágenes de /public, etc.).
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.[^/]+$).*)"],
};
