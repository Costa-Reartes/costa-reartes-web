"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { BarChart3, Calendar, Users, Home, LogOut, Mail, ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";
import { ProtectedRoute } from "@/components/auth/protected-route";
import { useAuth } from "@/lib/auth";
import { stripAdminPrefix } from "@/lib/admin-host";
import { useAdminBasePath } from "@/hooks/use-admin-base-path";

// Rutas relativas a la raíz del panel. El prefijo (`/admin` o nada, en el
// subdominio de admin) lo pone `useAdminBasePath`.
const navItems = [
  { path: "/",           label: "Reservas",        icon: Calendar    },
  { path: "/cabins",     label: "Cabañas",         icon: Home        },
  { path: "/guests",     label: "Huéspedes",       icon: Users       },
  { path: "/statistics", label: "Dashboard",       icon: BarChart3   },
  { path: "/communications", label: "Comunicaciones", icon: Mail     },
  { path: "/settings",   label: "Administradores",  icon: ShieldCheck },
];

function NavTooltip({ label }: { label: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "pointer-events-none absolute left-full ml-3 top-1/2 -translate-y-1/2 z-50",
        "rounded-lg border border-border bg-popover px-2.5 py-1.5",
        "text-xs font-medium text-popover-foreground shadow-md whitespace-nowrap",
        "opacity-0 translate-x-1",
        "group-hover:opacity-100 group-hover:translate-x-0",
        "transition-all duration-150 ease-out",
      )}
    >
      {label}
    </span>
  );
}

/** Foto de Google del admin; si no hay o falla al cargar, muestra la inicial. */
function UserAvatar({
  name,
  picture,
  className,
}: {
  name: string;
  picture?: string | null;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);
  const initial = (name.trim()[0] ?? "?").toUpperCase();

  if (picture && !failed) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={picture}
        alt={name}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={cn("rounded-full object-cover ring-2 ring-white/25", className)}
      />
    );
  }

  return (
    <div
      aria-label={name}
      className={cn(
        "rounded-full bg-white/15 ring-2 ring-white/25 flex items-center justify-center",
        "text-primary-foreground text-sm font-semibold select-none",
        className,
      )}
    >
      {initial}
    </div>
  );
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const basePath = useAdminBasePath();
  const currentPath = stripAdminPrefix(pathname ?? "/");
  const displayName =
    [user?.name, user?.lastName].filter(Boolean).join(" ") || user?.email || "Administrador";

  function handleLogout() {
    logout();
    router.replace("/login");
  }

  return (
    <ProtectedRoute>
      <div className="flex h-screen bg-background">

        {/* ── Sidebar ── */}
        <aside className="w-16 shrink-0 flex flex-col bg-primary border-r border-primary/20">

          {/* Identidad del admin (reemplaza al logo "C") */}
          <div className="h-16 flex items-center justify-center border-b border-primary/20 shrink-0 px-3">
            <div className="relative group">
              <UserAvatar
                name={displayName}
                picture={user?.picture}
                className="w-9 h-9"
              />
              <NavTooltip label={user?.email && displayName !== user.email ? `${displayName} · ${user.email}` : displayName} />
            </div>
          </div>

          {/* Nav items */}
          <nav className="flex-1 flex flex-col items-center gap-1 py-4 px-3">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentPath === item.path;
              const href = item.path === "/" ? basePath || "/" : `${basePath}${item.path}`;
              return (
                <div key={item.path} className="relative group w-full">
                  <Link
                    href={href}
                    className={cn(
                      "flex h-10 w-full items-center justify-center rounded-xl transition-all duration-150",
                      isActive
                        ? "bg-white text-primary shadow-sm"
                        : "text-white/60 hover:bg-white/10 hover:text-white",
                    )}
                  >
                    <Icon className="w-4.5 h-4.5" />
                  </Link>
                  <NavTooltip label={item.label} />
                </div>
              );
            })}
          </nav>

          {/* Logout */}
          <div className="pb-4 px-3 shrink-0 flex flex-col items-center">
            <div className="relative group w-full">
              <button
                onClick={handleLogout}
                aria-label="Cerrar sesión"
                className="flex h-10 w-full items-center justify-center rounded-xl text-white/50 hover:bg-white/10 hover:text-white transition-all duration-150"
              >
                <LogOut className="w-4.5 h-4.5" />
              </button>
              <NavTooltip label="Cerrar sesión" />
            </div>
          </div>
        </aside>

        {/* ── Main content ── */}
        <div className="flex-1 overflow-auto">
          <div className="max-w-7xl mx-auto px-6 py-8">{children}</div>
        </div>

      </div>
    </ProtectedRoute>
  );
}
