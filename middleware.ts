import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { TOKEN_COOKIE } from "@/lib/auth-storage";

/**
 * Primera barrera del backoffice: si no hay cookie de sesión, ni siquiera se
 * sirve el HTML de `/admin/*` — redirige a `/login`. La verificación real del
 * token la hace el backend en cada request de datos (AuthGuard). `ProtectedRoute`
 * sigue actuando como segunda capa en el cliente.
 */
export function middleware(request: NextRequest) {
  const token = request.cookies.get(TOKEN_COOKIE)?.value;

  if (!token) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set(
      "redirect",
      request.nextUrl.pathname + request.nextUrl.search,
    );
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*"],
};
