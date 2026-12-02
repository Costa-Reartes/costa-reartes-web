"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { BarChart3, Calendar, Users, Home, LogOut, ShieldCheck } from "lucide-react";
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
  { path: "/guests",     label: "Usuarios",        icon: Users       },
  { path: "/statistics", label: "Dashboard",       icon: BarChart3   },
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

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const basePath = useAdminBasePath();
  const currentPath = stripAdminPrefix(pathname ?? "/");

  function handleLogout() {
    logout();
    router.replace("/login");
  }

  return (
    <ProtectedRoute>
      <div className="flex h-screen bg-background">

        {/* ── Sidebar ── */}
        <aside className="w-16 shrink-0 flex flex-col bg-primary border-r border-primary/20">

          {/* Logo mark */}
          <div className="h-16 flex items-center justify-center border-b border-primary/20 shrink-0">
            <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center">
              <span className="text-primary-foreground font-bold text-sm select-none">C</span>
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

          {/* Identity + logout */}
          <div className="pb-4 px-3 shrink-0 flex flex-col items-center gap-2">
            {user?.picture ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={user.picture}
                alt={user.email}
                className="w-8 h-8 rounded-full border border-white/20"
              />
            ) : (
              <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-primary-foreground text-xs font-semibold">
                {(user?.name?.[0] ?? user?.email?.[0] ?? "?").toUpperCase()}
              </div>
            )}
            <div className="relative group w-full">
              <button
                onClick={handleLogout}
                className="flex h-10 w-full items-center justify-center rounded-xl text-white/50 hover:bg-white/10 hover:text-white transition-all duration-150"
              >
                <LogOut className="w-4.5 h-4.5" />
              </button>
              <NavTooltip label={user?.email ? `Salir (${user.email})` : "Salir"} />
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
